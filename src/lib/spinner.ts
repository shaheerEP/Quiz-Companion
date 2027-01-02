export interface SpinnerColorOption {
  id: string;
  name: string;
  hex: string;
  textColor: string;
}

export const SPINNER_PALETTE: SpinnerColorOption[] = [
  { id: "red", name: "Red", hex: "#EF4444", textColor: "#FFFFFF" },
  { id: "orange", name: "Orange", hex: "#F97316", textColor: "#FFFFFF" },
  { id: "yellow", name: "Yellow", hex: "#FACC15", textColor: "#1E293B" },
  { id: "green", name: "Green", hex: "#22C55E", textColor: "#FFFFFF" },
  { id: "teal", name: "Teal", hex: "#14B8A6", textColor: "#FFFFFF" },
  { id: "blue", name: "Blue", hex: "#3B82F6", textColor: "#FFFFFF" },
  { id: "indigo", name: "Indigo", hex: "#6366F1", textColor: "#FFFFFF" },
  { id: "purple", name: "Purple", hex: "#A855F7", textColor: "#FFFFFF" },
  { id: "pink", name: "Pink", hex: "#EC4899", textColor: "#FFFFFF" },
  { id: "slate", name: "Charcoal", hex: "#334155", textColor: "#FFFFFF" },
];

export interface SpinnerEntry {
  id: string;
  label: string;
  color: string;
}

export interface SpinnerSlice {
  sliceId: string;
  entryId: string;
  label: string;
  color: string;
  textColor: string;
}

export interface NormalizedSpinnerSettings {
  enabledForStudents: boolean;
  maxDuration: number;
  defaultDuration: number;
  allowDurationEdit: boolean;
  maxEntries: number;
  defaultRepeatCount: number;
  maxRepeatCount: number;
  allowRepeatEdit: boolean;
}

export const DEFAULT_SPINNER_SETTINGS = {
  spinnerEnabledForStudents: true,
  spinnerMaxDuration: 10,
  spinnerDefaultDuration: 5,
  spinnerAllowDurationEdit: true,
  spinnerMaxEntries: 20,
  spinnerDefaultRepeatCount: 1,
  spinnerMaxRepeatCount: 5,
  spinnerAllowRepeatEdit: true,
};

export function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function normalizeSpinnerSettings(raw?: Partial<import("@/models/Settings").ISettingsValue> | null): NormalizedSpinnerSettings {
  const maxDuration = clampInt(
    raw?.spinnerMaxDuration,
    1,
    60,
    DEFAULT_SPINNER_SETTINGS.spinnerMaxDuration
  );
  const defaultDuration = clampInt(
    raw?.spinnerDefaultDuration,
    1,
    maxDuration,
    Math.min(DEFAULT_SPINNER_SETTINGS.spinnerDefaultDuration, maxDuration)
  );
  const maxRepeatCount = clampInt(
    raw?.spinnerMaxRepeatCount,
    1,
    10,
    DEFAULT_SPINNER_SETTINGS.spinnerMaxRepeatCount
  );
  const defaultRepeatCount = clampInt(
    raw?.spinnerDefaultRepeatCount,
    1,
    maxRepeatCount,
    Math.min(DEFAULT_SPINNER_SETTINGS.spinnerDefaultRepeatCount, maxRepeatCount)
  );
  const maxEntries = clampInt(
    raw?.spinnerMaxEntries,
    2,
    50,
    DEFAULT_SPINNER_SETTINGS.spinnerMaxEntries
  );

  return {
    enabledForStudents: raw?.spinnerEnabledForStudents !== false,
    maxDuration,
    defaultDuration,
    allowDurationEdit: raw?.spinnerAllowDurationEdit !== false,
    maxEntries,
    defaultRepeatCount,
    maxRepeatCount,
    allowRepeatEdit: raw?.spinnerAllowRepeatEdit !== false,
  };
}

