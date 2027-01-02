import type { PlacedObject } from "@/components/ChunkedBlocks";
import type { CustomProductData } from "@/app/student/builder/ProductDesignerModal";

export interface BuilderProfile {
  customProducts: CustomProductData[];
  customColors: string[];
  landSize: number;
  activeAvatar: string;
  unlockedAvatars: string[];
}

export interface BuilderWorld extends BuilderProfile {
  worldBlocks: PlacedObject[];
  pointsBalance: number;
  isClassTime: boolean;
  builderVersion: string;
}

export interface BuilderChanges {
  added: PlacedObject[];
  edited: { index: number; block: PlacedObject }[];
  removed: { index: number; undo: boolean }[];
  profile: Partial<BuilderProfile>;
}

export function blockId() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), n => n.toString(16).padStart(2, "0")).join("");
}

// Older prefabs copied the source blocks' IDs every time they were placed.
// Give each copy a distinct editor identity before computing any changes.
export function identifyBlocks(blocks: PlacedObject[]) {
  const seen = new Set<string>();
  return blocks.map(block => {
    const id = block._id;
    if (id && !seen.has(id)) {
      seen.add(id);
      return block;
    }
    const next = blockId();
    seen.add(next);
    return { ...block, _id: next };
  });
}

// The editor appends new blocks and never reorders surviving blocks. Indices refer
// to one acknowledged revision, so a deletion doesn't shift subsequent edits.
export function diffWorld(base: BuilderWorld, next: BuilderWorld, undos: string[]): BuilderChanges {
  const changes: BuilderChanges = { added: [], edited: [], removed: [], profile: {} };
  const byId = new Map(next.worldBlocks.map(block => [block._id, block]));
  base.worldBlocks.forEach((block, index) => {
    const updated = byId.get(block._id);
    if (!updated) changes.removed.push({ index, undo: !!block._id && undos.includes(block._id) });
    else if (updated !== block) changes.edited.push({ index, block: updated });
    byId.delete(block._id);
  });
  changes.added = Array.from(byId.values());
  const { activeAvatar, landSize, customColors, unlockedAvatars, customProducts } = next;
  if (base.activeAvatar !== activeAvatar) changes.profile.activeAvatar = activeAvatar;
  if (base.landSize !== landSize) changes.profile.landSize = landSize;
  if (base.customColors !== customColors) changes.profile.customColors = customColors;
  if (base.unlockedAvatars !== unlockedAvatars) changes.profile.unlockedAvatars = unlockedAvatars;
  if (base.customProducts !== customProducts) changes.profile.customProducts = customProducts;
  return changes;
}

export interface BuilderSave {
  previous: string;
  version: string;
  changes: BuilderChanges;
  description: string;
}

export const avatarPrices: Record<string, number> = { boy: 0, knight: 500, robot: 500 };
