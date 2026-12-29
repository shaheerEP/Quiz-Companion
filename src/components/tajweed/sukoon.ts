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
  // One brief tongue-tip tap, shared by the two views of rāʼ.
  const tap = p.letter === "ر" ? Math.exp(-(((ms - p.consonant - 65) / 27) ** 2)) : 1;
  return { phase, air, sound, folds, active, stopped, released, pose, tap } as const;
}

// Approximate landmarks in the decoded Huroof MP3 clips, in milliseconds.
// The vowel, consonant and room decay are distinct. These are listening cues,
// not prescribed recitation lengths or measurements of airflow.
interface Cue {
  start?: number;
  consonant: number;
  release?: number;
  end: number;
}

const cues: Record<string, Cue> = {
  "ء": { consonant: 130, end: 235 },
  "ب": { consonant: 155, release: 300, end: 405 },
  "ت": { consonant: 140, release: 290, end: 380 },
  "ث": { consonant: 180, end: 1340 },
  "ج": { consonant: 135, release: 275, end: 390 },
  "ح": { consonant: 145, end: 1120 },
  "خ": { consonant: 190, end: 1080 },
  "د": { consonant: 145, release: 295, end: 410 },
  "ذ": { consonant: 190, end: 1180 },
  "ر": { consonant: 195, end: 555 },
  "ز": { consonant: 215, end: 1240 },
  "س": { consonant: 180, end: 1490 },
  "ش": { consonant: 190, end: 1560 },
  "ص": { consonant: 150, end: 1860 },
  "ض": { start: 225, consonant: 430, end: 955 },
  "ط": { consonant: 135, release: 280, end: 385 },
  "ظ": { consonant: 230, end: 1380 },
  "ع": { consonant: 190, end: 430 },
  "غ": { consonant: 200, end: 885 },
  "ف": { consonant: 185, end: 1220 },
  "ق": { consonant: 125, release: 260, end: 385 },
  "ك": { consonant: 120, release: 250, end: 355 },
  "ل": { consonant: 210, end: 720 },
  "م": { consonant: 230, end: 640 },
  "ن": { consonant: 265, end: 785 },
  "ه": { consonant: 180, end: 800 },
  "و": { consonant: 235, end: 745 },
  "ي": { consonant: 230, end: 720 },
};

// Keep the teaching bars proportional to the sifaat. Map each phase separately
// so a long recording cannot stretch the closure bar or shift the release.
export function playbackMap(profile: Profile) {
  const cue = cues[profile.letter];
  const lesson = [0, profile.consonant, profile.release ?? profile.end, profile.end];
  const recording = [cue.start ?? 0, cue.consonant, cue.release ?? cue.end, cue.end];

  function convert(value: number, from: number[], to: number[]) {
    if (value <= from[0]) return to[0];
    for (let i = 1; i < from.length; i++) {
      if (value <= from[i]) {
        const ratio = (value - from[i - 1]) / (from[i] - from[i - 1]);
        return to[i - 1] + ratio * (to[i] - to[i - 1]);
      }
    }
    return to[3];
  }
  return {
    toAudio: (position: number) => convert(position, lesson, recording) / 1000,
    toLesson: (seconds: number) => convert(seconds * 1000, recording, lesson),
  };
}
