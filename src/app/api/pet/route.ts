import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helpers";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { WithdrawalLog } from "@/models/WithdrawalLog";
import { PET_TYPES, SHOP_ITEMS, petLevel } from "@/lib/pets";

const fields = "name pointsBalance lifetimePoints dailyPoints pet inventory isClassTime";
function error(message: string, status = 409) {
  return NextResponse.json({ error: message }, { status });
}

export async function GET() {
  const actor = await getSession();
  if (actor?.role !== "student") return error("Sign in as a student", 403);
  await connectToDatabase();
  const student = await Student.findOne({ _id: actor.id, teacherId: actor.teacherId }).select(fields).lean();
  if (!student) return error("Student unavailable", 404);
  if (student.pet?.type) student.pet.level = petLevel(student.lifetimePoints);
  return NextResponse.json(student);
}

export async function POST(req: Request) {
  const actor = await getSession();
  if (actor?.role !== "student") return error("Sign in as a student", 403);
  const { action, item } = await req.json();
  if (typeof item !== "string") return error("Choose an item", 400);
  const db = await connectToDatabase();
  return db.connection.transaction(async () => {
    const student = await Student.findOne({ _id: actor.id, teacherId: actor.teacherId }).select(fields);
    if (!student) return error("Student unavailable", 404);
    if (student.isClassTime) return error("Play after class");
    const level = petLevel(student.lifetimePoints);
    if (action === "adopt" && Object.hasOwn(PET_TYPES, item)) {
      if (student.pet?.type) return error("Already adopted");
      student.pet = { type: item, name: "My " + PET_TYPES[item as keyof typeof PET_TYPES].name, level };
    } else if (action === "rename" && student.pet?.type && item.trim() && item.length <= 24) {
      student.pet.name = item.trim();
    } else {
      const product = SHOP_ITEMS.find(entry => entry.id === item);
      if (!product || !student.pet?.type) return error("Choose a pet and an item", 400);
      student.pet.level = level;
      const owned = student.inventory.includes(item);
      if (action === "buy") {
        if (owned) return NextResponse.json(student);
        if (student.pointsBalance < product.price) return error("Save a few more points");
        student.pointsBalance -= product.price;
        student.inventory.push(item);
        await WithdrawalLog.create({ teacherId: actor.teacherId, studentId: student._id,
          pointsDeducted: product.price, rewardDescription: "Pet · " + product.name });
      } else if (action === "equip" && owned) {
        const slot = product.type === "hat" ? "equippedHat" : "equippedEnvironment";
        student.pet[slot] = student.pet[slot] === item ? null : item;
      } else return error("Item unavailable", 400);
    }
    await student.save();
    return NextResponse.json(student);
  });
}
