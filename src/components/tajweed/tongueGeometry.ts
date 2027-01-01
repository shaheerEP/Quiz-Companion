import * as THREE from "three";
import { ALIF_MAKHRAJ_GEARS, BIO_ALVEOLAR_SHELF_U, type LetterPreset } from "../../data/tajweedData";

export const TONGUE_SEGS_Z = 56;
export const TONGUE_SEGS_U = 64;

// Both viewers advance particles by arc length. Locate the sound source on
// the current route, since changing a tongue arch also changes route length.
export function pathPosition(route: THREE.CatmullRomCurve3, axis: "x" | "z", target: number) {
  const point = new THREE.Vector3();
  let lo = 0, hi = 1;
  for (let i = 0; i < 10; i++) {
    const mid = (lo + hi) / 2;
    if (route.getPointAt(mid, point)[axis] < target) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

// Model coordinates run from the throat (negative Z) toward the incisors.
export const getPalateFrontArchZ = (signedTx: number) => 0.90 - 0.18 * signedTx * signedTx;
export const getPalateHalfWidth = (u: number) => 0.32 + 0.36 * Math.pow(Math.max(0.0, Math.min(1.0, u)), 0.60);

export const invertPalateXZ = (x: number, z: number) => {
  if (z < -0.19) {
    const v = Math.max(0.0, Math.min(1.0, (-0.19 - z) / 0.52));
    const halfW = 0.68 * (1.0 - 0.42 * Math.pow(v, 1.35));
    const signedTx = Math.max(-1.0, Math.min(1.0, x / Math.max(0.08, halfW)));
    return { isSoft: true, u: 1.0, v, tx: Math.abs(signedTx), signedTx };
  }
  let signedTx = Math.max(-1.0, Math.min(1.0, x / 0.32));
  let zFront = getPalateFrontArchZ(signedTx);
  let u = Math.max(0.0, Math.min(1.0, (zFront - z) / (zFront + 0.19)));
  for (let i = 0; i < 6; i++) {
    const halfW = getPalateHalfWidth(u);
    signedTx = Math.max(-1.0, Math.min(1.0, x / halfW));
    zFront = getPalateFrontArchZ(signedTx);
    u = Math.max(0.0, Math.min(1.0, (zFront - z) / (zFront + 0.19)));
  }
  return { isSoft: false, u, v: 0.0, tx: Math.abs(signedTx), signedTx };
};

export const getPalateCeilingY = (x: number, z: number) => {
  const { isSoft, u, v, tx } = invertPalateXZ(x, z);
  let edgeY: number, domePeakY: number;
  if (!isSoft) {
    const gingivalCollarDip = -0.014 * Math.exp(-Math.pow(u / 0.032, 2));
    edgeY = 0.232 + 0.046 * Math.sin(u * Math.PI * 0.85) + gingivalCollarDip * 0.6;
    if (u <= BIO_ALVEOLAR_SHELF_U) {
      const tShelf = u / BIO_ALVEOLAR_SHELF_U;
      const boundaryCrease = -0.008 * Math.exp(-Math.pow((u - BIO_ALVEOLAR_SHELF_U) / 0.012, 2));
      domePeakY = 0.232 + 0.042 * tShelf + gingivalCollarDip + boundaryCrease;
    } else {
      const uVault = (u - BIO_ALVEOLAR_SHELF_U) / (1.0 - BIO_ALVEOLAR_SHELF_U);
      const boundaryCrease = -0.008 * Math.exp(-Math.pow((u - BIO_ALVEOLAR_SHELF_U) / 0.012, 2));
      const mainVault = 0.042 + 0.212 * Math.sin(Math.pow(uVault, 0.68) * Math.PI * 0.80) + boundaryCrease;
      domePeakY = 0.232 + mainVault;
    }
  } else {
    const startPeak = 0.232 + 0.042 + 0.212 * Math.sin(Math.PI * 0.80);
    edgeY = 0.232 + 0.046 * Math.sin(Math.PI * 0.85) - 0.055 * Math.pow(v, 1.25);
    domePeakY = startPeak - 0.105 * Math.pow(v, 1.25) - 0.052 * Math.exp(-((tx / 0.20) ** 2)) * v ** 7;
  }
  const crossExp = (!isSoft && u <= BIO_ALVEOLAR_SHELF_U) ? 0.72 : 1.15;
  const domeProfile = Math.pow(Math.cos(tx * Math.PI * 0.48), crossExp);
  // Curved transverse folds behind the shelf, and a fine midline seam.
  const foldZone = Math.exp(-(((u - 0.30) / 0.15) ** 2)) * (1 - tx * tx);
  const folds = 0.009 * foldZone * Math.cos(82 * (u - 0.065 * tx ** 1.4));
  const seam = 0.008 * Math.exp(-((tx / 0.045) ** 2)) * Math.sin(u * Math.PI);
  return edgeY + domeProfile * (domePeakY - edgeY) - folds - seam;
};

// Dental arch builders
const buildArchLookupTable = (isUpper: boolean) => {
  const N = 360;
  const wMax = isUpper ? 0.74 : 0.69;
  const zFront = isUpper ? 0.96 : 0.90;
  const zBack = isUpper ? -0.56 : -0.54;
  const pts: Array<{ t: number; x: number; z: number; arcLen: number; uArc?: number }> = [];
  let cumLen = 0;

  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const angle = t * (Math.PI * 0.48);
    const x = wMax * Math.sin(angle);
    const z = zFront - (1 - Math.cos(angle)) * (zFront - zBack) * 0.72 - Math.pow(t, 1.35) * (zFront - zBack) * 0.30;
    if (i > 0) {
      cumLen += Math.hypot(x - pts[i - 1].x, z - pts[i - 1].z);
    }
    pts.push({ t, x, z, arcLen: cumLen });
  }
  pts.forEach(p => { p.uArc = p.arcLen / cumLen; });
  return pts as Array<{ t: number; x: number; z: number; arcLen: number; uArc: number }>;
};

const upperArchTable = buildArchLookupTable(true);
const lowerArchTable = buildArchLookupTable(false);

export const sampleArchByArcFraction = (f: number, side: number, isUpper: boolean) => {
  const table = isUpper ? upperArchTable : lowerArchTable;
  const clampedF = Math.max(0, Math.min(1, f));
  let idx = Math.floor(clampedF * (table.length - 1));
  while (idx < table.length - 1 && table[idx + 1].uArc < clampedF) idx++;
  while (idx > 0 && table[idx].uArc > clampedF) idx--;

  const p0 = table[idx];
  const p1 = table[Math.min(table.length - 1, idx + 1)];
  const span = (p1.uArc - p0.uArc) || 0.0001;
  const alpha = Math.max(0, Math.min(1, (clampedF - p0.uArc) / span));

  const xAbs = p0.x + (p1.x - p0.x) * alpha;
  const z = p0.z + (p1.z - p0.z) * alpha;
  const x = side * xAbs;

  const iPrev = Math.max(0, idx - 1);
  const iNext = Math.min(table.length - 1, idx + 2);
  const tx = side * (table[iNext].x - table[iPrev].x);
  const tz = table[iNext].z - table[iPrev].z;
  const tLen = Math.hypot(tx, tz) || 1;

  const nx = (side > 0) ? -tz / tLen : tz / tLen;
  const nz = (side > 0) ? tx / tLen : -tx / tLen;
  const speeLift = isUpper ? (Math.pow(clampedF, 1.6) * 0.05) : (Math.pow(clampedF, 1.55) * 0.14);

  return { x, z, nx, nz, speeLift };
};

// The arch is fixed. Look up the inside of the upper teeth without tracing
// the entire dental arch again for each tongue vertex on every frame.
const innerWall = Array.from({length: 121}, (_, i) => {
  const f = i / 120;
  const s = sampleArchByArcFraction(f, 1, true);
  const pad = 0.056 + 0.026 * f ** 0.75;
  return { inX: Math.max(0, s.x - s.nx * pad), inZ: s.z - s.nz * pad, speeLift: s.speeLift };
});

function getUpperMolarInnerWallAtZ(z: number) {
  let lo = 0, hi = innerWall.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (innerWall[mid].inZ > z) lo = mid;
    else hi = mid;
  }
  const a = innerWall[lo], b = innerWall[hi];
  const t = THREE.MathUtils.clamp((z - a.inZ) / (b.inZ - a.inZ), 0, 1);
  return { inX: THREE.MathUtils.lerp(a.inX, b.inX, t), speeLift: THREE.MathUtils.lerp(a.speeLift, b.speeLift, t) };
}

