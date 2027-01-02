import { Types } from "mongoose";
import { getSession } from "@/lib/auth-helpers";
import connectToDatabase from "@/lib/db";
import { Student, type IStudent } from "@/models/Student";
import { Settings } from "@/models/Settings";
import { WithdrawalLog } from "@/models/WithdrawalLog";
import { avatarPrices, type BuilderSave } from "@/lib/builder-sync";
import type { PlacedObject } from "@/components/ChunkedBlocks";

const headers = { "Cache-Control": "private, no-store" };
const reply = (data: unknown, status = 200) => Response.json(data, { status, headers });

async function owner(request: Request) {
  const session = await getSession();
  if (session?.role !== "student" || !session.id || !session.teacherId ||
      request.headers.get("X-Builder-Student") !== session.id) return null;
  await connectToDatabase();
  return { _id: session.id, teacherId: session.teacherId };
}

export async function GET(request: Request) {
  const student = await owner(request);
  if (!student) return reply({ error: "Sign in again to sync this world." }, 401);
  const params = new URL(request.url).searchParams;
  const version = { $ifNull: ["$builderVersion", "initial"] };
  const projection: Record<string, unknown> = { _id: 0, pointsBalance: 1, isClassTime: 1, builderVersion: version };
  if (!params.has("status")) {
    const known = params.get("version");
    for (const field of ["worldBlocks", "customColors", "customProducts", "unlockedAvatars", "activeAvatar", "landSize"]) {
      projection[field] = known ? { $cond: [{ $eq: [version, { $literal: known }] }, "$$REMOVE", "$" + field] } : 1;
    }
  }
  const data = await Student.findOne(student, projection).lean();
  return data ? reply(data) : reply({ error: "Student not found." }, 404);
}

class InvalidEdit extends Error {}

function check(valid: unknown) {
  if (!valid) throw new InvalidEdit("Invalid builder changes.");
}

function castBlocks(blocks: PlacedObject[]) {
  for (const block of blocks) {
    check(block && [block.x, block.y, block.z].every(Number.isFinite) &&
      typeof block._id === "string" && /^[a-f0-9]{24}$/.test(block._id));
  }
  // Pipeline updates bypass Mongoose casting. Use the schema just on incoming blocks.
  const input = new Student({ worldBlocks: blocks });
  check(!input.validateSync(["worldBlocks"]));
  return input.toObject().worldBlocks;
}

// Preserve unchanged ranges in MongoDB. Large worlds never make a round trip
// through the function when someone adds, paints or removes a single block.
function patchBlocks(length: number, replacements: Map<number, unknown>, added: unknown[]) {
  const source = { $ifNull: ["$worldBlocks", []] };
  const parts: unknown[] = [];
  let start = 0;
  for (const [index, block] of [...replacements].sort(([a], [b]) => a - b)) {
    if (index > start) parts.push({ $slice: [source, start, index - start] });
    if (block) parts.push({ $literal: [block] });
    start = index + 1;
  }
  if (!start) parts.push(source);
  else if (start < length) parts.push({ $slice: [source, start, length - start] });
  if (added.length) parts.push({ $literal: added });
  return parts.length ? { $concatArrays: parts } : [];
}

