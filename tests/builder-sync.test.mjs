// Run with node --experimental-strip-types --test tests/builder-sync.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { blockId, diffWorld, identifyBlocks } from "../src/lib/builder-sync.ts";

const block = x => ({ _id: blockId(), x, y: 0, z: 0, color: "#8B5A2B" });
const world = worldBlocks => ({
  worldBlocks, pointsBalance: 100, landSize: 50, customProducts: [], customColors: [],
  activeAvatar: "boy", unlockedAvatars: ["boy"], builderVersion: "initial", isClassTime: false,
});

test("one placement in a large world sends only the added block", () => {
  const base = world(Array.from({ length: 10000 }, (_, i) => block(i)));
  const extra = block(10000);
  const next = { ...base, pointsBalance: 90, worldBlocks: [...base.worldBlocks, extra] };
  const changes = diffWorld(base, next, []);
  assert.deepEqual(changes, { added: [extra], edited: [], removed: [], profile: {} });
  assert.ok(JSON.stringify(changes).length < 256);
});

test("placing next to repeated legacy prefabs never removes a copy", () => {
  const first = block(1);
  const base = world(identifyBlocks([first, { ...first, x: 2 }, { x: 3, y: 0, z: 0, color: "#808080" }]));
  const extra = block(4);
  const next = { ...base, worldBlocks: [...base.worldBlocks, extra] };
  assert.deepEqual(diffWorld(base, next, []), { added: [extra], edited: [], removed: [], profile: {} });
});

test("a mixed batch references the old indices after a device restart", () => {
  const [a, b, c, d] = [0, 1, 2, 3].map(block);
  const base = world([a, b, c, d]);
  const painted = { ...d, color: "#B22222" };
  const replacement = block(0);
  const next = { ...base, worldBlocks: [b, painted, replacement] };
  // IndexedDB clones the entire snapshot in one operation.
  const saved = structuredClone({ base, next });
  assert.deepEqual(diffWorld(saved.base, saved.next, [c._id]), {
    added: [replacement], edited: [{ index: 3, block: painted }],
    removed: [{ index: 0, undo: false }, { index: 2, undo: true }], profile: {},
  });
});

test("a queued edit is computed against the acknowledged batch, not the initial world", () => {
  const base = world([block(0)]);
  const extra = block(1);
  const sending = { ...base, worldBlocks: [...base.worldBlocks, extra] };
  const pending = { ...sending, worldBlocks: [base.worldBlocks[0]], activeAvatar: "robot", unlockedAvatars: ["boy", "robot"] };
  assert.deepEqual(diffWorld(sending, pending, [extra._id]), {
    added: [], edited: [], removed: [{ index: 1, undo: true }],
    profile: { activeAvatar: "robot", unlockedAvatars: ["boy", "robot"] },
  });
});