const smoothMin = (a: number, b: number, k = 0.024) => {
  const h = Math.max(0.0, Math.min(1.0, 0.5 + 0.5 * (b - a) / k));
  return a * h + b * (1.0 - h) - k * h * (1.0 - h);
};

// Dimensions in model units. The arch is steeper at the front for ج, while
// the groove widens and the raised area extends farther back from ش to ي.
const middleTongue = {
  jeem:     { lift: 0.395, back: 0.59, front: 0.134, gap: 0,     channel: 0,    width: 0.23, depth: 0.085, sweep: 0.035 },
  sheen:    { lift: 0.59,  back: 0.45, front: 0.30,  gap: 0.039, channel: 0.11, width: 0.30, depth: 0.125, sweep: 0.075 },
  yaa_cons: { lift: 0.50,  back: 0.46, front: 0.46,  gap: 0.076, channel: 0.19, width: 0.39, depth: 0.205, sweep: 0.13 },
};
type MiddleTongueProfile = typeof middleTongue.jeem;

export function middleTongueProfile({ id }: LetterPreset) {
  return id === "jeem" || id === "sheen" || id === "yaa_cons" ? middleTongue[id] : undefined;
}

// Both surfaces follow the same curved region. Use the measured separation
// so a lowered tongue cannot leave a contact mark hanging on the palate.
export function middleTongueMark(profile: MiddleTongueProfile, x: number, dz: number, gap: number) {
  const side = (x / profile.width) ** 2;
  const distance = side ** 2 + ((dz + profile.sweep * side) / profile.depth) ** 2;
  const band = 1 - THREE.MathUtils.smoothstep(distance, 0.18, 1);
  const contact = 1 - THREE.MathUtils.smoothstep(gap, 0.005, 0.023);
  const passage = profile.gap ? 1 - THREE.MathUtils.smoothstep(gap, profile.gap + 0.012, profile.gap + 0.065) : 0;
  return { contact: 0.98 * band * contact, passage: 0.88 * band * passage * (1 - contact) };
}