const PALETTE_BY_HEX = new Map(SPINNER_PALETTE.map((c) => [c.hex.toUpperCase(), c]));

export function sanitizeSpinnerColor(hex?: string, fallbackIndex = 0): SpinnerColorOption {
  if (hex) {
    const matched = PALETTE_BY_HEX.get(hex.toUpperCase());
    if (matched) return matched;
  }
  return SPINNER_PALETTE[((fallbackIndex % SPINNER_PALETTE.length) + SPINNER_PALETTE.length) % SPINNER_PALETTE.length];
}

export function pickDistinctColor(
  usedAdjacentColors: (string | undefined)[],
  preferredIndex = 0
): string {
  const avoidSet = new Set(
    usedAdjacentColors.filter(Boolean).map((c) => c!.toUpperCase())
  );
  for (let offset = 0; offset < SPINNER_PALETTE.length; offset++) {
    const candidate = SPINNER_PALETTE[(preferredIndex + offset) % SPINNER_PALETTE.length];
    if (!avoidSet.has(candidate.hex.toUpperCase())) {
      return candidate.hex;
    }
  }
  return SPINNER_PALETTE[preferredIndex % SPINNER_PALETTE.length].hex;
}

export function createDefaultSpinnerEntries(): SpinnerEntry[] {
  const defaults = ["Option 1", "Option 2", "Option 3", "Option 4"];
  const colors = ["#EF4444", "#3B82F6", "#22C55E", "#FACC15"];
  return defaults.map((label, idx) => ({
    id: `entry-${idx + 1}`,
    label,
    color: colors[idx],
  }));
}

export function assignDistinctColors(entries: SpinnerEntry[]): SpinnerEntry[] {
  const result: SpinnerEntry[] = [];
  for (let i = 0; i < entries.length; i++) {
    const prevHex = i > 0 ? result[i - 1].color : undefined;
    const firstHex = i === entries.length - 1 && entries.length > 2 ? result[0].color : undefined;
    const color = pickDistinctColor([prevHex, firstHex], i);
    result.push({ ...entries[i], color });
  }
  return result;
}

/**
 * Expands unique options into interleaved slices according to repeatCount.
 * E.g. [A, B, C] with repeatCount=3 -> [A, B, C, A, B, C, A, B, C].
 * Guarantees adjacent slices have distinct colors when multiple palette colors exist.
 */
export function buildWheelSlices(entries: SpinnerEntry[], repeatCount: number): SpinnerSlice[] {
  const activeEntries = entries.filter((e) => e.label.trim().length > 0);
  if (activeEntries.length === 0) return [];

  const safeRepeat = Math.max(1, Math.min(10, Math.round(repeatCount)));
  const slices: SpinnerSlice[] = [];

  if (activeEntries.length === 1) {
    // If a single option is repeated multiple times, cycle palette colors so each part is visually distinct
    const entry = activeEntries[0];
    const startIdx = SPINNER_PALETTE.findIndex(
      (c) => c.hex.toUpperCase() === sanitizeSpinnerColor(entry.color).hex.toUpperCase()
    );
    for (let r = 0; r < safeRepeat; r++) {
      const colorOpt = SPINNER_PALETTE[(Math.max(0, startIdx) + r) % SPINNER_PALETTE.length];
      slices.push({
        sliceId: `${entry.id}__r${r}`,
        entryId: entry.id,
        label: entry.label.trim(),
        color: colorOpt.hex,
        textColor: colorOpt.textColor,
      });
    }
    return slices;
  }

  for (let r = 0; r < safeRepeat; r++) {
    for (let i = 0; i < activeEntries.length; i++) {
      const entry = activeEntries[i];
      const colorOpt = sanitizeSpinnerColor(entry.color, i);
      slices.push({
        sliceId: `${entry.id}__r${r}`,
        entryId: entry.id,
        label: entry.label.trim(),
        color: colorOpt.hex,
        textColor: colorOpt.textColor,
      });
    }
  }

  return slices;
}
