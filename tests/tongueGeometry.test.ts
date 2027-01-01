// Run with npx jiti tests/tongueGeometry.test.ts
import assert from "node:assert/strict";
import { test } from "node:test";
import { BIO_ALVEOLAR_SHELF_U, LETTER_PRESETS, findPresetByLetter } from "../src/data/tajweedData";
import {
  deformTongue, getPalateCeilingY, invertPalateXZ, TONGUE_SEGS_U as columns, TONGUE_SEGS_Z as rows,
} from "../src/components/tajweed/tongueGeometry";

function surface(letter: string, pose = 1, tap = 1, dhaadMode: "right" | "left" | "both" = "right") {
  const preset = findPresetByLetter(letter)!;
  const mesh = new Float32Array(3 * (rows + 1) * (columns + 1));
  const colors = new Float32Array(mesh.length);
  deformTongue(preset, pose, tap, mesh, { colors, gears: preset.gears, dhaadMode, highlight: true, anatomy: false });
  const flow = new Float32Array(3 * (rows + 1));
  deformTongue(preset, pose, tap, flow);
  const dorsal = [];
  for (let row = 0; row <= rows; row++) {
    for (let col = 0; col <= columns / 2; col++) {
      const index = 3 * (row * (columns + 1) + col);
      const x = mesh[index], y = mesh[index + 1], z = mesh[index + 2];
      const gap = getPalateCeilingY(x, z) - y;
      const middle = col === columns / 4;
      if (middle) {
        assert.equal(flow[3 * row + 1], y, letter);
        assert.equal(flow[3 * row + 2], z, letter);
      }
      dorsal.push({ x, y, z, gap, middle, green: colors[index + 1], red: colors[index] });
    }
  }
  return dorsal;
}

const midline = (letter: string, pose = 1, tap = 1) => surface(letter, pose, tap).filter(p => p.middle);
const seal = (letter: string) => midline(letter).filter(p => p.gap < 0.006);

test("both views share each letter's midline and stay below the roof during motion", () => {
  for (const { letter } of LETTER_PRESETS) {
    for (const pose of [0, 0.5, 1]) {
      assert.ok(surface(letter, pose).every(p => p.gap >= 0 && Number.isFinite(p.gap)), letter);
    }
  }
});

test("Jeem closes behind the ridge, farther forward than Sheen and non-madd Yaa", () => {
  const contact = seal("ج");
  assert.ok(contact.length > 0);
  assert.ok(contact.every(p => invertPalateXZ(p.x, p.z).u > BIO_ALVEOLAR_SHELF_U));
  assert.ok(midline("ج").at(-1)!.gap > 0.1);
  assert.ok(midline("ج", 0.5).every(p => p.gap > 0.01));
  const narrowest = (letter: string) => midline(letter).reduce((a, b) => a.gap < b.gap ? a : b);
  const sheen = narrowest("ش"), yaa = narrowest("ي");
  assert.ok(yaa.z < sheen.z && contact.every(p => p.z > sheen.z));
  assert.ok(sheen.gap > 0.02 && yaa.gap > sheen.gap);
});

test("the middle-tongue marks follow the seal and the two open channels", () => {
  const widths = [], lengths = [];
  for (const letter of "جشي") {
    const points = surface(letter);
    const focus = findPresetByLetter(letter)!.greenCoords.z;
    const marked = points.filter(p => p.green > p.red);
    const centre = marked.filter(p => p.middle);
    const target = centre.find(p => Math.abs(p.z - focus) < 0.02);
    assert.ok(target, letter);
    if (letter === "ج") {
      assert.ok(target.gap < 0.006 && target.red < 0.1);
      assert.ok(centre.every(p => invertPalateXZ(p.x, p.z).u > BIO_ALVEOLAR_SHELF_U));
    } else {
      assert.ok(centre.every(p => p.gap > 0.02 && p.red > 0.3));
      assert.ok(points.filter(p => p.middle).every(p => p.gap >= target.gap - 0.001));
      for (const sign of [-1, 1]) {
        assert.ok(marked.some(p => sign * p.x > 0.15 && p.gap < target.gap / 2));
      }
    }
    widths.push(Math.max(...marked.map(p => p.x)));
    lengths.push(centre.at(-1)!.z - centre[0].z);
    assert.ok(midline(letter, 0.5).every(p => p.green < p.red), letter);
  }
  assert.ok(widths[0] < widths[1] && widths[1] < widths[2]);
  assert.ok(lengths[0] < lengths[1] && lengths[1] < lengths[2]);
});

test("Qaaf and Kaaf have distinct rear seals, while the tip letters reach the ridge", () => {
  assert.ok(Math.max(...seal("ق").map(p => p.z)) < Math.min(...seal("ك").map(p => p.z)));
  for (const letter of "قك") assert.ok(seal(letter).some(p => p.z < 0));
  for (const letter of "تدطلنر") assert.ok(seal(letter).some(p => p.z > 0.72), letter);
  assert.ok(midline("ر", 1, 0).every(p => p.gap > 0.01));
  for (const letter of "ثذظ") assert.ok(midline(letter).some(p => p.z > 0.93 && Math.abs(p.y) < 0.01));
});

test("the whistle channel stays open with both sides raised and Saad has a higher back", () => {
  for (const letter of "سزص") {
    const pts = surface(letter);
    assert.ok(pts.filter(p => p.middle).every(p => p.gap > 0.02));
    assert.ok(pts.filter(p => p.middle).at(-1)!.y < 0);
    for (const sign of [-1, 1]) assert.ok(pts.some(p => p.x * sign > 0.15 && p.z > 0.3 && p.gap < 0.006));
  }
  const back = (letter: string) => Math.max(...midline(letter).filter(p => p.z < 0).map(p => p.y));
  assert.ok(back("ص") > back("س") + 0.1);
});

test("Daad can brace either edge or both without moving the middle", () => {
  for (const side of ["left", "right", "both"] as const) {
    const points = surface("ض", 1, 1, side).filter(p => p.gap < 0.007);
    assert.equal(points.some(p => p.x > 0.3), side !== "right");
    assert.equal(points.some(p => p.x < -0.3), side !== "left");
  }
});