export async function PUT(request: Request) {
  const student = await owner(request);
  if (!student) return reply({ error: "Sign in again to sync this world." }, 401);
  try {
    const { previous, version, changes, description }: BuilderSave = await request.json();
    check(typeof previous === "string" && typeof version === "string" && /^[a-f0-9]{24}$/.test(version) && version !== previous);
    const { added, edited, removed, profile } = changes;
    check(Array.isArray(added) && Array.isArray(edited) && Array.isArray(removed) && profile);
    const indices = [...edited, ...removed].map(change => change.index);
    check(indices.every(i => Number.isSafeInteger(i) && i >= 0) && new Set(indices).size === indices.length);
    const needsItems = added.some(b => b.type === "item") || removed.length > 0;
    const [current, config] = await Promise.all([
      Student.findOne(student, {
        pointsBalance: 1, builderVersion: 1, isClassTime: 1, landSize: 1,
        unlockedAvatars: 1, customColors: 1, ...(needsItems && { customProducts: 1 }),
        count: { $size: { $ifNull: ["$worldBlocks", []] } },
        touched: { $map: { input: { $literal: indices }, as: "i", in: { $arrayElemAt: ["$worldBlocks", "$$i"] } } },
      }).lean<IStudent & { count: number; touched: IStudent["worldBlocks"] }>(),
      Settings.findOne({ teacherId: student.teacherId, key: "config" })
        .select("value.builderBlockCost value.builderRoofCost value.builderBlockRefund value.customColorCost " +
          "value.landUpgradeCost value.landUpgradeAmount" + (needsItems ? " value.builderItems" : "")).lean(),
    ]);
    if (!current) return reply({ error: "Student not found." }, 404);
    // A retry after a lost response must not apply the debit twice.
    if (current.builderVersion === version) return reply({ pointsBalance: current.pointsBalance, version });
    if ((current.builderVersion ?? "initial") !== previous) return reply({ error: "This world changed on another device." }, 409);
    if (current.isClassTime) return reply({ error: "Building is paused during class." }, 423);
    if (!config) return reply({ error: "Reload the builder settings." }, 409);
    const prices = config.value;
    const fields: Record<string, unknown> = { builderVersion: version };
    let charge = 0;
    const colors = current.customColors || [];
    if (profile.customColors) {
      const additions = [...new Set(profile.customColors)].filter(c => !colors.includes(c));
      check(additions.every(c => typeof c === "string" && /^#[0-9a-f]{6}$/i.test(c)));
      charge += additions.length * (prices.customColorCost ?? 100);
      colors.push(...additions);
      fields.customColors = { $literal: colors };
    }
    const avatars = current.unlockedAvatars || ["boy"];
    for (const id of profile.unlockedAvatars || []) {
      check(typeof id === "string" && Object.hasOwn(avatarPrices, id));
      if (!avatars.includes(id)) {
        charge += avatarPrices[id];
        avatars.push(id);
      }
    }
    if (profile.unlockedAvatars) fields.unlockedAvatars = { $literal: avatars };
    if (profile.activeAvatar !== undefined) {
      check(avatars.includes(profile.activeAvatar));
      fields.activeAvatar = { $literal: profile.activeAvatar };
    }
    if (profile.landSize !== undefined) {
      const upgrades = (profile.landSize - (current.landSize ?? 50)) / (prices.landUpgradeAmount ?? 50);
      check(Number.isSafeInteger(upgrades) && upgrades > 0 && Number.isFinite(profile.landSize));
      charge += upgrades * (prices.landUpgradeCost ?? 1000);
      fields.landSize = profile.landSize;
    }
    if (profile.customProducts) {
      check(Array.isArray(profile.customProducts) && profile.customProducts.every(p =>
        Number.isFinite(p.cost) && p.cost >= 0 && p.refundOnErase >= 0 && p.refundOnErase <= p.cost));
      const products = new Student({ customProducts: profile.customProducts });
      check(!products.validateSync(["customProducts"]));
      fields.customProducts = { $literal: products.toObject().customProducts };
    }
    const items = [...(prices.builderItems || []), ...(profile.customProducts || current.customProducts || [])];
    const replacements = new Map<number, unknown>();
    check(indices.every(i => i < current.count));
    const blocks = castBlocks([...added, ...edited.map(change => change.block)]);
    const additions = blocks.slice(0, added.length);
    additions.forEach(block => {
      const cost = block.type === "item" ? items.find(item => item.id === block.itemId)?.cost
        : colors.includes(block.color) ? 0 : block.type === "large-roof" ? prices.builderRoofCost ?? 100 : prices.builderBlockCost ?? 50;
      check(cost !== undefined && Number.isFinite(cost) && cost >= 0);
      block.paidCost = cost;
      charge += cost!;
    });
    edited.forEach(({ index }, i) => {
      const before = current.touched[i];
      const block = blocks[added.length + i];
      check((before.type || "block") === block.type && before.itemId === block.itemId);
      replacements.set(index, { ...block, _id: before._id, paidCost: before.paidCost });
    });
    removed.forEach(({ index, undo }, i) => {
      const before = current.touched[edited.length + i];
      const refund = before.type === "item"
        ? items.find(item => item.id === before.itemId)?.refundOnErase ?? 0 : prices.builderBlockRefund ?? 0;
      const paid = before.paidCost ?? refund;
      charge -= undo ? paid : Math.min(paid, refund);
      replacements.set(index, null);
    });
    check(Number.isFinite(charge));
    if (indices.length || additions.length) fields.worldBlocks = patchBlocks(current.count, replacements, additions);
    fields.pointsBalance = { $subtract: ["$pointsBalance", charge] };
    const updated = await Student.findOneAndUpdate({
      ...student, builderVersion: previous === "initial" ? null : previous,
      isClassTime: { $ne: true }, pointsBalance: { $gte: Math.max(charge, 0) },
    }, [{ $set: fields }], { updatePipeline: true, returnDocument: "after" }).select("pointsBalance").lean();
    if (!updated) return reply({ error: "Points or world changed. Check your saved world." }, 409);
    if (charge > 0) {
      await WithdrawalLog.create({
        _id: new Types.ObjectId(version), studentId: student._id, teacherId: student.teacherId,
        pointsDeducted: charge, rewardDescription: String(description || "Building in World Builder").slice(0, 240),
      });
    }
    return reply({ pointsBalance: updated.pointsBalance, version });
  } catch (error) {
    if (error instanceof InvalidEdit || error instanceof SyntaxError || error instanceof TypeError) {
      return reply({ error: "Invalid builder changes." }, 400);
    }
    console.error("Builder sync failed", error);
    return reply({ error: "Save unavailable." }, 503);
  }
}
