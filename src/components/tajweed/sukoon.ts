import { getSifaatForLetter, type LetterPreset } from "@/data/tajweedData";

export function sukoonProfile({ letter, phoneticSound }: LetterPreset) {
  const sifaat = getSifaatForLetter(letter === "ء" ? "أ" : letter);
  const has = (id: string) => sifaat.some((s) => s.id === id);
  const breath = has("hams") ? "hams" : "jahr";
  const sound = has("shiddah") ? "shiddah" : has("tawassut") ? "tawassut" : "rikhwah";
  // Illustrative animation units only. The ordering is meaningful, not the ratios.
  const consonant = 180;
  const length = sound === "shiddah" ? 150 : sound === "tawassut" ? 250 : 360;
  const release = sound === "shiddah" && letter !== "ء" ? consonant + 100 : undefined;
  return {
    letter, phoneticSound, start: 0, consonant, release, end: consonant + length, breath, sound,
    nasal: letter === "ن" || letter === "م",
    // Modern voicing and the traditional category of jahr are distinct.
    voiced: breath === "jahr" && !"ءقط".includes(letter),
  } as const;
}

export type Profile = ReturnType<typeof sukoonProfile>;

export function flowFrame(p: Profile, ms: number) {
  const before = ms < p.start;
  const finished = ms >= p.end;
  const vowel = !before && ms < p.consonant;
  const active = ms >= p.consonant && !finished;
  const released = active && p.release !== undefined && ms >= p.release;
  const stopped = active && !released && p.sound === "shiddah";
  const hams = p.breath === "hams";
  const phase = before ? "ready" : finished ? "end" : vowel ? "vowel"
    : stopped ? "closure" : released ? (hams ? "puff" : "bounce")
    : p.nasal ? "hum" : "flow";
  const air = before || finished ? "rest" : vowel ? "open" : stopped ? "blocked"
    : p.nasal ? "throughNose" : hams ? "free" : released ? "short" : "gentle";
  const sound = before || finished ? "rest" : vowel ? "vowel" : stopped ? "stops"
    : released ? (hams ? "breathOnly" : "bounce") : p.sound === "tawassut" ? "part" : "runs";
  const folds = before || finished ? "rest" : active && p.letter === "ء" ? "shut"
    : vowel || p.voiced ? "buzz" : "still";
  // Anticipate contact during the last part of the vowel and release quickly.
  const approach = Math.max(0, Math.min(1, 1 + (ms - p.consonant) / 85));
  const relax = Math.max(0, Math.min(1, (ms - (p.release ?? p.end)) / (p.release ? 42 : 90)));
  const pose = approach * (1 - relax);
  return { phase, air, sound, folds, active, stopped, released, pose } as const;
}