interface TongueModel {
  gears: Record<string, number>;
  colors: Float32Array;
  dhaadMode: "right" | "left" | "both";
  anatomy: boolean;
  highlight: boolean;
}

// Without a full mesh, emit just the dorsal midline used by the flow lesson.
// The same contact, clearance, and movement rules apply to both views.
export function deformTongue(
  activeLetter: LetterPreset, mProg: number, tap: number, posArr: Float32Array, model?: TongueModel,
) {
  const gears = model?.gears ?? activeLetter.gears;
  const jawOpenFactor = gears.jawOpen / 100;
  const tipElevFactor = gears.tipElevation / 100;
  const tipFwdFactor = gears.tipForward / 100;
  const istilaFactor = gears.backIstila / 100;
  const midArchFactor = gears.middleArch / 100;
  const spreadFactor = gears.lateralSpread / 100;
  const dorsalMode = activeLetter.dorsalMode || 'istila_cup';
  const glyph = activeLetter.letter;
  const focus = activeLetter.greenCoords.z;
  const profile = middleTongueProfile(activeLetter);
  const pharyngeal = "عح".includes(glyph);
  const dental = "ثذظ".includes(glyph);
  const sibilant = dorsalMode === "safir_hook";
  const rootShift = pharyngeal ? 0.081 : "صضطظ".includes(glyph) ? 0.038 : 0;

  const isNatiyyah = "تدط".includes(glyph);
  const isAlveolar = "لنر".includes(glyph);
  const isAlveolarOrNatiyyah = isNatiyyah || isAlveolar;

  const zBack = -0.60;
  const zTipTarget = (dorsalMode === 'dhaad_lateral')
    ? Math.min(0.905, 0.80 + tipFwdFactor * 0.24)
    : (dental ? 0.817 : 0.78) + tipFwdFactor * 0.25;
  const yTipTopTarget = tipElevFactor * 0.42 - (sibilant ? 0.009 : 0)
    - (glyph === "ر" ? 0.17 * (1 - tap) : 0);
  const rootLift = pharyngeal ? 0.038 : 0;

  const colArr = model?.colors;
  let ptr = 0, cPtr = 0;

  for (let iz = 0; iz <= TONGUE_SEGS_Z; iz++) {
    const s = iz / TONGUE_SEGS_Z;
    // Round the tip without a sudden change in slope where it joins the blade.
    const tipFraction = Math.max(0, (s - 0.68) / 0.32);
    const sZ = s + 0.32 * tipFraction ** 2 * (1 - tipFraction);
    const zCenter = zBack + sZ * (zTipTarget - zBack);
    const molarWall = getUpperMolarInnerWallAtZ(zCenter);
    // The back of a raised tongue slopes gradually toward the throat.
    // The shorter front slope allows the free tip to turn down again.
    const arch = (z: number, back: number, front = back) =>
      Math.exp(-(((zCenter - z) / (zCenter < z ? back : front)) ** 2));
    let yTopTarget = 0, yBotTarget = 0;

    if (dorsalMode === 'dhaad_lateral') {
      const backDome = arch(-0.16, 0.32);
      const midMolarArch = Math.sin(Math.pow(s, 0.58) * Math.PI);
      const frontCurveDrop = 0.052 * Math.pow(Math.max(0.0, (s - 0.56) / 0.44), 1.55);
      yTopTarget = 0.224 + molarWall.speeLift + 0.032 * midMolarArch + 0.115 * istilaFactor * backDome - frontCurveDrop;

      const backRootDrop = -0.37 * Math.pow(Math.max(0.0, (0.36 - s) / 0.36), 1.45);
      const midFloorAttach = -0.26 * Math.exp(-Math.pow((s - 0.34) / 0.22, 2));
      const sublingualArchRecess = 0.115 * Math.exp(-Math.pow((s - 0.72) / 0.14, 2));
      const tipPlumpBottom = (yTopTarget - 0.108) * Math.pow(Math.max(0.0, (s - 0.54) / 0.46), 1.25);
      const baseUnderCurve = -0.095 + backRootDrop + midFloorAttach + sublingualArchRecess - jawOpenFactor * 0.04 * (1.0 - s * 0.6);
      const tipBlend = Math.pow(Math.max(0.0, (s - 0.58) / 0.42), 1.35);
      yBotTarget = baseUnderCurve * (1.0 - tipBlend) + tipPlumpBottom * tipBlend;
    } else if (dorsalMode === 'safir_hook') {
      const wHook = THREE.MathUtils.smoothstep(s, 0.80, 0.99);
      const bladeArch = (0.27 + midArchFactor * 0.13) * arch(0.60, 0.53, 0.173);
      const backIstilaArch = istilaFactor * 0.32 * arch(-0.17, 0.35, 0.33);
      yTopTarget = (0.085 + bladeArch + backIstilaArch) * (1 - wHook) + yTipTopTarget * wHook;
      const backRootDrop = -0.22 * Math.pow(Math.max(0.0, (0.38 - s) / 0.38), 1.4);
      yBotTarget = (-0.16 + backRootDrop + 0.10 * yTopTarget) * (1.0 - wHook) + (yTipTopTarget - 0.115) * wHook;
    } else {
      const tipStart = isNatiyyah ? 0.55 : isAlveolar ? 0.46 : 0.36;
      const uTipRaw = Math.max(0, (s - tipStart) / (1 - tipStart));
      const wTip = uTipRaw * uTipRaw * (3.0 - 2.0 * uTipRaw);
      const tipApexRoundDrop = isAlveolarOrNatiyyah ? (0.026 * Math.pow(Math.max(0.0, (s - 0.86) / 0.14), 1.85)) : 0.0;
      const natiyyahCushionLift = isNatiyyah ? (0.022 * Math.exp(-Math.pow((s - 0.83) / 0.10, 2))) : 0.0;
      const bladeCurve = isAlveolarOrNatiyyah ? 0.093 * Math.sin(s * Math.PI) ** 2 : 0;
      const yBaseLine = 0.04 * (1 - wTip) + (yTipTopTarget + natiyyahCushionLift - tipApexRoundDrop) * wTip + bladeCurve;

      let dorsalArch = 0;
      // Use the same roof landmark for the arch, the highlight and the release.
      if (dorsalMode === "uvular_fricative") {
        dorsalArch = istilaFactor * 0.33 * arch(focus, 0.22, 0.47);
      } else if (dorsalMode === "qaaf_posterior") {
        dorsalArch = istilaFactor * 0.365 * arch(focus, 0.20, 0.46);
      } else if (dorsalMode === "kaaf_velar") {
        dorsalArch = (istilaFactor * 0.38 + midArchFactor * 0.16) * arch(focus, 0.26, 0.43);
      } else if (profile) {
        dorsalArch = Math.max(0, midArchFactor) * profile.lift * arch(focus, profile.back, profile.front);
      } else if (glyph === "و") {
        dorsalArch = istilaFactor * 0.42 * arch(-0.13, 0.35, 0.50);
      } else {
        // Keep a rounded, relaxed body for lip, throat and dental letters.
        const body = isAlveolarOrNatiyyah ? 0 : 0.105 * arch(0.04, 0.52);
        dorsalArch = body + istilaFactor * (dental ? 0.26 : 0.31) * arch(-0.16, 0.35)
          + midArchFactor * 0.15 * Math.sin(s * Math.PI);
      }
      yTopTarget = yBaseLine + dorsalArch + rootLift * arch(-0.5, 0.18);
      const backRootDrop = -0.24 * Math.pow(Math.max(0.0, (0.40 - s) / 0.40), 1.4);
      const sublingualRecess = 0.06 * Math.exp(-Math.pow((s - 0.70) / 0.15, 2));
      yBotTarget = (-0.17 + backRootDrop + sublingualRecess + 0.10 * yTopTarget) * (1.0 - wTip) + (yTipTopTarget - 0.118) * wTip - jawOpenFactor * 0.03;
    }

    const capBack = Math.sqrt(1 - Math.max(0, 1 - s / 0.11) ** 2);
    const capTip = (iz === TONGUE_SEGS_Z) ? 0.0 : ((s > 0.85) ? Math.sqrt(Math.max(0.0, 1.0 - Math.pow((s - 0.85) / 0.15, 2.0))) : 1.0);
    const rawHalfThick = Math.max(0.052, 0.5 * (yTopTarget - yBotTarget));
    const halfThick = rawHalfThick * capBack * capTip;
    const yCenter = 0.5 * (yTopTarget + yBotTarget);

    let baseW = (s <= 0.65)
      ? ((0.20 + 0.24 * Math.sin(Math.pow(s / 0.65, 0.65) * Math.PI * 0.65)) * Math.pow(capBack, 0.55))
      : (0.414 * Math.sqrt(Math.max(0, 1 - ((s - 0.65) / 0.35) ** 2)));

    // Laam brings the front edges up around the ridge. Noon seals at the
    // tip, while Raa only taps with the upper surface just behind the tip.
    const rim = THREE.MathUtils.smoothstep(s, 0.60, 0.83) * capTip;
    if (glyph === "ل") baseW *= 1 + 0.15 * rim;
    if (glyph === "ر") baseW *= 1 - 0.18 * rim;

    let dhaadFrontRoundW = molarWall.inX;
    if (dorsalMode === 'dhaad_lateral') {
      const uAnt = Math.max(0.0, (s - 0.58) / 0.42);
      const horseshoeUWidth = 0.52 * Math.pow(Math.max(0.0, 1.0 - Math.pow(uAnt, 2.15)), 0.44);
      dhaadFrontRoundW = (s <= 0.58)
        ? molarWall.inX
        : Math.max(molarWall.inX, horseshoeUWidth) * (iz === TONGUE_SEGS_Z ? 0.0 : 1.0);
    }

    const halfWidth = (dorsalMode === 'dhaad_lateral')
      ? ((iz === 0 || iz === TONGUE_SEGS_Z) ? 0.0 : (baseW * (1.0 - spreadFactor) + dhaadFrontRoundW * capBack * spreadFactor))
      : ((iz === 0 || iz === TONGUE_SEGS_Z) ? 0.0 : (baseW + spreadFactor * 0.10 * Math.exp(-Math.pow((s - 0.48) / 0.26, 2)) * capTip));

    let dhaadMolarEnv = 0.0;
    if (dorsalMode === 'dhaad_lateral' && s > 0.06 && s < 0.76) {
      const rampIn = Math.min(1.0, (s - 0.06) / 0.08);
      const rampOut = Math.min(1.0, (0.76 - s) / 0.16);
      dhaadMolarEnv = Math.sin(rampIn * Math.PI * 0.5) * Math.sin(rampOut * Math.PI * 0.5) * spreadFactor;
    }

    const first = model ? 0 : TONGUE_SEGS_U / 4;
    const last = model ? TONGUE_SEGS_U : first;
    for (let iu = first; iu <= last; iu++) {
      const theta = (iu / TONGUE_SEGS_U) * Math.PI * 2;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);

      let x = cosT * halfWidth;
      let yOffset = sinT * halfThick;
      let zHorseshoeOffset = 0.0;
      let pressMeatFactor = 0.0;

      if (dorsalMode === 'dhaad_lateral') {
        const isRightSide = (cosT < 0);
        const isLeftSide = (cosT > 0);
        const activeDhaadMode = model?.dhaadMode ?? "both";
        const isPressedSide = (activeDhaadMode === 'both') || (activeDhaadMode === 'right' && isRightSide) || (activeDhaadMode === 'left' && isLeftSide);

        const tipSmoothBlend = Math.pow(Math.max(0.0, (s - 0.62) / 0.38), 1.35);
        const molarExtraReach = isPressedSide ? (0.042 * dhaadMolarEnv * (1.0 - tipSmoothBlend)) : (0.006 * dhaadMolarEnv);
        const sideReach = halfWidth + molarExtraReach;

        const molarEdgePower = isPressedSide ? 0.58 : 0.84;
        const frontUArchPower = 0.82;
        const edgePower = (1.0 - tipSmoothBlend) * molarEdgePower + tipSmoothBlend * frontUArchPower;
        const shapedCos = Math.sign(cosT) * Math.pow(Math.abs(cosT), edgePower);
        x = shapedCos * sideReach;

        const latBody = Math.pow(Math.abs(cosT), 0.72) * dhaadMolarEnv * (1.0 - tipSmoothBlend);
        if (isPressedSide) {
          yOffset *= (1.0 + 0.58 * latBody);
          const dorsalSwell = (sinT > -0.30)
            ? (0.028 * Math.sin(Math.max(0.0, (sinT + 0.30) / 1.30) * Math.PI) * latBody)
            : (-0.010 * latBody);
          yOffset += dorsalSwell;
          pressMeatFactor = latBody;
        }

        const frontCurveEnv = Math.pow(Math.max(0.0, (s - 0.52) / 0.48), 1.15) * capTip;
        yOffset -= 0.018 * frontCurveEnv * (cosT * cosT);
        zHorseshoeOffset = -0.105 * frontCurveEnv * Math.pow(Math.abs(cosT), 1.65) * (0.35 + 0.65 * capTip);

        if (sinT < 0.0) {
          const freeTipSubArch = Math.pow(Math.max(0.0, (s - 0.55) / 0.45), 1.2);
          const midSubRecess = Math.exp(-Math.pow((s - 0.52) / 0.24, 2));
          const underNarrow = 1.0 - (0.22 + 0.18 * midSubRecess + 0.14 * freeTipSubArch) * Math.pow(-sinT, 0.75);
          x *= underNarrow;
          const vaultIndent = 0.038 * Math.sin(Math.max(0.0, (s - 0.42) / 0.58) * Math.PI) * (1.0 - 0.45 * cosT * cosT) * (-sinT);
          yOffset += vaultIndent;
        }
      } else {
        if (sinT > 0 && (sibilant || dorsalMode === "middle_dome")) {
          // A central channel runs between raised sides. For ص the higher
          // posterior arch is separate from the narrow exit at the front.
          const lateral = Math.abs(cosT);
          const channel = Math.exp(-((lateral / (sibilant ? 0.24 : 0.36)) ** 2));
          const sides = Math.exp(-(((lateral - 0.62) / 0.32) ** 2));
          const reach = sibilant ? arch(0.47, 0.46, 0.27) : arch(focus, 0.36);
          const groove = Math.min(halfThick * 0.65, sibilant ? 0.051 : 0.036);
          const brace = (sibilant ? 0.25 : 0.18) * spreadFactor;
          yOffset += (brace * sides - groove * channel) * reach * sinT * capTip;
        } else if (sinT > 0 && dorsalMode === "jeem_touch") {
          // Flatten the arch across the seal without lifting the tip onto the gums.
          yOffset += 0.13 * spreadFactor * cosT ** 2 * sinT * arch(focus, 0.25, 0.14);
        }

        if (isAlveolarOrNatiyyah && s > 0.62) {
          const tipZone = Math.sin(((s - 0.62) / 0.38) * Math.PI * 0.5);
          yOffset -= 0.016 * tipZone * (cosT * cosT) * capTip;
          zHorseshoeOffset = -0.052 * tipZone * Math.pow(Math.abs(cosT), 1.80) * capTip;
          if (glyph === "ل" && sinT > 0) {
            yOffset += 0.14 * rim * sinT * cosT ** 2;
          } else if (glyph === "ر" || glyph === "ن") {
            yOffset -= (glyph === "ر" ? 0.092 : 0.052) * rim * cosT ** 2;
          }

          if (isNatiyyah && sinT > 0.0) {
            const pressZone = Math.exp(-Math.pow((s - 0.84) / 0.09, 2)) * (1.0 - 0.55 * cosT * cosT);
            x *= (1.0 + 0.065 * pressZone * Math.sin(sinT * Math.PI));
            yOffset += 0.012 * pressZone * Math.sin(sinT * Math.PI * 0.85) * capTip;
            pressMeatFactor = pressZone * 0.75;
          }
        }

        if (sinT < 0.0) {
          const midSubRecess = Math.exp(-Math.pow((s - 0.50) / 0.26, 2));
          const tipRoundRelease = Math.pow(Math.max(0.0, (s - 0.76) / 0.24), 1.4);
          const narrowAmt = (0.20 + 0.16 * midSubRecess) * (1.0 - 0.72 * tipRoundRelease);
          x *= (1.0 - narrowAmt * Math.pow(-sinT, 0.75));
        }
      }

      let targetWy = yCenter + yOffset;

      if (sinT < -0.15 && s < 0.64 && iz > 0 && iz < TONGUE_SEGS_Z) {
        const rootAttachEnv = Math.pow(Math.max(0.0, (0.64 - s) / 0.64), 1.35);
        const downWeight = Math.pow((-sinT - 0.15) / 0.85, 0.85) * rootAttachEnv;
        const deepFloorY = (-0.38 - jawOpenFactor * 0.05 + 0.08 * s) * capBack;
        if (deepFloorY < targetWy) {
          targetWy = targetWy * (1.0 - downWeight * 0.65) + deepFloorY * (downWeight * 0.65);
        }
        const maxRootHalfW = Math.min(halfWidth * 0.82, molarWall.inX * 0.84);
        if (Math.abs(x) > maxRootHalfW) {
          const rootClamp = Math.pow(-sinT, 0.6);
          x = x * (1.0 - rootClamp) + Math.sign(x) * maxRootHalfW * rootClamp;
        }
      }

      // Retract the base into the pharynx, leaving an open airway behind it.
      const retraction = rootShift * Math.exp(-((s / 0.19) ** 2));
      let wz = zCenter + zHorseshoeOffset - retraction;

      if (dorsalMode === 'dhaad_lateral' && iz > 0 && iz < TONGUE_SEGS_Z) {
        const wallAtVertexZ = getUpperMolarInnerWallAtZ(wz);
        const isRightSide = (cosT < 0);
        const isLeftSide = (cosT > 0);
        const activeDhaadMode = model?.dhaadMode ?? "both";
        const isPressedSide = (activeDhaadMode === 'both') || (activeDhaadMode === 'right' && isRightSide) || (activeDhaadMode === 'left' && isLeftSide);
        const tipSmoothBlend = Math.pow(Math.max(0.0, (s - 0.62) / 0.38), 1.35);
        const allowedArchX = wallAtVertexZ.inX + (isPressedSide ? 0.036 * (1.0 - tipSmoothBlend) : 0.004);
        if (Math.abs(x) > allowedArchX) {
          x = Math.sign(x) * allowedArchX;
        }
      }

      if (dorsalMode !== 'dhaad_lateral' && targetWy > 0.06 && s > 0.52) {
        const elevLock = Math.min(1.0, (targetWy - 0.06) / 0.14);
        const wallAtZ = getUpperMolarInnerWallAtZ(wz);
        const maxAlveolarX = Math.max(0.015, (wallAtZ.inX - 0.006) * (0.25 + 0.75 * capTip));
        const softX = Math.sign(x) * smoothMin(Math.abs(x), maxAlveolarX, 0.028);
        x = x * (1.0 - elevLock) + softX * elevLock;

        const signedTxShelf = Math.max(-1.0, Math.min(1.0, x / 0.32));
        const frontTargetZ = isNatiyyah ? 0.893 : glyph === "ر" ? 0.82 : 0.863;
        const maxAlveolarZ = frontTargetZ - 0.175 * signedTxShelf ** 2;
        const softZ = smoothMin(wz, maxAlveolarZ, 0.022);
        wz = wz * (1.0 - elevLock) + softZ * elevLock;
      }

      // Alif Resting Pose morph
      const zTipAlif = 0.78 + (ALIF_MAKHRAJ_GEARS.tipForward / 100) * 0.25;
      const yTipAlif = (ALIF_MAKHRAJ_GEARS.tipElevation / 100) * 0.42;
      const zAlif = zBack + sZ * (zTipAlif - zBack);
      const uTipAlif = Math.max(0.0, (s - 0.36) / 0.64);
      const wTipAlif = uTipAlif * uTipAlif * (3.0 - 2.0 * uTipAlif);
      const yTopAlif = 0.135 * Math.exp(-((zAlif / 0.55) ** 2)) + yTipAlif * wTipAlif;
      const backRootDropAlif = -0.24 * Math.pow(Math.max(0.0, (0.40 - s) / 0.40), 1.4);
      const sublingualRecessAlif = 0.075 * Math.exp(-Math.pow((s - 0.70) / 0.15, 2));
      const yBotAlif = (-0.17 + backRootDropAlif + sublingualRecessAlif + 0.10 * yTopAlif) * (1.0 - wTipAlif) + (yTipAlif - 0.118) * wTipAlif - (ALIF_MAKHRAJ_GEARS.jawOpen / 100) * 0.03;
      const halfThickAlif = Math.max(0.052, 0.5 * (yTopAlif - yBotAlif)) * capBack * capTip;
      const yCenterAlif = 0.5 * (yTopAlif + yBotAlif);
      const halfWidthAlif = (iz === 0 || iz === TONGUE_SEGS_Z) ? 0.0 : (baseW + 0.15 * 0.10 * Math.exp(-Math.pow((s - 0.48) / 0.26, 2)) * capTip);
      let xAlif = cosT * halfWidthAlif;
      if (sinT < 0.0) {
        const midSubRecessAlif = Math.exp(-Math.pow((s - 0.50) / 0.26, 2));
        const tipRoundReleaseAlif = Math.pow(Math.max(0.0, (s - 0.76) / 0.24), 1.4);
        xAlif *= (1.0 - (0.20 + 0.16 * midSubRecessAlif) * (1.0 - 0.72 * tipRoundReleaseAlif) * Math.pow(-sinT, 0.75));
      }
      const wyAlif = yCenterAlif + sinT * halfThickAlif;

      x = xAlif + (x - xAlif) * mProg;
      wz = zAlif + (wz - zAlif) * mProg;
      targetWy = wyAlif + (targetWy - wyAlif) * mProg;

      // Blend the lower surface into a muscular root, leaving the tip free.
      const root = 1 - THREE.MathUtils.smoothstep(s, 0.22, 0.86);
      const underside = Math.max(0, -sinT) ** 1.35 * root * capBack;
      const floorY = -0.43 - jawOpenFactor * 0.13 + 0.14 * s;
      targetWy += Math.min(0, floorY - targetWy) * underside;

      // Curve the lower part of the root forward into the floor of the mouth.
      // This leaves the epiglottis behind the base, above the larynx.
      wz += 0.165 * THREE.MathUtils.smoothstep(-targetWy, 0.045, 0.43)
        * (1 - THREE.MathUtils.smoothstep(s, 0, 0.28));

      // Preserve a central channel for fricatives and glides. The lateral
      // shoulders may brace against the roof while the centre stays open.
      const roof = getPalateCeilingY(x, wz);
      // The centre opens gradually on either side of the constriction.
      // A longer slope for ي keeps its arch broader than the one for ش.
      const passage = profile?.gap
        ? (profile.gap + 0.018 * Math.min(2, ((wz - focus) / profile.depth) ** 2))
          * Math.exp(-((x / profile.channel) ** 2))
        : 0;
      const clearance = dorsalMode === "uvular_fricative" ? 0.038
        : sibilant ? 0.002 + 0.028 * Math.exp(-((x / 0.078) ** 2))
        : profile?.gap ? 0.002 + passage
        : "طظض".includes(glyph) ? 0.002 + 0.05 * (1 - THREE.MathUtils.smoothstep(wz, -0.18, 0.09))
        : 0.0015 + 0.13 * (1 - mProg);
      let wy = smoothMin(targetWy, roof - clearance, 0.015);
      if (dental && wz > 0.88) {
        // The blade meets the cutting edge from below, never through the crown.
        wy = smoothMin(wy, 0.001 + Math.max(0, 0.922 - wz) * 2, 0.01);
      }
      posArr[ptr++] = x;
      posArr[ptr++] = wy;
      posArr[ptr++] = wz;

      if (!colArr) continue;

      // Tongue Coloring
      const dorsalLight = (sinT >= 0.0) ? (0.84 + 0.18 * Math.pow(sinT, 0.75)) : Math.max(0.34, 0.84 + sinT * 0.48);
      const sublingualArchShadow = (sinT < -0.05) ? (Math.pow(Math.min(1.0, (-0.05 - sinT) / 0.95), 1.1) * (0.30 + 0.14 * Math.sin(s * Math.PI))) : 0.0;
      const molarCushionWave = (s > 0.18 && s < 0.74 && Math.abs(cosT) > 0.45 && sinT > -0.25)
        ? (0.045 * Math.cos(s * 6.5 * Math.PI * 2) * Math.pow((Math.abs(cosT) - 0.45) / 0.55, 0.8)) : 0.0;
      const backSlopeShadow = Math.pow(Math.max(0.0, (0.28 - s) / 0.28), 1.4) * 0.15;
      const shadeT = Math.max(0.30, Math.min(1.06, dorsalLight - sublingualArchShadow - backSlopeShadow + molarCushionWave + pressMeatFactor * 0.05));

      const midline = Math.exp(-((cosT / 0.12) ** 2)) * Math.max(0, sinT) * Math.sin(Math.PI * s);
      const blush = 0.03 * Math.sin(39 * s + 7 * cosT) * Math.cos(11 * cosT);
      const tissueShade = shadeT * (1 - 0.20 * midline + blush);
      let rT = 0.75 * tissueShade;
      let gT = (0.089 + 0.064 * Math.max(0, sinT)) * tissueShade;
      let bT = (0.143 + 0.073 * Math.max(0, sinT)) * tissueShade;

      if (model?.anatomy) {
        const absC = Math.abs(cosT);
        let zoneRGB = [0.49, 0.23, 0.93]; // Root: നാവിന്റെ മുരട് (#7c3aed)
        if (s > 0.85 && absC < 0.66) zoneRGB = [0.02, 0.59, 0.41]; // Tip: നാവിന്റെ തുമ്പ് (#059669)
        else if (absC >= 0.58 && s >= 0.16 && s <= 0.84 && sinT > -0.45) zoneRGB = [0.85, 0.47, 0.02]; // Sides: നാവിന്റെ അരിക് (#d97706)
        else if (s >= 0.36 && s <= 0.85) zoneRGB = [0.15, 0.39, 0.92]; // Middle: നാവിന്റെ മധ്യമം (#2563eb)

        const anatShade = Math.max(0.34, Math.min(1.06, shadeT * 1.08));
        rT = zoneRGB[0] * anatShade;
        gT = zoneRGB[1] * anatShade;
        bT = zoneRGB[2] * anatShade;
      } else if (model?.highlight) {
        const lid = activeLetter.id;
        const absCos = Math.abs(cosT);
        const topMask = Math.max(0.0, Math.min(1.0, (sinT + 0.18) / 0.55));
        const edgeMask = Math.max(0.0, Math.min(1.0, (sinT + 0.38) / 0.55));
        let pW = 0.0, sW = 0.0;

        if (lid === 'dhaad') {
          const isRight = (cosT < 0);
          const isLeft = (cosT > 0);
          const activeDhaadMode = model?.dhaadMode ?? "both";
          const isPressed = (activeDhaadMode === 'both') || (activeDhaadMode === 'right' && isRight) || (activeDhaadMode === 'left' && isLeft);
          const latRim = Math.pow(Math.max(0.0, (absCos - 0.46) / 0.54), 1.15) * dhaadMolarEnv * edgeMask;
          const frontSmoothTip = Math.pow(Math.max(0.0, (s - 0.78) / 0.22), 1.2) * Math.pow(Math.max(0.0, absCos * 0.5 + 0.5), 0.6) * edgeMask;
          const backIstila = Math.exp(-Math.pow((s - 0.32) / 0.16, 2)) * Math.exp(-Math.pow(absCos / 0.45, 2)) * topMask;

          if (isPressed) {
            pW = Math.min(0.92, latRim * 1.15);
            sW = Math.min(0.72, (frontSmoothTip * 0.78 + backIstila * 0.45) * (1.0 - pW));
          } else {
            pW = 0.0;
            sW = Math.min(0.80, latRim * 0.85 + frontSmoothTip * 0.78 + backIstila * 0.45);
          }
        } else if (isAlveolar || isNatiyyah) {
          const front = THREE.MathUtils.smoothstep(s, 0.70, 0.89);
          const span = lid === "laam" ? 1 : Math.exp(-((absCos / 0.68) ** 2));
          pW = front * span * topMask * 0.92;
        } else if (profile) {
          const mark = middleTongueMark(profile, x, wz - focus, roof - wy);
          pW = mark.contact * topMask;
          sW = mark.passage * topMask;
        } else if (lid === "qaaf" || lid === "kaaf") {
          pW = Math.exp(-(((wz - focus) / 0.15) ** 2)) * topMask * 0.93;
        } else if (pharyngeal || dorsalMode === "uvular_fricative") {
          const zone = pharyngeal ? (wz + 0.675) / 0.075 : (wz - focus) / 0.115;
          sW = Math.exp(-(zone ** 2)) * (pharyngeal ? 1 : topMask) * 0.80;
        } else if (lid === 'saad' || lid === 'zaay' || lid === 'seen') {
          const tipApex = Math.pow(Math.max(0.0, (s - 0.89) / 0.11), 1.1) * Math.exp(-Math.pow(absCos / 0.56, 2));
          const bladeShoulders = arch(0.47, 0.31) * Math.exp(-(((absCos - 0.62) / 0.24) ** 2));
          const whistleGroove = arch(0.56, 0.4, 0.2) * Math.exp(-((absCos / 0.24) ** 2));
          const backIstila = (lid === 'saad') ? (Math.exp(-Math.pow((s - 0.25) / 0.14, 2)) * topMask * 0.65) : 0.0;
          pW = Math.min(0.90, (tipApex + bladeShoulders) * topMask * 0.90);
          sW = Math.min(0.82, (whistleGroove * topMask * 0.82 + backIstila) * (1.0 - pW));
        } else if (lid === 'thaa_heavy' || lid === 'dhaal_zaa' || lid === 'thaa_light') {
          const pressCore = Math.exp(-Math.pow((s - 0.88) / 0.09, 2)) * Math.exp(-Math.pow(absCos / 0.68, 2));
          pW = pressCore * topMask * 0.90;
          const cushionHalo = Math.pow(Math.max(0.0, (s - 0.76) / 0.24), 0.95) * edgeMask * 0.62;
          sW = cushionHalo * (1.0 - pW);
        }

        if (!profile && !dental && lid !== "dhaad" && !(sibilant && s > 0.9)) {
          pW *= 1 - THREE.MathUtils.smoothstep(roof - wy, 0.006, 0.025);
        }
        pW *= mProg;
        sW *= mProg;
        rT = rT * (1.0 - pW - sW) + 0.04 * pW + 0.48 * sW;
        gT = gT * (1.0 - pW - sW) + 0.46 * pW + 0.92 * sW;
        bT = bT * (1.0 - pW - sW) + 0.16 * pW + 0.60 * sW;
      }

      colArr[cPtr++] = rT;
      colArr[cPtr++] = gT;
      colArr[cPtr++] = bT;
    }
  }
}
