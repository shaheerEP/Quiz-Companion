import {
  LETTER_PRESETS,
  SIFAAT_DATA,
  getSifaatForLetter,
  type LetterPreset,
  type SifahItem,
} from "@/data/tajweedData";

// ============================================================================
// 1. CONSISTENT 5-MAKHRAJ-ZONE COLOUR PALETTE
// ============================================================================

export type MakhrajZone =
  | "al-halq"
  | "al-lisan"
  | "ash-shafatan"
  | "al-jawf"
  | "al-khayshum";

export interface ZoneTheme {
  id: MakhrajZone;
  nameEn: string;
  nameAr: string;
  shortLabel: string;
  helperDesc: string;
  colorName: "rose" | "blue" | "emerald" | "amber" | "purple";
  bgSoft: string;
  bgHover: string;
  bgSolid: string;
  border: string;
  textStrong: string;
  textMuted: string;
  badge: string;
  ring: string;
  dot: string;
  accentHex: string;
}

export const ZONE_THEMES: Record<MakhrajZone, ZoneTheme> = {
  "al-halq": {
    id: "al-halq",
    nameEn: "Al-Halq (Throat)",
    nameAr: "الحَلْق",
    shortLabel: "Throat",
    helperDesc: "Produced deep, middle, or top of the throat",
    colorName: "rose",
    bgSoft: "bg-rose-50/90 dark:bg-rose-950/40",
    bgHover: "hover:bg-rose-100/80 dark:hover:bg-rose-900/45",
    bgSolid: "bg-rose-600 text-white",
    border: "border-rose-200 dark:border-rose-800/70",
    textStrong: "text-rose-700 dark:text-rose-300",
    textMuted: "text-rose-600/80 dark:text-rose-400/80",
    badge:
      "bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-700",
    ring: "ring-rose-300 dark:ring-rose-700",
    dot: "bg-rose-500",
    accentHex: "#e11d48",
  },
  "al-lisan": {
    id: "al-lisan",
    nameEn: "Al-Lisan (Tongue)",
    nameAr: "اللِّسَان",
    shortLabel: "Tongue",
    helperDesc: "Articulated with the root, middle, side, or tip of the tongue",
    colorName: "blue",
    bgSoft: "bg-blue-50/90 dark:bg-blue-950/40",
    bgHover: "hover:bg-blue-100/80 dark:hover:bg-blue-900/45",
    bgSolid: "bg-blue-600 text-white",
    border: "border-blue-200 dark:border-blue-800/70",
    textStrong: "text-blue-700 dark:text-blue-300",
    textMuted: "text-blue-600/80 dark:text-blue-400/80",
    badge:
      "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-200 border-blue-200 dark:border-blue-700",
    ring: "ring-blue-300 dark:ring-blue-700",
    dot: "bg-blue-500",
    accentHex: "#2563eb",
  },
  "ash-shafatan": {
    id: "ash-shafatan",
    nameEn: "Ash-Shafatan (Lips)",
    nameAr: "الشَّفَتَان",
    shortLabel: "Lips",
    helperDesc: "Articulated between both lips or lower lip & upper teeth",
    colorName: "emerald",
    bgSoft: "bg-emerald-50/90 dark:bg-emerald-950/40",
    bgHover: "hover:bg-emerald-100/80 dark:hover:bg-emerald-900/45",
    bgSolid: "bg-emerald-600 text-white",
    border: "border-emerald-200 dark:border-emerald-800/70",
    textStrong: "text-emerald-700 dark:text-emerald-300",
    textMuted: "text-emerald-600/80 dark:text-emerald-400/80",
    badge:
      "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-200 border-emerald-200 dark:border-emerald-700",
    ring: "ring-emerald-300 dark:ring-emerald-700",
    dot: "bg-emerald-500",
    accentHex: "#059669",
  },
  "al-jawf": {
    id: "al-jawf",
    nameEn: "Al-Jawf (Empty Space)",
    nameAr: "الجَوْف",
    shortLabel: "Empty Space",
    helperDesc: "Open air cavity in the mouth and throat for Madd vowels",
    colorName: "amber",
    bgSoft: "bg-amber-50/90 dark:bg-amber-950/40",
    bgHover: "hover:bg-amber-100/80 dark:hover:bg-amber-900/45",
    bgSolid: "bg-amber-600 text-white",
    border: "border-amber-200 dark:border-amber-800/70",
    textStrong: "text-amber-700 dark:text-amber-300",
    textMuted: "text-amber-600/80 dark:text-amber-400/80",
    badge:
      "bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-200 border-amber-200 dark:border-amber-700",
    ring: "ring-amber-300 dark:ring-amber-700",
    dot: "bg-amber-500",
    accentHex: "#d97706",
  },
  "al-khayshum": {
    id: "al-khayshum",
    nameEn: "Al-Khayshum (Nasal)",
    nameAr: "الخَيْشُوم",
    shortLabel: "Nasal",
    helperDesc: "Nasal passage producing the warm Ghunnah hum",
    colorName: "purple",
    bgSoft: "bg-purple-50/90 dark:bg-purple-950/40",
    bgHover: "hover:bg-purple-100/80 dark:hover:bg-purple-900/45",
    bgSolid: "bg-purple-600 text-white",
    border: "border-purple-200 dark:border-purple-800/70",
    textStrong: "text-purple-700 dark:text-purple-300",
    textMuted: "text-purple-600/80 dark:text-purple-400/80",
    badge:
      "bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200 border-purple-200 dark:border-purple-700",
    ring: "ring-purple-300 dark:ring-purple-700",
    dot: "bg-purple-500",
    accentHex: "#7c3aed",
  },
};

export const MAKHRAJ_ZONES: ZoneTheme[] = [
  ZONE_THEMES["al-halq"],
  ZONE_THEMES["al-lisan"],
  ZONE_THEMES["ash-shafatan"],
  ZONE_THEMES["al-jawf"],
  ZONE_THEMES["al-khayshum"],
];

export function getZoneForPreset(preset: LetterPreset): MakhrajZone {
  if (preset.isThroat) return "al-halq";
  if (preset.showLips) return "ash-shafatan";
  return "al-lisan";
}

// ============================================================================
// 2. SENSORY ICON DEFINITIONS FOR SIFAAT
// ============================================================================

export type SifahIconKey =
  | "wind"
  | "voice"
  | "stop"
  | "balance"
  | "waves"
  | "weight"
  | "feather"
  | "enclosed"
  | "open"
  | "bounce"
  | "whistle"
  | "spread"
  | "stretch"
  | "drift"
  | "trill"
  | "soft";

export interface SifahSensoryDef {
  id: string;
  label: string;
  ar: string;
  shortHint: string;
  iconKey: SifahIconKey;
  colorClass: string;
}

export const SIFAH_SENSORY_MAP: Record<string, SifahSensoryDef> = {
  hams: {
    id: "hams",
    label: "Breath / Hams",
    ar: "هَمْس",
    shortHint: "Soft puff of air flows out",
    iconKey: "wind",
    colorClass:
      "bg-cyan-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-800",
  },
  jahr: {
    id: "jahr",
    label: "Clear Voice / Jahr",
    ar: "جَهْر",
    shortHint: "Strong voice, breath stays in",
    iconKey: "voice",
    colorClass:
      "bg-sky-50 dark:bg-sky-950/50 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800",
  },
  shiddah: {
    id: "shiddah",
    label: "Firm Stop / Shiddah",
    ar: "شِدَّة",
    shortHint: "Sound locks shut for a moment",
    iconKey: "stop",
    colorClass:
      "bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800",
  },
  tawassut: {
    id: "tawassut",
    label: "Balanced / Tawassut",
    ar: "تَوَسُّط",
    shortHint: "Gentle half-flow, neither cut nor long",
    iconKey: "balance",
    colorClass:
      "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  rikhwah: {
    id: "rikhwah",
    label: "Smooth Flow / Rikhwah",
    ar: "رِخْو",
    shortHint: "Sound glides smoothly without stopping",
    iconKey: "waves",
    colorClass:
      "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  istila: {
    id: "istila",
    label: "Heavy / Tafkheem",
    ar: "اِسْتِعْلَاء",
    shortHint: "Back tongue rises for a full, heavy sound",
    iconKey: "weight",
    colorClass:
      "bg-purple-50 dark:bg-purple-950/50 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800",
  },
  istifal: {
    id: "istifal",
    label: "Light / Tarqeeq",
    ar: "اِسْتِفَال",
    shortHint: "Tongue stays flat for a light, crisp sound",
    iconKey: "feather",
    colorClass:
      "bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800",
  },
  itbaq: {
    id: "itbaq",
    label: "Palate Hug / Itbaq",
    ar: "إِطْبَاق",
    shortHint: "Tongue hugs the roof tightly",
    iconKey: "enclosed",
    colorClass:
      "bg-violet-50 dark:bg-violet-950/50 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800",
  },
  infitah: {
    id: "infitah",
    label: "Open Space / Infitah",
    ar: "اِنْفِتَاح",
    shortHint: "Air space stays open under the roof",
    iconKey: "open",
    colorClass:
      "bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800",
  },
  qalqalah: {
    id: "qalqalah",
    label: "Bounce / Qalqalah",
    ar: "قَلْقَلَة",
    shortHint: "Crisp bouncing echo when paused",
    iconKey: "bounce",
    colorClass:
      "bg-orange-50 dark:bg-orange-950/50 text-orange-700 dark:text-orange-300 border-orange-200 dark:border-orange-800",
  },
  safeer: {
    id: "safeer",
    label: "Whistle / Safeer",
    ar: "صَفِير",
    shortHint: "Sharp bird-like whistling sound",
    iconKey: "whistle",
    colorClass:
      "bg-pink-50 dark:bg-pink-950/50 text-pink-700 dark:text-pink-300 border-pink-200 dark:border-pink-800",
  },
  tafashshi: {
    id: "tafashshi",
    label: "Wide Air / Tafashshi",
    ar: "تَفَشِّي",
    shortHint: "Air spreads softly across the mouth",
    iconKey: "spread",
    colorClass:
      "bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  },
  istitalah: {
    id: "istitalah",
    label: "Long Stretch / Istitalah",
    ar: "اِسْتِطَالَة",
    shortHint: "Sound stretches along the tongue side",
    iconKey: "stretch",
    colorClass:
      "bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
  },
  inhiraf: {
    id: "inhiraf",
    label: "Gentle Drift / Inhiraf",
    ar: "اِنْحِرَاف",
    shortHint: "Sound curves smoothly around the tongue",
    iconKey: "drift",
    colorClass:
      "bg-fuchsia-50 dark:bg-fuchsia-950/50 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-200 dark:border-fuchsia-800",
  },
  takreer: {
    id: "takreer",
    label: "Gentle Tap / Takreer",
    ar: "تَكْرِير",
    shortHint: "Single light tip tap (avoid over-rolling)",
    iconKey: "trill",
    colorClass:
      "bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800",
  },
  leen: {
    id: "leen",
    label: "Soft & Easy / Leen",
    ar: "لِين",
    shortHint: "Glides out effortlessly when soft",
    iconKey: "soft",
    colorClass:
      "bg-lime-50 dark:bg-lime-950/50 text-lime-700 dark:text-lime-300 border-lime-200 dark:border-lime-800",
  },
};

export function getAccurateSifaatForPreset(preset: LetterPreset): SifahItem[] {
  const base = getSifaatForLetter(preset.letter);
  const ids = new Set(base.map((s) => s.id));
  // Fix edge cases where SIFAAT_DATA uses 'أ' or 'ة' in display arrays
  if (preset.id === "hamzah") ids.add("shiddah");
  if (preset.id === "taa_light") ids.add("infitah");
  return SIFAAT_DATA.filter((s) => ids.has(s.id));
}

// ============================================================================
// 3. UNIFIED MASTERY DATA TYPES
// ============================================================================

export interface SortItem {
  presetId: string;
  letter: string;
  label: string;
  bucket: "A" | "B";
  hint: string;
}

export interface SortBucket {
  id: "A" | "B";
  label: string;
  sublabel: string;
  zone?: MakhrajZone;
  colorClass: string;
}

export interface MakhrajMatchOption {
  id: string;
  title: string;
  subtitle: string;
  zone: MakhrajZone;
  isCorrect: boolean;
  hint: string;
}

export interface WordSegment {
  text: string;
  baseLetter: string;
  isTarget: boolean;
}

export interface WordHuntItem {
  id: string;
  arabic: string;
  transliteration: string;
  meaning: string;
  segments: WordSegment[];
}

export interface RecallMakhrajOption {
  id: string;
  label: string;
  sublabel: string;
  zone: MakhrajZone;
  isCorrect: boolean;
  hint: string;
}

export interface LetterMasteryData {
  id: string;
  letter: string;
  nameEn: string;
  nameAr: string;
  tag: string;
  preset: LetterPreset;
  zone: MakhrajZone;
  secondaryZone?: MakhrajZone;
  makhrajShort: string;
  makhrajArabicTerm: string;
  kidClue: string;
  allSifahIds: string[];
  nextLetterId: string;
  prevLetterId: string;
  stage1: {
    makhrajSort: {
      prompt: string;
      bucketA: SortBucket;
      bucketB: SortBucket;
      items: SortItem[];
    };
    sifatSort: {
      prompt: string;
      bucketA: SortBucket;
      bucketB: SortBucket;
      items: SortItem[];
    };
    celebrationLine: string;
  };
  stage2: {
    makhrajMatch: {
      prompt: string;
      options: MakhrajMatchOption[];
    };
    sifatMatch: {
      prompt: string;
      targetSifahIds: string[];
      chipIds: string[];
    };
  };
  stage3: {
    earTraining: {
      prompt: string;
      confusableLetter: string;
      confusableName: string;
      hint: string;
    };
    wordHunt: {
      prompt: string;
      words: WordHuntItem[];
    };
  };
  stage4: {
    quickRecall: {
      makhrajQuestion: string;
      makhrajOptions: RecallMakhrajOption[];
      sifatQuestion: string;
      targetSifahIds: string[];
      sifahChoiceIds: string[];
    };
    voiceSelfCheck: {
      practicePrompt: string;
      tip: string;
    };
  };
}

// ============================================================================
// 4. CURATED QURANIC WORDS FOR ALL 28 ARABIC LETTERS
// ============================================================================

const QURANIC_WORD_BANK: Record<string, WordHuntItem[]> = {
  hamzah: [
    {
      id: "ahad",
      arabic: "أَحَدٌ",
      transliteration: "A-ha-dun",
      meaning: "One (Al-Ikhlas)",
      segments: [
        { text: "أَ", baseLetter: "ء", isTarget: true },
        { text: "حَ", baseLetter: "ح", isTarget: false },
        { text: "دٌ", baseLetter: "د", isTarget: false },
      ],
    },
    {
      id: "yamuru",
      arabic: "يَأْمُرُ",
      transliteration: "Ya'-mu-ru",
      meaning: "He commands",
      segments: [
        { text: "يَ", baseLetter: "ي", isTarget: false },
        { text: "أْ", baseLetter: "ء", isTarget: true },
        { text: "مُ", baseLetter: "م", isTarget: false },
        { text: "رُ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "saala",
      arabic: "سَأَلَ",
      transliteration: "Sa-a-la",
      meaning: "He asked",
      segments: [
        { text: "سَ", baseLetter: "س", isTarget: false },
        { text: "أَ", baseLetter: "ء", isTarget: true },
        { text: "لَ", baseLetter: "ل", isTarget: false },
      ],
    },
  ],
  haa_light: [
    {
      id: "huwa",
      arabic: "هُوَ",
      transliteration: "Hu-wa",
      meaning: "He is",
      segments: [
        { text: "هُ", baseLetter: "ه", isTarget: true },
        { text: "وَ", baseLetter: "و", isTarget: false },
      ],
    },
    {
      id: "lahum",
      arabic: "لَهُمْ",
      transliteration: "La-hum",
      meaning: "For them",
      segments: [
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "هُ", baseLetter: "ه", isTarget: true },
        { text: "مْ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "ihdi",
      arabic: "اهْدِ",
      transliteration: "Ih-di",
      meaning: "Guide (Al-Fatihah)",
      segments: [
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "هْ", baseLetter: "ه", isTarget: true },
        { text: "دِ", baseLetter: "د", isTarget: false },
      ],
    },
  ],
  ayn: [
    {
      id: "alima",
      arabic: "عَلِمَ",
      transliteration: "'A-li-ma",
      meaning: "He knew",
      segments: [
        { text: "عَ", baseLetter: "ع", isTarget: true },
        { text: "لِ", baseLetter: "ل", isTarget: false },
        { text: "مَ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "nabudu",
      arabic: "نَعْبُدُ",
      transliteration: "Na'-bu-du",
      meaning: "We worship (Al-Fatihah)",
      segments: [
        { text: "نَ", baseLetter: "ن", isTarget: false },
        { text: "عْ", baseLetter: "ع", isTarget: true },
        { text: "بُ", baseLetter: "ب", isTarget: false },
        { text: "دُ", baseLetter: "د", isTarget: false },
      ],
    },
    {
      id: "sameeun",
      arabic: "سَمِيعٌ",
      transliteration: "Sa-mee-'un",
      meaning: "All-Hearing",
      segments: [
        { text: "سَ", baseLetter: "س", isTarget: false },
        { text: "مِ", baseLetter: "م", isTarget: false },
        { text: "ي", baseLetter: "ي", isTarget: false },
        { text: "عٌ", baseLetter: "ع", isTarget: true },
      ],
    },
  ],
  haa_pharyngeal: [
    {
      id: "haqqun",
      arabic: "حَقٌّ",
      transliteration: "Haq-qun",
      meaning: "Truth",
      segments: [
        { text: "حَ", baseLetter: "ح", isTarget: true },
        { text: "قٌّ", baseLetter: "ق", isTarget: false },
      ],
    },
    {
      id: "raheem",
      arabic: "رَحِيمٌ",
      transliteration: "Ra-hee-mun",
      meaning: "Most Merciful",
      segments: [
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "حِ", baseLetter: "ح", isTarget: true },
        { text: "ي", baseLetter: "ي", isTarget: false },
        { text: "مٌ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "sabbaha",
      arabic: "سَبَّحَ",
      transliteration: "Sab-ba-ha",
      meaning: "He glorified",
      segments: [
        { text: "سَ", baseLetter: "س", isTarget: false },
        { text: "بَّ", baseLetter: "ب", isTarget: false },
        { text: "حَ", baseLetter: "ح", isTarget: true },
      ],
    },
  ],
  ghayn: [
    {
      id: "ghafoor",
      arabic: "غَفُورٌ",
      transliteration: "Gha-foo-run",
      meaning: "All-Forgiving",
      segments: [
        { text: "غَ", baseLetter: "غ", isTarget: true },
        { text: "فُ", baseLetter: "ف", isTarget: false },
        { text: "و", baseLetter: "و", isTarget: false },
        { text: "رٌ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "ghayri",
      arabic: "غَيْرِ",
      transliteration: "Ghay-ri",
      meaning: "Other than (Al-Fatihah)",
      segments: [
        { text: "غَ", baseLetter: "غ", isTarget: true },
        { text: "يْ", baseLetter: "ي", isTarget: false },
        { text: "رِ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "balagha",
      arabic: "بَلَغَ",
      transliteration: "Ba-la-gha",
      meaning: "He reached",
      segments: [
        { text: "بَ", baseLetter: "ب", isTarget: false },
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "غَ", baseLetter: "غ", isTarget: true },
      ],
    },
  ],
  khaa: [
    {
      id: "khalaqa",
      arabic: "خَلَقَ",
      transliteration: "Kha-la-qa",
      meaning: "He created",
      segments: [
        { text: "خَ", baseLetter: "خ", isTarget: true },
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "قَ", baseLetter: "ق", isTarget: false },
      ],
    },
    {
      id: "khayrun",
      arabic: "خَيْرٌ",
      transliteration: "Khay-run",
      meaning: "Goodness",
      segments: [
        { text: "خَ", baseLetter: "خ", isTarget: true },
        { text: "يْ", baseLetter: "ي", isTarget: false },
        { text: "رٌ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "akhraja",
      arabic: "أَخْرَجَ",
      transliteration: "Akh-ra-ja",
      meaning: "Brought forth",
      segments: [
        { text: "أَ", baseLetter: "ء", isTarget: false },
        { text: "خْ", baseLetter: "خ", isTarget: true },
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "جَ", baseLetter: "ج", isTarget: false },
      ],
    },
  ],
  qaaf: [
    {
      id: "qul",
      arabic: "قُلْ",
      transliteration: "Qul",
      meaning: "Say (Al-Ikhlas)",
      segments: [
        { text: "قُ", baseLetter: "ق", isTarget: true },
        { text: "لْ", baseLetter: "ل", isTarget: false },
      ],
    },
    {
      id: "khalaqa_q",
      arabic: "خَلَقَ",
      transliteration: "Kha-la-qa",
      meaning: "He created",
      segments: [
        { text: "خَ", baseLetter: "خ", isTarget: false },
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "قَ", baseLetter: "ق", isTarget: true },
      ],
    },
    {
      id: "haqq_q",
      arabic: "حَقٌّ",
      transliteration: "Haq-qun",
      meaning: "Truth",
      segments: [
        { text: "حَ", baseLetter: "ح", isTarget: false },
        { text: "قٌّ", baseLetter: "ق", isTarget: true },
      ],
    },
  ],
  kaaf: [
    {
      id: "kutub",
      arabic: "كُتُبٌ",
      transliteration: "Ku-tu-bun",
      meaning: "Scriptures / Books",
      segments: [
        { text: "كُ", baseLetter: "ك", isTarget: true },
        { text: "تُ", baseLetter: "ت", isTarget: false },
        { text: "بٌ", baseLetter: "ب", isTarget: false },
      ],
    },
    {
      id: "maliki_k",
      arabic: "مَلِكِ",
      transliteration: "Ma-li-ki",
      meaning: "King / Sovereign",
      segments: [
        { text: "مَ", baseLetter: "م", isTarget: false },
        { text: "لِ", baseLetter: "ل", isTarget: false },
        { text: "كِ", baseLetter: "ك", isTarget: true },
      ],
    },
    {
      id: "kaana",
      arabic: "كَانَ",
      transliteration: "Kaa-na",
      meaning: "Was / Is",
      segments: [
        { text: "كَ", baseLetter: "ك", isTarget: true },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "نَ", baseLetter: "ن", isTarget: false },
      ],
    },
  ],
  jeem: [
    {
      id: "jaala",
      arabic: "جَعَلَ",
      transliteration: "Ja-'a-la",
      meaning: "He made",
      segments: [
        { text: "جَ", baseLetter: "ج", isTarget: true },
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "لَ", baseLetter: "ل", isTarget: false },
      ],
    },
    {
      id: "sajada",
      arabic: "سَجَدَ",
      transliteration: "Sa-ja-da",
      meaning: "He prostrated",
      segments: [
        { text: "سَ", baseLetter: "س", isTarget: false },
        { text: "جَ", baseLetter: "ج", isTarget: true },
        { text: "دَ", baseLetter: "د", isTarget: false },
      ],
    },
    {
      id: "kharaja",
      arabic: "خَرَجَ",
      transliteration: "Kha-ra-ja",
      meaning: "Came out",
      segments: [
        { text: "خَ", baseLetter: "خ", isTarget: false },
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "جَ", baseLetter: "ج", isTarget: true },
      ],
    },
  ],
  sheen: [
    {
      id: "sharaha",
      arabic: "شَرَحَ",
      transliteration: "Sha-ra-ha",
      meaning: "Expanded (Ash-Sharh)",
      segments: [
        { text: "شَ", baseLetter: "ش", isTarget: true },
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "حَ", baseLetter: "ح", isTarget: false },
      ],
    },
    {
      id: "shams",
      arabic: "شَمْسٌ",
      transliteration: "Sham-sun",
      meaning: "The Sun",
      segments: [
        { text: "شَ", baseLetter: "ش", isTarget: true },
        { text: "مْ", baseLetter: "م", isTarget: false },
        { text: "سٌ", baseLetter: "س", isTarget: false },
      ],
    },
    {
      id: "khashiya",
      arabic: "خَشِيَ",
      transliteration: "Kha-shi-ya",
      meaning: "Feared Allah",
      segments: [
        { text: "خَ", baseLetter: "خ", isTarget: false },
        { text: "شِ", baseLetter: "ش", isTarget: true },
        { text: "يَ", baseLetter: "ي", isTarget: false },
      ],
    },
  ],
  yaa_cons: [
    {
      id: "yadu",
      arabic: "يَدُ",
      transliteration: "Ya-du",
      meaning: "Hand",
      segments: [
        { text: "يَ", baseLetter: "ي", isTarget: true },
        { text: "دُ", baseLetter: "د", isTarget: false },
      ],
    },
    {
      id: "yawmi",
      arabic: "يَوْمِ",
      transliteration: "Yaw-mi",
      meaning: "Day (Al-Fatihah)",
      segments: [
        { text: "يَ", baseLetter: "ي", isTarget: true },
        { text: "وْ", baseLetter: "و", isTarget: false },
        { text: "مِ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "alayhim",
      arabic: "عَلَيْهِمْ",
      transliteration: "'A-lay-him",
      meaning: "Upon them",
      segments: [
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "يْ", baseLetter: "ي", isTarget: true },
        { text: "هِ", baseLetter: "ه", isTarget: false },
        { text: "مْ", baseLetter: "م", isTarget: false },
      ],
    },
  ],
  dhaad: [
    {
      id: "daraba",
      arabic: "ضَرَبَ",
      transliteration: "Da-ra-ba",
      meaning: "Set forth",
      segments: [
        { text: "ضَ", baseLetter: "ض", isTarget: true },
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "بَ", baseLetter: "ب", isTarget: false },
      ],
    },
    {
      id: "ardun",
      arabic: "أَرْضٌ",
      transliteration: "Ar-dun",
      meaning: "The Earth",
      segments: [
        { text: "أَ", baseLetter: "ء", isTarget: false },
        { text: "رْ", baseLetter: "ر", isTarget: false },
        { text: "ضٌ", baseLetter: "ض", isTarget: true },
      ],
    },
    {
      id: "fadlun",
      arabic: "فَضْلٌ",
      transliteration: "Fad-lun",
      meaning: "Bounty / Grace",
      segments: [
        { text: "فَ", baseLetter: "ف", isTarget: false },
        { text: "ضْ", baseLetter: "ض", isTarget: true },
        { text: "لٌ", baseLetter: "ل", isTarget: false },
      ],
    },
  ],
  laam: [
    {
      id: "lahum_l",
      arabic: "لَهُمْ",
      transliteration: "La-hum",
      meaning: "For them",
      segments: [
        { text: "لَ", baseLetter: "ل", isTarget: true },
        { text: "هُ", baseLetter: "ه", isTarget: false },
        { text: "مْ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "qul_l",
      arabic: "قُلْ",
      transliteration: "Qul",
      meaning: "Say (Al-Ikhlas)",
      segments: [
        { text: "قُ", baseLetter: "ق", isTarget: false },
        { text: "لْ", baseLetter: "ل", isTarget: true },
      ],
    },
    {
      id: "khalaqa_l",
      arabic: "خَلَقَ",
      transliteration: "Kha-la-qa",
      meaning: "He created",
      segments: [
        { text: "خَ", baseLetter: "خ", isTarget: false },
        { text: "لَ", baseLetter: "ل", isTarget: true },
        { text: "قَ", baseLetter: "ق", isTarget: false },
      ],
    },
  ],
  noon: [
    {
      id: "nasru",
      arabic: "نَصْرُ",
      transliteration: "Nas-ru",
      meaning: "Victory (An-Nasr)",
      segments: [
        { text: "نَ", baseLetter: "ن", isTarget: true },
        { text: "صْ", baseLetter: "ص", isTarget: false },
        { text: "رُ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "min",
      arabic: "مِنْ",
      transliteration: "Min",
      meaning: "From",
      segments: [
        { text: "مِ", baseLetter: "م", isTarget: false },
        { text: "نْ", baseLetter: "ن", isTarget: true },
      ],
    },
    {
      id: "noorun",
      arabic: "نُورٌ",
      transliteration: "Noo-run",
      meaning: "Light (An-Noor)",
      segments: [
        { text: "نُ", baseLetter: "ن", isTarget: true },
        { text: "و", baseLetter: "و", isTarget: false },
        { text: "رٌ", baseLetter: "ر", isTarget: false },
      ],
    },
  ],
  raa: [
    {
      id: "rabbi_r",
      arabic: "رَبِّ",
      transliteration: "Rab-bi",
      meaning: "Lord (Al-Fatihah)",
      segments: [
        { text: "رَ", baseLetter: "ر", isTarget: true },
        { text: "بِّ", baseLetter: "ب", isTarget: false },
      ],
    },
    {
      id: "nasru_r",
      arabic: "نَصْرُ",
      transliteration: "Nas-ru",
      meaning: "Victory",
      segments: [
        { text: "نَ", baseLetter: "ن", isTarget: false },
        { text: "صْ", baseLetter: "ص", isTarget: false },
        { text: "رُ", baseLetter: "ر", isTarget: true },
      ],
    },
    {
      id: "qadeer",
      arabic: "قَدِيرٌ",
      transliteration: "Qa-dee-run",
      meaning: "All-Powerful",
      segments: [
        { text: "قَ", baseLetter: "ق", isTarget: false },
        { text: "دِ", baseLetter: "د", isTarget: false },
        { text: "ي", baseLetter: "ي", isTarget: false },
        { text: "رٌ", baseLetter: "ر", isTarget: true },
      ],
    },
  ],
  taa_heavy: [
    {
      id: "tayyib",
      arabic: "طَيِّبٌ",
      transliteration: "Tay-yi-bun",
      meaning: "Good & Pure",
      segments: [
        { text: "طَ", baseLetter: "ط", isTarget: true },
        { text: "يِّ", baseLetter: "ي", isTarget: false },
        { text: "بٌ", baseLetter: "ب", isTarget: false },
      ],
    },
    {
      id: "sirata_t",
      arabic: "صِرَاطَ",
      transliteration: "Si-raa-ta",
      meaning: "Path (Al-Fatihah)",
      segments: [
        { text: "صِ", baseLetter: "ص", isTarget: false },
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "طَ", baseLetter: "ط", isTarget: true },
      ],
    },
    {
      id: "ahaata",
      arabic: "أَحَاطَ",
      transliteration: "A-haa-ta",
      meaning: "Encompassed",
      segments: [
        { text: "أَ", baseLetter: "ء", isTarget: false },
        { text: "حَ", baseLetter: "ح", isTarget: false },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "طَ", baseLetter: "ط", isTarget: true },
      ],
    },
  ],
  daal: [
    {
      id: "deeni",
      arabic: "دِينِ",
      transliteration: "Dee-ni",
      meaning: "Judgment / Way",
      segments: [
        { text: "دِ", baseLetter: "د", isTarget: true },
        { text: "ي", baseLetter: "ي", isTarget: false },
        { text: "نِ", baseLetter: "ن", isTarget: false },
      ],
    },
    {
      id: "qad",
      arabic: "قَدْ",
      transliteration: "Qad",
      meaning: "Indeed",
      segments: [
        { text: "قَ", baseLetter: "ق", isTarget: false },
        { text: "دْ", baseLetter: "د", isTarget: true },
      ],
    },
    {
      id: "hamdu",
      arabic: "حَمْدُ",
      transliteration: "Ham-du",
      meaning: "Praise (Al-Fatihah)",
      segments: [
        { text: "حَ", baseLetter: "ح", isTarget: false },
        { text: "مْ", baseLetter: "م", isTarget: false },
        { text: "دُ", baseLetter: "د", isTarget: true },
      ],
    },
  ],
  taa_light: [
    {
      id: "tawwab",
      arabic: "تَوَّابٌ",
      transliteration: "Taw-waa-bun",
      meaning: "Accepting Repentance",
      segments: [
        { text: "تَ", baseLetter: "ت", isTarget: true },
        { text: "وَّ", baseLetter: "و", isTarget: false },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "بٌ", baseLetter: "ب", isTarget: false },
      ],
    },
    {
      id: "kitaab",
      arabic: "كِتَابٌ",
      transliteration: "Ki-taa-bun",
      meaning: "Book (Al-Baqarah)",
      segments: [
        { text: "كِ", baseLetter: "ك", isTarget: false },
        { text: "تَ", baseLetter: "ت", isTarget: true },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "بٌ", baseLetter: "ب", isTarget: false },
      ],
    },
    {
      id: "baytin",
      arabic: "بَيْتٍ",
      transliteration: "Bay-tin",
      meaning: "House",
      segments: [
        { text: "بَ", baseLetter: "ب", isTarget: false },
        { text: "يْ", baseLetter: "ي", isTarget: false },
        { text: "تٍ", baseLetter: "ت", isTarget: true },
      ],
    },
  ],
  saad: [
    {
      id: "sirata",
      arabic: "صِرَاطَ",
      transliteration: "Si-raa-ta",
      meaning: "Path (Al-Fatihah)",
      segments: [
        { text: "صِ", baseLetter: "ص", isTarget: true },
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "طَ", baseLetter: "ط", isTarget: false },
      ],
    },
    {
      id: "nasru_s",
      arabic: "نَصْرُ",
      transliteration: "Nas-ru",
      meaning: "Help / Victory",
      segments: [
        { text: "نَ", baseLetter: "ن", isTarget: false },
        { text: "صْ", baseLetter: "ص", isTarget: true },
        { text: "رُ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "akhlasa",
      arabic: "أَخْلَصَ",
      transliteration: "Akh-la-sa",
      meaning: "Sincere / Pure",
      segments: [
        { text: "أَ", baseLetter: "ء", isTarget: false },
        { text: "خْ", baseLetter: "خ", isTarget: false },
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "صَ", baseLetter: "ص", isTarget: true },
      ],
    },
  ],
  seen: [
    {
      id: "bismi_s",
      arabic: "بِسْمِ",
      transliteration: "Bis-mi",
      meaning: "In the name of",
      segments: [
        { text: "بِ", baseLetter: "ب", isTarget: false },
        { text: "سْ", baseLetter: "س", isTarget: true },
        { text: "مِ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "salaam",
      arabic: "سَلَامٌ",
      transliteration: "Sa-laa-mun",
      meaning: "Peace",
      segments: [
        { text: "سَ", baseLetter: "س", isTarget: true },
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "مٌ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "nafsun",
      arabic: "نَفْسٌ",
      transliteration: "Naf-sun",
      meaning: "Soul",
      segments: [
        { text: "نَ", baseLetter: "ن", isTarget: false },
        { text: "فْ", baseLetter: "ف", isTarget: false },
        { text: "سٌ", baseLetter: "س", isTarget: true },
      ],
    },
  ],
  zaay: [
    {
      id: "anzala",
      arabic: "أَنْزَلَ",
      transliteration: "An-za-la",
      meaning: "Sent down",
      segments: [
        { text: "أَ", baseLetter: "ء", isTarget: false },
        { text: "نْ", baseLetter: "ن", isTarget: false },
        { text: "زَ", baseLetter: "ز", isTarget: true },
        { text: "لَ", baseLetter: "ل", isTarget: false },
      ],
    },
    {
      id: "razaqa",
      arabic: "رَزَقَ",
      transliteration: "Ra-za-qa",
      meaning: "Provided",
      segments: [
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "زَ", baseLetter: "ز", isTarget: true },
        { text: "قَ", baseLetter: "ق", isTarget: false },
      ],
    },
    {
      id: "faaza",
      arabic: "فَازَ",
      transliteration: "Faa-za",
      meaning: "Succeeded",
      segments: [
        { text: "فَ", baseLetter: "ف", isTarget: false },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "زَ", baseLetter: "ز", isTarget: true },
      ],
    },
  ],
  thaa_heavy: [
    {
      id: "zalama",
      arabic: "ظَلَمَ",
      transliteration: "Zha-la-ma",
      meaning: "Wronged",
      segments: [
        { text: "ظَ", baseLetter: "ظ", isTarget: true },
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "مَ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "azeem",
      arabic: "عَظِيمٌ",
      transliteration: "'A-zhee-mun",
      meaning: "Magnificent",
      segments: [
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "ظِ", baseLetter: "ظ", isTarget: true },
        { text: "ي", baseLetter: "ي", isTarget: false },
        { text: "مٌ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "hafizha",
      arabic: "حَفِظَ",
      transliteration: "Ha-fi-zha",
      meaning: "Guarded",
      segments: [
        { text: "حَ", baseLetter: "ح", isTarget: false },
        { text: "فِ", baseLetter: "ف", isTarget: false },
        { text: "ظَ", baseLetter: "ظ", isTarget: true },
      ],
    },
  ],
  dhaal_zaa: [
    {
      id: "dhakara",
      arabic: "ذَكَرَ",
      transliteration: "Dha-ka-ra",
      meaning: "Remembered",
      segments: [
        { text: "ذَ", baseLetter: "ذ", isTarget: true },
        { text: "كَ", baseLetter: "ك", isTarget: false },
        { text: "رَ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "adhina",
      arabic: "أَذِنَ",
      transliteration: "A-dhi-na",
      meaning: "Permitted",
      segments: [
        { text: "أَ", baseLetter: "ء", isTarget: false },
        { text: "ذِ", baseLetter: "ذ", isTarget: true },
        { text: "نَ", baseLetter: "ن", isTarget: false },
      ],
    },
    {
      id: "adhaab",
      arabic: "عَذَابٌ",
      transliteration: "'A-dhaa-bun",
      meaning: "Punishment",
      segments: [
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "ذَ", baseLetter: "ذ", isTarget: true },
        { text: "ا", baseLetter: "ء", isTarget: false },
        { text: "بٌ", baseLetter: "ب", isTarget: false },
      ],
    },
  ],
  thaa_light: [
    {
      id: "thumma",
      arabic: "ثُمَّ",
      transliteration: "Thum-ma",
      meaning: "Then",
      segments: [
        { text: "ثُ", baseLetter: "ث", isTarget: true },
        { text: "مَّ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "katheer",
      arabic: "كَثِيرًا",
      transliteration: "Ka-thee-ran",
      meaning: "Abundant",
      segments: [
        { text: "كَ", baseLetter: "ك", isTarget: false },
        { text: "ثِ", baseLetter: "ث", isTarget: true },
        { text: "ي", baseLetter: "ي", isTarget: false },
        { text: "رً", baseLetter: "ر", isTarget: false },
        { text: "ا", baseLetter: "ء", isTarget: false },
      ],
    },
    {
      id: "baatha",
      arabic: "بَعَثَ",
      transliteration: "Ba-'a-tha",
      meaning: "Raised up",
      segments: [
        { text: "بَ", baseLetter: "ب", isTarget: false },
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "ثَ", baseLetter: "ث", isTarget: true },
      ],
    },
  ],
  faa: [
    {
      id: "fathun",
      arabic: "فَتْحٌ",
      transliteration: "Fat-hun",
      meaning: "Victory / Opening",
      segments: [
        { text: "فَ", baseLetter: "ف", isTarget: true },
        { text: "تْ", baseLetter: "ت", isTarget: false },
        { text: "حٌ", baseLetter: "ح", isTarget: false },
      ],
    },
    {
      id: "ghafoor_f",
      arabic: "غَفُورٌ",
      transliteration: "Gha-foo-run",
      meaning: "All-Forgiving",
      segments: [
        { text: "غَ", baseLetter: "غ", isTarget: false },
        { text: "فُ", baseLetter: "ف", isTarget: true },
        { text: "و", baseLetter: "و", isTarget: false },
        { text: "رٌ", baseLetter: "ر", isTarget: false },
      ],
    },
    {
      id: "afaa",
      arabic: "عَفَا",
      transliteration: "'A-faa",
      meaning: "Pardoned",
      segments: [
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "فَ", baseLetter: "ف", isTarget: true },
        { text: "ا", baseLetter: "ء", isTarget: false },
      ],
    },
  ],
  baa: [
    {
      id: "bismi",
      arabic: "بِسْمِ",
      transliteration: "Bis-mi",
      meaning: "In the name of (Al-Fatihah)",
      segments: [
        { text: "بِ", baseLetter: "ب", isTarget: true },
        { text: "سْ", baseLetter: "س", isTarget: false },
        { text: "مِ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "rabbi",
      arabic: "رَبِّ",
      transliteration: "Rab-bi",
      meaning: "Lord (Al-Fatihah)",
      segments: [
        { text: "رَ", baseLetter: "ر", isTarget: false },
        { text: "بِّ", baseLetter: "ب", isTarget: true },
      ],
    },
    {
      id: "qalbun",
      arabic: "قَلْبٌ",
      transliteration: "Qal-bun",
      meaning: "Heart",
      segments: [
        { text: "قَ", baseLetter: "ق", isTarget: false },
        { text: "لْ", baseLetter: "ل", isTarget: false },
        { text: "بٌ", baseLetter: "ب", isTarget: true },
      ],
    },
  ],
  meem: [
    {
      id: "maliki",
      arabic: "مَلِكِ",
      transliteration: "Ma-li-ki",
      meaning: "Sovereign (An-Naas)",
      segments: [
        { text: "مَ", baseLetter: "م", isTarget: true },
        { text: "لِ", baseLetter: "ل", isTarget: false },
        { text: "كِ", baseLetter: "ك", isTarget: false },
      ],
    },
    {
      id: "lahum_m",
      arabic: "لَهُمْ",
      transliteration: "La-hum",
      meaning: "For them",
      segments: [
        { text: "لَ", baseLetter: "ل", isTarget: false },
        { text: "هُ", baseLetter: "ه", isTarget: false },
        { text: "مْ", baseLetter: "م", isTarget: true },
      ],
    },
    {
      id: "samia",
      arabic: "سَمِعَ",
      transliteration: "Sa-mi-'a",
      meaning: "He heard",
      segments: [
        { text: "سَ", baseLetter: "س", isTarget: false },
        { text: "مِ", baseLetter: "م", isTarget: true },
        { text: "عَ", baseLetter: "ع", isTarget: false },
      ],
    },
  ],
  waw: [
    {
      id: "waada",
      arabic: "وَعَدَ",
      transliteration: "Wa-'a-da",
      meaning: "Promised",
      segments: [
        { text: "وَ", baseLetter: "و", isTarget: true },
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "دَ", baseLetter: "د", isTarget: false },
      ],
    },
    {
      id: "yawmi_w",
      arabic: "يَوْمِ",
      transliteration: "Yaw-mi",
      meaning: "Day (Al-Fatihah)",
      segments: [
        { text: "يَ", baseLetter: "ي", isTarget: false },
        { text: "وْ", baseLetter: "و", isTarget: true },
        { text: "مِ", baseLetter: "م", isTarget: false },
      ],
    },
    {
      id: "afwan",
      arabic: "عَفْوًا",
      transliteration: "'Af-wan",
      meaning: "Pardoning",
      segments: [
        { text: "عَ", baseLetter: "ع", isTarget: false },
        { text: "فْ", baseLetter: "ف", isTarget: false },
        { text: "وً", baseLetter: "و", isTarget: true },
        { text: "ا", baseLetter: "ء", isTarget: false },
      ],
    },
  ],
};

// ============================================================================
// 5. CONFUSABLE PAIRS & HAND-CRAFTED STARTER LETTERS
// ============================================================================

const CONFUSABLE_MAP: Record<string, { letter: string; name: string; hint: string }> = {
  hamzah: {
    letter: "ع",
    name: "Ayn (ع)",
    hint: "Hamzah (ء) stops cleanly at the bottom throat, while Ayn (ع) squeezes the middle throat.",
  },
  haa_light: {
    letter: "ح",
    name: "Haa (ح)",
    hint: "هـ comes softly from the deep bottom throat like a warm sigh; ح comes tighter from mid-throat.",
  },
  ayn: {
    letter: "ح",
    name: "Haa (ح)",
    hint: "Ayn (ع) vibrates with clear voice in the middle throat; Haa (ح) is pure whisper air without buzz.",
  },
  haa_pharyngeal: {
    letter: "ه",
    name: "Haa (هـ)",
    hint: "ح is crisp and squeezed in the middle throat, while هـ is warm and deep from the bottom throat.",
  },
  ghayn: {
    letter: "خ",
    name: "Khaa (خ)",
    hint: "Ghayn (غ) vibrates your voice smoothly at the top throat; Khaa (خ) scrapes only breath air.",
  },
  khaa: {
    letter: "غ",
    name: "Ghayn (غ)",
    hint: "Khaa (خ) is unvoiced raspy breath, whereas Ghayn (غ) uses your vocal cords.",
  },
  qaaf: {
    letter: "ك",
    name: "Kaaf (ك)",
    hint: "Qaaf (ق) is deep, heavy, and bounces; Kaaf (ك) is lighter, closer to the mouth, with soft breath.",
  },
  kaaf: {
    letter: "ق",
    name: "Qaaf (ق)",
    hint: "Kaaf (ك) is light with a puff of air; Qaaf (ق) is deep, heavy, and echoes.",
  },
  jeem: {
    letter: "ش",
    name: "Sheen (ش)",
    hint: "Jeem (ج) seals the middle tongue firmly with a bounce; Sheen (ش) leaves an airy gap.",
  },
  sheen: {
    letter: "س",
    name: "Seen (س)",
    hint: "Sheen (ش) spreads soft air from the middle tongue; Seen (س) whistles at the tip.",
  },
  yaa_cons: {
    letter: "ج",
    name: "Jeem (ج)",
    hint: "Yaa (ي) glides smoothly through a narrow arch, while Jeem (ج) seals completely.",
  },
  dhaad: {
    letter: "د",
    name: "Daal (د)",
    hint: "Dhaad (ض) is heavy and presses along the tongue sides against the molars, never bouncing like د.",
  },
  laam: {
    letter: "ن",
    name: "Noon (ن)",
    hint: "Laam (ل) glides off the front edge of the tongue without humming through the nose like ن.",
  },
  noon: {
    letter: "م",
    name: "Meem (م)",
    hint: "Noon (ن) touches the upper gums with the tongue tip; Meem (م) closes both lips gently.",
  },
  raa: {
    letter: "ل",
    name: "Laam (ل)",
    hint: "Raa (ر) uses the back of the tongue tip with a gentle tap; Laam (ل) uses the front side edge.",
  },
  taa_heavy: {
    letter: "ت",
    name: "Taa (ت)",
    hint: "Taa (ط) is heavy and bounces firmly; light Taa (ت) is flat with a soft breath puff.",
  },
  daal: {
    letter: "ض",
    name: "Dhaad (ض)",
    hint: "Daal (د) is light and bounces from the tongue tip; Dhaad (ض) is heavy along the molars.",
  },
  taa_light: {
    letter: "ط",
    name: "Taa (ط)",
    hint: "Light Taa (ت) ends with a gentle breath puff; heavy Taa (ط) stays full-mouthed and bounces.",
  },
  saad: {
    letter: "س",
    name: "Seen (س)",
    hint: "Saad (ص) lifts the back of your tongue for a heavy whistle; Seen (س) stays light and thin.",
  },
  seen: {
    letter: "ص",
    name: "Saad (ص)",
    hint: "Seen (س) has a thin, light whistle; Saad (ص) sounds deep and heavy.",
  },
  zaay: {
    letter: "ذ",
    name: "Dhaal (ذ)",
    hint: "Zay (ز) buzzes between the teeth with a sharp whistle; Dhaal (ذ) touches the upper teeth edges softly.",
  },
  thaa_heavy: {
    letter: "ذ",
    name: "Dhaal (ذ)",
    hint: "Zhaa (ظ) sounds heavy with the back tongue raised; Dhaal (ذ) is light and thin.",
  },
  dhaal_zaa: {
    letter: "ز",
    name: "Zay (ز)",
    hint: "Dhaal (ذ) rests gently at the upper teeth edge; Zay (ز) whistles sharply between the teeth.",
  },
  thaa_light: {
    letter: "س",
    name: "Seen (س)",
    hint: "Thaa (ث) is soft at the tip of the upper teeth without any sharp whistling hiss.",
  },
  faa: {
    letter: "ث",
    name: "Thaa (ث)",
    hint: "Faa (ف) touches your lower lip to upper teeth; Thaa (ث) uses the tongue tip.",
  },
  baa: {
    letter: "م",
    name: "Meem (م)",
    hint: "Baa (ب) presses both lips firmly and pops with a crisp bounce; Meem (م) hums through the nose.",
  },
  meem: {
    letter: "ب",
    name: "Baa (ب)",
    hint: "Meem (م) closes the lips gently with a nasal hum; Baa (ب) pops firmly without nasal sound.",
  },
  waw: {
    letter: "ب",
    name: "Baa (ب)",
    hint: "Waw (و) rounds the lips leaving a small opening; Baa (ب) shuts the lips firmly.",
  },
};

function getNameParts(preset: LetterPreset): { nameEn: string; nameAr: string } {
  const rawName = preset.tag.replace(/\s*\(.*\)/, "").trim();
  const arMatch = preset.ar.title.match(/حرف\s+([^\s(]+)/);
  return {
    nameEn: rawName || preset.id,
    nameAr: arMatch ? arMatch[1] : preset.letter,
  };
}

function getZoneDisplayLabel(zone: MakhrajZone): string {
  switch (zone) {
    case "al-halq":
      return "Throat Letters";
    case "al-lisan":
      return "Tongue Letters";
    case "ash-shafatan":
      return "Lip Letters";
    case "al-jawf":
      return "Empty Space";
    case "al-khayshum":
      return "Nasal Cavity";
  }
}

function getAdjacentIds(id: string): { nextLetterId: string; prevLetterId: string } {
  const idx = LETTER_PRESETS.findIndex((p) => p.id === id);
  const safeIdx = idx >= 0 ? idx : 0;
  const nextIdx = (safeIdx + 1) % LETTER_PRESETS.length;
  const prevIdx = (safeIdx - 1 + LETTER_PRESETS.length) % LETTER_PRESETS.length;
  return {
    nextLetterId: LETTER_PRESETS[nextIdx].id,
    prevLetterId: LETTER_PRESETS[prevIdx].id,
  };
}

// ============================================================================
// 6. HAND-CRAFTED STARTER LETTERS (ب، ق، ع، ص، ل، م)
// ============================================================================

function buildStarterOverrides(): Record<string, LetterMasteryData> {
  const byId = new Map(LETTER_PRESETS.map((p) => [p.id, p]));
  const makePreset = (id: string) => byId.get(id)!;

  const baaPreset = makePreset("baa");
  const qaafPreset = makePreset("qaaf");
  const aynPreset = makePreset("ayn");
  const saadPreset = makePreset("saad");
  const laamPreset = makePreset("laam");
  const meemPreset = makePreset("meem");

  return {
    baa: {
      id: "baa",
      letter: "ب",
      nameEn: "Baa",
      nameAr: "الباء",
      tag: baaPreset.tag,
      preset: baaPreset,
      zone: "ash-shafatan",
      makhrajShort: "Both lips press firmly together",
      makhrajArabicTerm: "الشفتان — بين الشفتين بانطباق قوي",
      kidClue: "Press both lips shut, then let a crisp little bounce pop out!",
      allSifahIds: getAccurateSifaatForPreset(baaPreset).map((s) => s.id),
      ...getAdjacentIds("baa"),
      stage1: {
        makhrajSort: {
          prompt: "Tap each letter to hear it, then sort it into Lip Letters or Throat Letters.",
          bucketA: {
            id: "A",
            label: "Lip Letters",
            sublabel: "Ash-Shafatan (الشفتان)",
            zone: "ash-shafatan",
            colorClass: `${ZONE_THEMES["ash-shafatan"].bgSoft} ${ZONE_THEMES["ash-shafatan"].border} ${ZONE_THEMES["ash-shafatan"].textStrong}`,
          },
          bucketB: {
            id: "B",
            label: "Throat Letters",
            sublabel: "Al-Halq (الحلق)",
            zone: "al-halq",
            colorClass: `${ZONE_THEMES["al-halq"].bgSoft} ${ZONE_THEMES["al-halq"].border} ${ZONE_THEMES["al-halq"].textStrong}`,
          },
          items: [
            { presetId: "baa", letter: "ب", label: "Baa", bucket: "A", hint: "Say أَبْ — feel both lips press together!" },
            { presetId: "meem", letter: "م", label: "Meem", bucket: "A", hint: "Say أَمْ — your lips touch gently!" },
            { presetId: "ayn", letter: "ع", label: "Ayn", bucket: "B", hint: "Say أَعْ — you feel that deep in the throat!" },
            { presetId: "haa_pharyngeal", letter: "ح", label: "Haa", bucket: "B", hint: "Say أَحْ — smooth air rises from the middle throat!" },
            { presetId: "faa", letter: "ف", label: "Faa", bucket: "A", hint: "Say أَفْ — your lower lip meets your upper teeth!" },
          ],
        },
        sifatSort: {
          prompt: "Now listen for the BOUNCE! Which letters bounce (Qalqalah) and which stay smooth?",
          bucketA: {
            id: "A",
            label: "Bouncing (Qalqalah)",
            sublabel: "Crisp little echo when stopped",
            colorClass: "bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300",
          },
          bucketB: {
            id: "B",
            label: "No Bounce",
            sublabel: "Smooth or quiet ending",
            colorClass: "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200",
          },
          items: [
            { presetId: "baa", letter: "ب", label: "Baa", bucket: "A", hint: "Listen to أَبْ — hear the crisp bounce at the end!" },
            { presetId: "qaaf", letter: "ق", label: "Qaaf", bucket: "A", hint: "Qaaf (ق) is part of قُطْبُ جَدٍّ — it bounces strongly!" },
            { presetId: "daal", letter: "د", label: "Daal", bucket: "A", hint: "Daal (د) also belongs to قُطْبُ جَدٍّ — feel the tip bounce!" },
            { presetId: "meem", letter: "م", label: "Meem", bucket: "B", hint: "Meem (م) hums smoothly without bouncing." },
            { presetId: "seen", letter: "س", label: "Seen", bucket: "B", hint: "Seen (س) flows like a whistle — no bounce!" },
          ],
        },
        celebrationLine: "Great job! Now let's see where ب comes from inside the mouth.",
      },
      stage2: {
        makhrajMatch: {
          prompt: "Where does ب (Baa) come from?",
          options: [
            {
              id: "lips_firm",
              title: "Between Both Lips",
              subtitle: "Both lips press firmly together",
              zone: "ash-shafatan",
              isCorrect: true,
              hint: "Right! Press both lips firmly together for ب.",
            },
            {
              id: "throat_mid",
              title: "Middle of the Throat",
              subtitle: "Squeezing the throat wall",
              zone: "al-halq",
              isCorrect: false,
              hint: "Say أَبْ gently — notice your lips move, not your throat!",
            },
            {
              id: "tongue_tip",
              title: "Tip of the Tongue",
              subtitle: "Touching upper front gums",
              zone: "al-lisan",
              isCorrect: false,
              hint: "Keep your tongue relaxed! Watch the front of the mouth.",
            },
          ],
        },
        sifatMatch: {
          prompt: "Tap the clues that match the sound and feel of ب (Baa)!",
          targetSifahIds: ["qalqalah", "shiddah", "istifal"],
          chipIds: ["qalqalah", "shiddah", "istifal", "hams", "istila", "safeer"],
        },
      },
      stage3: {
        earTraining: {
          prompt: "Listen to Sound A and Sound B. Which sound is the real ب (Baa)?",
          confusableLetter: "م",
          confusableName: "Meem (م)",
          hint: "ب presses the lips firmly and bounces with zero nasal hum!",
        },
        wordHunt: {
          prompt: "Tap the letter ب inside each Quranic word!",
          words: QURANIC_WORD_BANK.baa,
        },
      },
      stage4: {
        quickRecall: {
          makhrajQuestion: "What is the Makhraj of ب (Baa)?",
          makhrajOptions: [
            {
              id: "lips",
              label: "Ash-Shafatan (Between Both Lips)",
              sublabel: "Firm lip closure",
              zone: "ash-shafatan",
              isCorrect: true,
              hint: "Remember: ب presses both lips firmly together!",
            },
            {
              id: "lisan",
              label: "Al-Lisan (Tip of the Tongue)",
              sublabel: "Upper front gums",
              zone: "al-lisan",
              isCorrect: false,
              hint: "Does the tongue tip touch the gums for ب, or do both lips close?",
            },
            {
              id: "halq",
              label: "Al-Halq (Middle of the Throat)",
              sublabel: "Throat squeeze",
              zone: "al-halq",
              isCorrect: false,
              hint: "Try saying ب silently — feel your lips, not your throat!",
            },
            {
              id: "jawf",
              label: "Al-Jawf (Empty Mouth Space)",
              sublabel: "Long vowel space",
              zone: "al-jawf",
              isCorrect: false,
              hint: "Al-Jawf is for long Madd vowels — ب stops firmly at the lips.",
            },
          ],
          sifatQuestion: "Which Sifat belong to ب (Baa)? (Pick all that match)",
          targetSifahIds: ["qalqalah", "shiddah", "istifal"],
          sifahChoiceIds: ["qalqalah", "shiddah", "istifal", "hams", "safeer"],
        },
        voiceSelfCheck: {
          practicePrompt: "بَ — بِ — بُ — أَبْ",
          tip: "Press both lips firmly, hold for a split second, then release with a crisp bounce!",
        },
      },
    },

    qaaf: {
      id: "qaaf",
      letter: "ق",
      nameEn: "Qaaf",
      nameAr: "القاف",
      tag: qaafPreset.tag,
      preset: qaafPreset,
      zone: "al-lisan",
      makhrajShort: "Deep root of the tongue meets the soft palate",
      makhrajArabicTerm: "أقصى اللسان — أصل اللسان مع الحنك اللحمي",
      kidClue: "Raise the very back of your tongue to the soft roof and bounce heavily!",
      allSifahIds: getAccurateSifaatForPreset(qaafPreset).map((s) => s.id),
      ...getAdjacentIds("qaaf"),
      stage1: {
        makhrajSort: {
          prompt: "Listen to each letter and sort them into Tongue Letters or Lip Letters.",
          bucketA: {
            id: "A",
            label: "Tongue Letters",
            sublabel: "Al-Lisan (اللسان)",
            zone: "al-lisan",
            colorClass: `${ZONE_THEMES["al-lisan"].bgSoft} ${ZONE_THEMES["al-lisan"].border} ${ZONE_THEMES["al-lisan"].textStrong}`,
          },
          bucketB: {
            id: "B",
            label: "Lip Letters",
            sublabel: "Ash-Shafatan (الشفتان)",
            zone: "ash-shafatan",
            colorClass: `${ZONE_THEMES["ash-shafatan"].bgSoft} ${ZONE_THEMES["ash-shafatan"].border} ${ZONE_THEMES["ash-shafatan"].textStrong}`,
          },
          items: [
            { presetId: "qaaf", letter: "ق", label: "Qaaf", bucket: "A", hint: "Say أَقْ — the deep back of your tongue lifts up!" },
            { presetId: "kaaf", letter: "ك", label: "Kaaf", bucket: "A", hint: "Say أَكْ — your tongue meets the roof of your mouth!" },
            { presetId: "baa", letter: "ب", label: "Baa", bucket: "B", hint: "Say أَبْ — both lips snap shut!" },
            { presetId: "waw", letter: "و", label: "Waw", bucket: "B", hint: "Say أَوْ — your lips round into a circle!" },
            { presetId: "laam", letter: "ل", label: "Laam", bucket: "A", hint: "Say أَلْ — your tongue tip lifts up!" },
          ],
        },
        sifatSort: {
          prompt: "Listen to the weight! Sort into Heavy Sound (Full Mouth) vs Light Sound.",
          bucketA: {
            id: "A",
            label: "Heavy Sound (Tafkheem)",
            sublabel: "Deep, round & full-mouthed",
            colorClass: "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300",
          },
          bucketB: {
            id: "B",
            label: "Light Sound (Tarqeeq)",
            sublabel: "Flat, bright & thin",
            colorClass: "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300",
          },
          items: [
            { presetId: "qaaf", letter: "ق", label: "Qaaf", bucket: "A", hint: "Qaaf (ق) lifts the back of the tongue — deep & heavy!" },
            { presetId: "saad", letter: "ص", label: "Saad", bucket: "A", hint: "Saad (ص) fills the mouth with a heavy sound!" },
            { presetId: "taa_heavy", letter: "ط", label: "Taa", bucket: "A", hint: "Taa (ط) is one of the heaviest letters!" },
            { presetId: "kaaf", letter: "ك", label: "Kaaf", bucket: "B", hint: "Compare أَكْ with أَقْ — Kaaf is light!" },
            { presetId: "laam", letter: "ل", label: "Laam", bucket: "B", hint: "Laam (ل) keeps the tongue back flat and light!" },
          ],
        },
        celebrationLine: "Awesome! Now let's zoom into the back of the tongue for ق.",
      },
      stage2: {
        makhrajMatch: {
          prompt: "Where does ق (Qaaf) come from?",
          options: [
            {
              id: "root",
              title: "Deep Root of Tongue & Soft Palate",
              subtitle: "Very back of the tongue touching the soft roof",
              zone: "al-lisan",
              isCorrect: true,
              hint: "Spot on! ق comes from the deepest part of the tongue.",
            },
            {
              id: "lips",
              title: "Between Both Lips",
              subtitle: "Lips pressing together",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "Your lips stay open for ق — look further back inside the mouth!",
            },
            {
              id: "bottom_throat",
              title: "Bottom of Throat",
              subtitle: "Vocal cords deep in the neck",
              zone: "al-halq",
              isCorrect: false,
              hint: "Close, but ق uses the back of the tongue against the palate roof!",
            },
          ],
        },
        sifatMatch: {
          prompt: "Tap the sensory clues that belong to ق (Qaaf)!",
          targetSifahIds: ["istila", "qalqalah", "shiddah"],
          chipIds: ["istila", "qalqalah", "shiddah", "hams", "safeer", "istifal"],
        },
      },
      stage3: {
        earTraining: {
          prompt: "Listen closely! Which sound is the real ق (Qaaf)?",
          confusableLetter: "ك",
          confusableName: "Kaaf (ك)",
          hint: "ق sounds deep, heavy, and bounces; ك sounds light with a tiny puff of air.",
        },
        wordHunt: {
          prompt: "Tap the letter ق inside each Quranic word!",
          words: QURANIC_WORD_BANK.qaaf,
        },
      },
      stage4: {
        quickRecall: {
          makhrajQuestion: "What is the Makhraj of ق (Qaaf)?",
          makhrajOptions: [
            {
              id: "root",
              label: "Al-Lisan (Deep Tongue Root & Soft Palate)",
              sublabel: "أقصى اللسان",
              zone: "al-lisan",
              isCorrect: true,
              hint: "Right! The deep back of the tongue meets the soft palate.",
            },
            {
              id: "halq",
              label: "Al-Halq (Middle of the Throat)",
              sublabel: "وسط الحلق",
              zone: "al-halq",
              isCorrect: false,
              hint: "The throat is below the tongue — ق uses the tongue root itself!",
            },
            {
              id: "lips",
              label: "Ash-Shafatan (Both Lips)",
              sublabel: "الشفتان",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "Try saying ق — your lips don't touch at all.",
            },
            {
              id: "khayshum",
              label: "Al-Khayshum (Nasal Passage)",
              sublabel: "الخيشوم",
              zone: "al-khayshum",
              isCorrect: false,
              hint: "ق has no nasal hum — it comes from the back of the tongue.",
            },
          ],
          sifatQuestion: "Which Sifat belong to ق (Qaaf)? (Pick all that match)",
          targetSifahIds: ["istila", "qalqalah", "shiddah"],
          sifahChoiceIds: ["istila", "qalqalah", "shiddah", "hams", "istifal"],
        },
        voiceSelfCheck: {
          practicePrompt: "قَ — قِ — قُ — أَقْ",
          tip: "Keep your mouth open, lift the back of your tongue high, and bounce cleanly without adding breath!",
        },
      },
    },

    ayn: {
      id: "ayn",
      letter: "ع",
      nameEn: "Ayn",
      nameAr: "العين",
      tag: aynPreset.tag,
      preset: aynPreset,
      zone: "al-halq",
      makhrajShort: "Middle of the throat (epiglottis squeeze)",
      makhrajArabicTerm: "وسط الحلق — لسان المزمار",
      kidClue: "Place two fingers on the middle of your neck and feel the warm squeeze!",
      allSifahIds: getAccurateSifaatForPreset(aynPreset).map((s) => s.id),
      ...getAdjacentIds("ayn"),
      stage1: {
        makhrajSort: {
          prompt: "Listen to each letter and sort it into Throat Letters or Tongue Letters.",
          bucketA: {
            id: "A",
            label: "Throat Letters",
            sublabel: "Al-Halq (الحلق)",
            zone: "al-halq",
            colorClass: `${ZONE_THEMES["al-halq"].bgSoft} ${ZONE_THEMES["al-halq"].border} ${ZONE_THEMES["al-halq"].textStrong}`,
          },
          bucketB: {
            id: "B",
            label: "Tongue Letters",
            sublabel: "Al-Lisan (اللسان)",
            zone: "al-lisan",
            colorClass: `${ZONE_THEMES["al-lisan"].bgSoft} ${ZONE_THEMES["al-lisan"].border} ${ZONE_THEMES["al-lisan"].textStrong}`,
          },
          items: [
            { presetId: "ayn", letter: "ع", label: "Ayn", bucket: "A", hint: "Say أَعْ — you feel that squeeze in the middle of your neck!" },
            { presetId: "haa_pharyngeal", letter: "ح", label: "Haa", bucket: "A", hint: "Say أَحْ — smooth air comes from the middle throat!" },
            { presetId: "hamzah", letter: "ء", label: "Hamzah", bucket: "A", hint: "Say أَءْ — deep stop at the bottom of your throat!" },
            { presetId: "laam", letter: "ل", label: "Laam", bucket: "B", hint: "Say أَلْ — your tongue tip touches the upper gums!" },
            { presetId: "saad", letter: "ص", label: "Saad", bucket: "B", hint: "Say أَصْ — your tongue makes a whistle near the teeth!" },
          ],
        },
        sifatSort: {
          prompt: "Feel the throat! Which letters buzz with Clear Voice (Jahr) vs Breath Whisper (Hams)?",
          bucketA: {
            id: "A",
            label: "Clear Voice (Jahr)",
            sublabel: "Vocal cords vibrate, no extra breath",
            colorClass: "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300",
          },
          bucketB: {
            id: "B",
            label: "Breathy Whisper (Hams)",
            sublabel: "Soft air flows out freely",
            colorClass: "bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300",
          },
          items: [
            { presetId: "ayn", letter: "ع", label: "Ayn", bucket: "A", hint: "Touch your neck on أَعْ — feel the strong vocal buzz!" },
            { presetId: "ghayn", letter: "غ", label: "Ghayn", bucket: "A", hint: "Ghayn (غ) vibrates clearly with voice!" },
            { presetId: "haa_pharyngeal", letter: "ح", label: "Haa", bucket: "B", hint: "Compare أَحْ with أَعْ — ح is pure whisper air!" },
            { presetId: "haa_light", letter: "ه", label: "Haa", bucket: "B", hint: "هـ lets warm breath glide right out!" },
            { presetId: "khaa", letter: "خ", label: "Khaa", bucket: "B", hint: "Khaa (خ) scrapes unvoiced breath air!" },
          ],
        },
        celebrationLine: "Great listening! Now let's look inside the throat to see ع.",
      },
      stage2: {
        makhrajMatch: {
          prompt: "Where does ع (Ayn) come from?",
          options: [
            {
              id: "mid_throat",
              title: "Middle of the Throat",
              subtitle: "Epiglottis gently presses back against throat wall",
              zone: "al-halq",
              isCorrect: true,
              hint: "Yes! Right in the middle of Al-Halq!",
            },
            {
              id: "lips",
              title: "Between Both Lips",
              subtitle: "Lips pressing shut",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "Your lips don't touch for ع — feel inside your neck!",
            },
            {
              id: "tongue_tip",
              title: "Tip of Tongue & Front Teeth",
              subtitle: "Front of the mouth",
              zone: "al-lisan",
              isCorrect: false,
              hint: "Keep your tongue tip resting low — ع comes from deeper down!",
            },
          ],
        },
        sifatMatch: {
          prompt: "Tap the sensory clues that belong to ع (Ayn)!",
          targetSifahIds: ["tawassut", "jahr", "istifal"],
          chipIds: ["tawassut", "jahr", "istifal", "hams", "qalqalah", "istila"],
        },
      },
      stage3: {
        earTraining: {
          prompt: "Listen closely! Which sound is the real ع (Ayn)?",
          confusableLetter: "ح",
          confusableName: "Haa (ح)",
          hint: "ع has a rich, warm voice vibration; ح is pure voiceless whisper air from the same spot!",
        },
        wordHunt: {
          prompt: "Tap the letter ع inside each Quranic word!",
          words: QURANIC_WORD_BANK.ayn,
        },
      },
      stage4: {
        quickRecall: {
          makhrajQuestion: "What is the Makhraj of ع (Ayn)?",
          makhrajOptions: [
            {
              id: "halq_mid",
              label: "Al-Halq (Middle of the Throat)",
              sublabel: "وسط الحلق",
              zone: "al-halq",
              isCorrect: true,
              hint: "Correct! Middle of the throat.",
            },
            {
              id: "lisan_root",
              label: "Al-Lisan (Tongue Root)",
              sublabel: "أقصى اللسان",
              zone: "al-lisan",
              isCorrect: false,
              hint: "ع is deeper than the tongue — touch the middle of your neck!",
            },
            {
              id: "shafatan",
              label: "Ash-Shafatan (Lips)",
              sublabel: "الشفتان",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "The lips stay relaxed for ع.",
            },
            {
              id: "jawf",
              label: "Al-Jawf (Empty Space)",
              sublabel: "الجوف",
              zone: "al-jawf",
              isCorrect: false,
              hint: "Al-Jawf is open space for Madd letters, while ع squeezes the middle throat.",
            },
          ],
          sifatQuestion: "Which Sifat belong to ع (Ayn)? (Pick all that match)",
          targetSifahIds: ["tawassut", "jahr", "istifal"],
          sifahChoiceIds: ["tawassut", "jahr", "istifal", "hams", "qalqalah"],
        },
        voiceSelfCheck: {
          practicePrompt: "عَ — عِ — عُ — أَعْ",
          tip: "Squeeze smoothly in the middle of your throat without cutting the sound short or bouncing.",
        },
      },
    },

    saad: {
      id: "saad",
      letter: "ص",
      nameEn: "Saad",
      nameAr: "الصاد",
      tag: saadPreset.tag,
      preset: saadPreset,
      zone: "al-lisan",
      makhrajShort: "Tongue tip near lower front teeth with raised back tongue",
      makhrajArabicTerm: "طرف اللسان مع الثنايا (أسلية) + استعلاء",
      kidClue: "Let a sharp whistle glide between your front teeth while keeping your mouth full!",
      allSifahIds: getAccurateSifaatForPreset(saadPreset).map((s) => s.id),
      ...getAdjacentIds("saad"),
      stage1: {
        makhrajSort: {
          prompt: "Listen and sort into Tongue Letters vs Throat Letters.",
          bucketA: {
            id: "A",
            label: "Tongue Letters",
            sublabel: "Al-Lisan (اللسان)",
            zone: "al-lisan",
            colorClass: `${ZONE_THEMES["al-lisan"].bgSoft} ${ZONE_THEMES["al-lisan"].border} ${ZONE_THEMES["al-lisan"].textStrong}`,
          },
          bucketB: {
            id: "B",
            label: "Throat Letters",
            sublabel: "Al-Halq (الحلق)",
            zone: "al-halq",
            colorClass: `${ZONE_THEMES["al-halq"].bgSoft} ${ZONE_THEMES["al-halq"].border} ${ZONE_THEMES["al-halq"].textStrong}`,
          },
          items: [
            { presetId: "saad", letter: "ص", label: "Saad", bucket: "A", hint: "Say أَصْ — your tongue shapes a whistling channel near the teeth!" },
            { presetId: "seen", letter: "س", label: "Seen", bucket: "A", hint: "Say أَسْ — tongue tip behind the lower front teeth!" },
            { presetId: "zaay", letter: "ز", label: "Zay", bucket: "A", hint: "Say أَزْ — tongue tip whistles between the teeth!" },
            { presetId: "ayn", letter: "ع", label: "Ayn", bucket: "B", hint: "Say أَعْ — comes from the middle throat!" },
            { presetId: "khaa", letter: "خ", label: "Khaa", bucket: "B", hint: "Say أَخْ — comes from the top of the throat!" },
          ],
        },
        sifatSort: {
          prompt: "Notice the heaviness! Sort into Heavy Sound (Full Mouth) vs Light Sound (Thin).",
          bucketA: {
            id: "A",
            label: "Heavy Sound (Tafkheem)",
            sublabel: "Back of tongue raised high",
            colorClass: "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300",
          },
          bucketB: {
            id: "B",
            label: "Light Sound (Tarqeeq)",
            sublabel: "Tongue stays low & flat",
            colorClass: "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300",
          },
          items: [
            { presetId: "saad", letter: "ص", label: "Saad", bucket: "A", hint: "ص is heavy — notice the deep, full whistle!" },
            { presetId: "dhaad", letter: "ض", label: "Dhaad", bucket: "A", hint: "ض is one of the heavy letters (خُصَّ ضَغْطٍ قِظْ)!" },
            { presetId: "seen", letter: "س", label: "Seen", bucket: "B", hint: "Compare أَسْ with أَصْ — Seen is light and thin!" },
            { presetId: "zaay", letter: "ز", label: "Zay", bucket: "B", hint: "Zay (ز) keeps the back tongue flat — light!" },
            { presetId: "thaa_light", letter: "ث", label: "Thaa", bucket: "B", hint: "Thaa (ث) is light and soft!" },
          ],
        },
        celebrationLine: "Well done! Now let's see how the tongue arches for ص in 3D.",
      },
      stage2: {
        makhrajMatch: {
          prompt: "Where does ص (Saad) come from?",
          options: [
            {
              id: "asaliyyah",
              title: "Tongue Tip Between Front Teeth",
              subtitle: "Tip near lower front teeth + back tongue raised",
              zone: "al-lisan",
              isCorrect: true,
              hint: "Exactly right! Notice the whistling groove at the tip and raised back.",
            },
            {
              id: "lips",
              title: "Inside Lower Lip & Upper Teeth",
              subtitle: "Lip touching upper front teeth",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "Don't bite your lip for ص — keep the sound on your tongue!",
            },
            {
              id: "throat",
              title: "Top of the Throat",
              subtitle: "Back throat constriction",
              zone: "al-halq",
              isCorrect: false,
              hint: "The whistling hiss happens right behind the front teeth!",
            },
          ],
        },
        sifatMatch: {
          prompt: "Tap all sensory clues that belong to ص (Saad)!",
          targetSifahIds: ["safeer", "istila", "hams"],
          chipIds: ["safeer", "istila", "hams", "qalqalah", "istifal", "jahr"],
        },
      },
      stage3: {
        earTraining: {
          prompt: "Listen carefully! Which sound is the real ص (Saad)?",
          confusableLetter: "س",
          confusableName: "Seen (س)",
          hint: "ص has a deep, heavy whistle because the back of the tongue rises; س is thin and light.",
        },
        wordHunt: {
          prompt: "Tap the letter ص inside each Quranic word!",
          words: QURANIC_WORD_BANK.saad,
        },
      },
      stage4: {
        quickRecall: {
          makhrajQuestion: "What is the Makhraj of ص (Saad)?",
          makhrajOptions: [
            {
              id: "tip_teeth",
              label: "Al-Lisan (Tongue Tip Between Front Teeth)",
              sublabel: "رأس اللسان بين الثنايا",
              zone: "al-lisan",
              isCorrect: true,
              hint: "Yes! Tongue tip near the front teeth.",
            },
            {
              id: "throat_top",
              label: "Al-Halq (Top of Throat)",
              sublabel: "أدنى الحلق",
              zone: "al-halq",
              isCorrect: false,
              hint: "The whistle of ص comes from the front of the tongue, not the throat.",
            },
            {
              id: "lips",
              label: "Ash-Shafatan (Both Lips)",
              sublabel: "الشفتان",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "Keep your lips still and let your tongue whistle for ص.",
            },
            {
              id: "khayshum",
              label: "Al-Khayshum (Nasal Cavity)",
              sublabel: "الخيشوم",
              zone: "al-khayshum",
              isCorrect: false,
              hint: "ص is pure oral airflow — no nasal sound.",
            },
          ],
          sifatQuestion: "Which Sifat belong to ص (Saad)? (Pick all that match)",
          targetSifahIds: ["safeer", "istila", "hams"],
          sifahChoiceIds: ["safeer", "istila", "hams", "qalqalah", "istifal"],
        },
        voiceSelfCheck: {
          practicePrompt: "صَ — صِ — صُ — أَصْ",
          tip: "Lift the back of your tongue high without rounding your lips too much — keep the whistle rich!",
        },
      },
    },

    laam: {
      id: "laam",
      letter: "ل",
      nameEn: "Laam",
      nameAr: "اللام",
      tag: laamPreset.tag,
      preset: laamPreset,
      zone: "al-lisan",
      makhrajShort: "Front side edges of the tongue tip & upper front gums",
      makhrajArabicTerm: "أدنى حافتي اللسان إلى منتهى طرفه مع لثة الثنايا العليا",
      kidClue: "Curl the front edge of your tongue up to touch the smooth gum ridge behind your top teeth.",
      allSifahIds: getAccurateSifaatForPreset(laamPreset).map((s) => s.id),
      ...getAdjacentIds("laam"),
      stage1: {
        makhrajSort: {
          prompt: "Listen and sort into Tongue Letters vs Lip Letters.",
          bucketA: {
            id: "A",
            label: "Tongue Letters",
            sublabel: "Al-Lisan (اللسان)",
            zone: "al-lisan",
            colorClass: `${ZONE_THEMES["al-lisan"].bgSoft} ${ZONE_THEMES["al-lisan"].border} ${ZONE_THEMES["al-lisan"].textStrong}`,
          },
          bucketB: {
            id: "B",
            label: "Lip Letters",
            sublabel: "Ash-Shafatan (الشفتان)",
            zone: "ash-shafatan",
            colorClass: `${ZONE_THEMES["ash-shafatan"].bgSoft} ${ZONE_THEMES["ash-shafatan"].border} ${ZONE_THEMES["ash-shafatan"].textStrong}`,
          },
          items: [
            { presetId: "laam", letter: "ل", label: "Laam", bucket: "A", hint: "Say أَلْ — your tongue lifts right to the upper front gums!" },
            { presetId: "noon", letter: "ن", label: "Noon", bucket: "A", hint: "Say أَنْ — tongue tip taps the upper gums!" },
            { presetId: "raa", letter: "ر", label: "Raa", bucket: "A", hint: "Say أَرْ — back of tongue tip touches the gums!" },
            { presetId: "baa", letter: "ب", label: "Baa", bucket: "B", hint: "Say أَبْ — your lips press together!" },
            { presetId: "meem", letter: "م", label: "Meem", bucket: "B", hint: "Say أَمْ — your lips close gently!" },
          ],
        },
        sifatSort: {
          prompt: "Listen to how the sound ends! Balanced Flow (Tawassut) vs Firm Bounce (Qalqalah).",
          bucketA: {
            id: "A",
            label: "Balanced Flow (Tawassut)",
            sublabel: "Flows gently around the tongue (لِنْ عُمَرْ)",
            colorClass: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300",
          },
          bucketB: {
            id: "B",
            label: "Bouncing Stop (Qalqalah)",
            sublabel: "Stops then pops with a bounce (قُطْبُ جَدٍّ)",
            colorClass: "bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300",
          },
          items: [
            { presetId: "laam", letter: "ل", label: "Laam", bucket: "A", hint: "Hold أَلْ — the sound drifts gently around the tongue sides!" },
            { presetId: "noon", letter: "ن", label: "Noon", bucket: "A", hint: "Noon (ن) is in لِنْ عُمَرْ — smooth balanced flow!" },
            { presetId: "meem", letter: "م", label: "Meem", bucket: "A", hint: "Meem (م) flows evenly without bouncing!" },
            { presetId: "baa", letter: "ب", label: "Baa", bucket: "B", hint: "Baa (ب) shuts completely and bounces!" },
            { presetId: "daal", letter: "د", label: "Daal", bucket: "B", hint: "Daal (د) pops with Qalqalah — no drifting flow!" },
          ],
        },
        celebrationLine: "Lovely! Now let's see where ل touches the upper gums in 3D.",
      },
      stage2: {
        makhrajMatch: {
          prompt: "Where does ل (Laam) come from?",
          options: [
            {
              id: "gums",
              title: "Tongue Tip Edge & Upper Front Gums",
              subtitle: "Front side edges of tongue curl to the gum ridge",
              zone: "al-lisan",
              isCorrect: true,
              hint: "Yes! Notice how the front edge hugs the upper gums while air drifts around the sides.",
            },
            {
              id: "throat",
              title: "Bottom of the Throat",
              subtitle: "Deep vocal cords",
              zone: "al-halq",
              isCorrect: false,
              hint: "Say أَلْ — you can feel your tongue lifting up in the front!",
            },
            {
              id: "lips",
              title: "Between Both Lips",
              subtitle: "Lips closing together",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "Keep your lips open — the tongue does the work for ل!",
            },
          ],
        },
        sifatMatch: {
          prompt: "Tap the sensory clues that belong to ل (Laam)!",
          targetSifahIds: ["inhiraf", "tawassut", "istifal"],
          chipIds: ["inhiraf", "tawassut", "istifal", "qalqalah", "hams", "istila"],
        },
      },
      stage3: {
        earTraining: {
          prompt: "Listen carefully! Which sound is the real ل (Laam)?",
          confusableLetter: "ن",
          confusableName: "Noon (ن)",
          hint: "ل sounds clear in the mouth without nasal humming; ن vibrates in your nose!",
        },
        wordHunt: {
          prompt: "Tap the letter ل inside each Quranic word!",
          words: QURANIC_WORD_BANK.laam,
        },
      },
      stage4: {
        quickRecall: {
          makhrajQuestion: "What is the Makhraj of ل (Laam)?",
          makhrajOptions: [
            {
              id: "edge_gums",
              label: "Al-Lisan (Front Edge & Upper Gums)",
              sublabel: "حافة طرف اللسان واللثة",
              zone: "al-lisan",
              isCorrect: true,
              hint: "Great recall! Front edge of the tongue meets the upper gums.",
            },
            {
              id: "lips",
              label: "Ash-Shafatan (Both Lips)",
              sublabel: "الشفتان",
              zone: "ash-shafatan",
              isCorrect: false,
              hint: "You can say ل with your lips completely apart!",
            },
            {
              id: "halq",
              label: "Al-Halq (Middle of the Throat)",
              sublabel: "وسط الحلق",
              zone: "al-halq",
              isCorrect: false,
              hint: "ل comes from the front of the tongue, not the throat.",
            },
            {
              id: "khayshum",
              label: "Al-Khayshum (Nasal Passage)",
              sublabel: "الخيشوم",
              zone: "al-khayshum",
              isCorrect: false,
              hint: "Pinch your nose and say ل — it still sounds clear because it isn't nasal!",
            },
          ],
          sifatQuestion: "Which Sifat belong to ل (Laam)? (Pick all that match)",
          targetSifahIds: ["inhiraf", "tawassut", "istifal"],
          sifahChoiceIds: ["inhiraf", "tawassut", "istifal", "qalqalah", "hams"],
        },
        voiceSelfCheck: {
          practicePrompt: "لَ — لِ — لُ — أَلْ",
          tip: "Touch the upper gum gently with your tongue tip edge and let the sound glide smoothly without bouncing.",
        },
      },
    },

    meem: {
      id: "meem",
      letter: "م",
      nameEn: "Meem",
      nameAr: "الميم",
      tag: meemPreset.tag,
      preset: meemPreset,
      zone: "ash-shafatan",
      secondaryZone: "al-khayshum",
      makhrajShort: "Both lips close gently + warm nasal hum (Khayshum)",
      makhrajArabicTerm: "الشفتان — بين الشفتين مع الغنة من الخيشوم",
      kidClue: "Close both lips softly and feel a gentle hum tickle your nose!",
      allSifahIds: getAccurateSifaatForPreset(meemPreset).map((s) => s.id),
      ...getAdjacentIds("meem"),
      stage1: {
        makhrajSort: {
          prompt: "Listen and sort into Lip Letters vs Tongue Letters.",
          bucketA: {
            id: "A",
            label: "Lip Letters",
            sublabel: "Ash-Shafatan (الشفتان)",
            zone: "ash-shafatan",
            colorClass: `${ZONE_THEMES["ash-shafatan"].bgSoft} ${ZONE_THEMES["ash-shafatan"].border} ${ZONE_THEMES["ash-shafatan"].textStrong}`,
          },
          bucketB: {
            id: "B",
            label: "Tongue Letters",
            sublabel: "Al-Lisan (اللسان)",
            zone: "al-lisan",
            colorClass: `${ZONE_THEMES["al-lisan"].bgSoft} ${ZONE_THEMES["al-lisan"].border} ${ZONE_THEMES["al-lisan"].textStrong}`,
          },
          items: [
            { presetId: "meem", letter: "م", label: "Meem", bucket: "A", hint: "Say أَمْ — your lips close gently!" },
            { presetId: "baa", letter: "ب", label: "Baa", bucket: "A", hint: "Say أَبْ — your lips press firmly!" },
            { presetId: "waw", letter: "و", label: "Waw", bucket: "A", hint: "Say أَوْ — your lips round together!" },
            { presetId: "noon", letter: "ن", label: "Noon", bucket: "B", hint: "Say أَنْ — your tongue tip lifts to the gums!" },
            { presetId: "laam", letter: "ل", label: "Laam", bucket: "B", hint: "Say أَلْ — your tongue touches the upper gums!" },
          ],
        },
        sifatSort: {
          prompt: "Listen for the nasal hum! Nasal Hum (Ghunnah) vs No Nasal Hum.",
          bucketA: {
            id: "A",
            label: "Nasal Hum (Khayshum)",
            sublabel: "Warm hum through the nose (م ، ن)",
            colorClass: `${ZONE_THEMES["al-khayshum"].bgSoft} ${ZONE_THEMES["al-khayshum"].border} ${ZONE_THEMES["al-khayshum"].textStrong}`,
          },
          bucketB: {
            id: "B",
            label: "No Nasal Hum",
            sublabel: "Pure mouth or throat sound",
            colorClass: "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200",
          },
          items: [
            { presetId: "meem", letter: "م", label: "Meem", bucket: "A", hint: "Hold أَمْ — pinch your nose and hear it stop!" },
            { presetId: "noon", letter: "ن", label: "Noon", bucket: "A", hint: "Noon (ن) shares the nasal Ghunnah partner!" },
            { presetId: "baa", letter: "ب", label: "Baa", bucket: "B", hint: "Baa (ب) closes the lips too, but has zero nasal hum!" },
            { presetId: "laam", letter: "ل", label: "Laam", bucket: "B", hint: "Laam (ل) flows through the mouth with no nose hum." },
            { presetId: "faa", letter: "ف", label: "Faa", bucket: "B", hint: "Faa (ف) blows air past the lips — no nasal hum!" },
          ],
        },
        celebrationLine: "Nice! Now let's see where م meets at the lips in 3D.",
      },
      stage2: {
        makhrajMatch: {
          prompt: "Where does م (Meem) come from?",
          options: [
            {
              id: "lips_gentle",
              title: "Between Both Lips (+ Nasal Hum)",
              subtitle: "Gentle lip closure paired with Al-Khayshum",
              zone: "ash-shafatan",
              isCorrect: true,
              hint: "Yes! Gentle lip closure plus a soft hum from the nose.",
            },
            {
              id: "tongue_tip",
              title: "Tongue Tip & Upper Gums",
              subtitle: "Tip lifting inside the mouth",
              zone: "al-lisan",
              isCorrect: false,
              hint: "That's Noon (ن)! Watch the lips for Meem (م).",
            },
            {
              id: "throat",
              title: "Bottom of the Throat",
              subtitle: "Deep vocal cords",
              zone: "al-halq",
              isCorrect: false,
              hint: "Touch your lips — they close softly for م!",
            },
          ],
        },
        sifatMatch: {
          prompt: "Tap the sensory clues that match م (Meem)!",
          targetSifahIds: ["tawassut", "jahr", "istifal"],
          chipIds: ["tawassut", "jahr", "istifal", "qalqalah", "hams", "istila"],
        },
      },
      stage3: {
        earTraining: {
          prompt: "Listen carefully! Which sound is the real م (Meem)?",
          confusableLetter: "ب",
          confusableName: "Baa (ب)",
          hint: "م hums warmly through the nose with gentle lips; ب pops cleanly with no nasal hum.",
        },
        wordHunt: {
          prompt: "Tap the letter م inside each Quranic word!",
          words: QURANIC_WORD_BANK.meem,
        },
      },
      stage4: {
        quickRecall: {
          makhrajQuestion: "What is the primary Makhraj of م (Meem)?",
          makhrajOptions: [
            {
              id: "lips",
              label: "Ash-Shafatan (Between Both Lips)",
              sublabel: "With Ghunnah from Al-Khayshum",
              zone: "ash-shafatan",
              isCorrect: true,
              hint: "Spot on! Both lips gently close.",
            },
            {
              id: "lisan",
              label: "Al-Lisan (Tip of the Tongue)",
              sublabel: "Upper front gums",
              zone: "al-lisan",
              isCorrect: false,
              hint: "Noon (ن) uses the tongue tip; Meem (م) uses both lips!",
            },
            {
              id: "halq",
              label: "Al-Halq (Throat)",
              sublabel: "Middle of throat",
              zone: "al-halq",
              isCorrect: false,
              hint: "Try saying م with your mouth open — you can't without closing your lips!",
            },
            {
              id: "jawf",
              label: "Al-Jawf (Empty Space)",
              sublabel: "Long vowels",
              zone: "al-jawf",
              isCorrect: false,
              hint: "Al-Jawf is open space for Madd letters, not closed lips.",
            },
          ],
          sifatQuestion: "Which Sifat belong to م (Meem)? (Pick all that match)",
          targetSifahIds: ["tawassut", "jahr", "istifal"],
          sifahChoiceIds: ["tawassut", "jahr", "istifal", "qalqalah", "hams"],
        },
        voiceSelfCheck: {
          practicePrompt: "مَ — مِ — مُ — أَمْ",
          tip: "Touch your lips softly without squeezing tight, and let the warm Ghunnah hum through your nose.",
        },
      },
    },
  };
}

// ============================================================================
// 7. CLEAN FALLBACK GENERATOR FOR ALL REMAINING 22 ARABIC LETTERS
// ============================================================================

function pickDistinctContrastPresets(
  targetPreset: LetterPreset,
  sameZoneCount: number,
  otherZoneCount: number
): { sameZone: LetterPreset[]; otherZone: LetterPreset[] } {
  const targetZone = getZoneForPreset(targetPreset);
  const sameZonePool = LETTER_PRESETS.filter(
    (p) => p.id !== targetPreset.id && getZoneForPreset(p) === targetZone
  );
  const otherZonePool = LETTER_PRESETS.filter(
    (p) => p.id !== targetPreset.id && getZoneForPreset(p) !== targetZone
  );
  return {
    sameZone: sameZonePool.slice(0, sameZoneCount),
    otherZone: otherZonePool.slice(0, otherZoneCount),
  };
}

function buildGeneratedMasteryData(preset: LetterPreset): LetterMasteryData {
  const zone = getZoneForPreset(preset);
  const { nameEn, nameAr } = getNameParts(preset);
  const accurateSifaat = getAccurateSifaatForPreset(preset);
  const allSifahIds = accurateSifaat.map((s) => s.id);
  const confusable = CONFUSABLE_MAP[preset.id] || {
    letter: "ق",
    name: "Qaaf (ق)",
    hint: `Listen carefully to the unique articulation of ${nameEn} (${preset.letter}).`,
  };

  // Pick contrasting zone for Stage 1A
  const contrastZone: MakhrajZone =
    zone === "al-halq"
      ? "al-lisan"
      : zone === "ash-shafatan"
      ? "al-halq"
      : "al-halq";

  const { sameZone, otherZone } = pickDistinctContrastPresets(preset, 1, 3);
  const otherInContrast = LETTER_PRESETS.filter(
    (p) => p.id !== preset.id && getZoneForPreset(p) === contrastZone
  );
  const chosenContrast = (otherInContrast.length >= 2 ? otherInContrast : otherZone).slice(0, 3);

  const stage1AItems: SortItem[] = [
    {
      presetId: preset.id,
      letter: preset.letter,
      label: nameEn,
      bucket: "A",
      hint: `Say ${preset.phoneticSound} — notice ${preset.en.zoneLabel.toLowerCase()}.`,
    },
    ...sameZone.map((p) => ({
      presetId: p.id,
      letter: p.letter,
      label: getNameParts(p).nameEn,
      bucket: "A" as const,
      hint: `${p.tag} shares the ${ZONE_THEMES[zone].shortLabel} family!`,
    })),
    ...chosenContrast.map((p) => ({
      presetId: p.id,
      letter: p.letter,
      label: getNameParts(p).nameEn,
      bucket: "B" as const,
      hint: `${p.tag} comes from ${ZONE_THEMES[getZoneForPreset(p)].shortLabel}, not ${ZONE_THEMES[zone].shortLabel}.`,
    })),
  ];

  // Stage 1B: Pick the clearest tangible Sifat contrast for this letter
  const hasQalqalah = allSifahIds.includes("qalqalah");
  const hasIstila = allSifahIds.includes("istila");
  const hasHams = allSifahIds.includes("hams");

  let sifatPrompt: string;
  let sBucketA: SortBucket;
  let sBucketB: SortBucket;
  let sItems: SortItem[];

  if (hasQalqalah) {
    sifatPrompt = "Listen for the bounce! Bouncing Sound (Qalqalah) vs Smooth / No Bounce.";
    sBucketA = {
      id: "A",
      label: "Bouncing (Qalqalah)",
      sublabel: "Crisp little echo when paused",
      colorClass:
        "bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800 text-orange-700 dark:text-orange-300",
    };
    sBucketB = {
      id: "B",
      label: "No Bounce",
      sublabel: "Smooth or quiet finish",
      colorClass:
        "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200",
    };
    const qLetters = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "qalqalah")
    ).slice(0, 1);
    const nonQLetters = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && !getAccurateSifaatForPreset(p).some((s) => s.id === "qalqalah")
    ).slice(0, 3);
    sItems = [
      { presetId: preset.id, letter: preset.letter, label: nameEn, bucket: "A", hint: `${preset.tag} has Qalqalah — hear it bounce!` },
      ...qLetters.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "A" as const,
        hint: `${p.tag} belongs to قُطْبُ جَدٍّ — it bounces!`,
      })),
      ...nonQLetters.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "B" as const,
        hint: `${p.tag} ends smoothly without bouncing.`,
      })),
    ];
  } else if (hasIstila) {
    sifatPrompt = "Listen for the weight! Heavy Sound (Full Mouth) vs Light Sound (Thin).";
    sBucketA = {
      id: "A",
      label: "Heavy Sound (Tafkheem)",
      sublabel: "Full-mouthed, deep resonance",
      colorClass:
        "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300",
    };
    sBucketB = {
      id: "B",
      label: "Light Sound (Tarqeeq)",
      sublabel: "Flat tongue, bright sound",
      colorClass:
        "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300",
    };
    const heavyPeers = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "istila")
    ).slice(0, 1);
    const lightPeers = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "istifal")
    ).slice(0, 3);
    sItems = [
      { presetId: preset.id, letter: preset.letter, label: nameEn, bucket: "A", hint: `${preset.tag} raises the back of the tongue for a heavy sound!` },
      ...heavyPeers.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "A" as const,
        hint: `${p.tag} is heavy (Isti'la') too!`,
      })),
      ...lightPeers.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "B" as const,
        hint: `${p.tag} keeps the tongue flat and light.`,
      })),
    ];
  } else if (hasHams) {
    sifatPrompt = "Listen to the air! Breathy Whisper (Hams) vs Clear Voice (Jahr).";
    sBucketA = {
      id: "A",
      label: "Breathy Whisper (Hams)",
      sublabel: "Soft air flows out",
      colorClass:
        "bg-cyan-50 dark:bg-cyan-950/40 border-cyan-200 dark:border-cyan-800 text-cyan-700 dark:text-cyan-300",
    };
    sBucketB = {
      id: "B",
      label: "Clear Voice (Jahr)",
      sublabel: "Vocal cords buzz, no breath puff",
      colorClass:
        "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300",
    };
    const hamsPeers = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "hams")
    ).slice(0, 1);
    const jahrPeers = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "jahr")
    ).slice(0, 3);
    sItems = [
      { presetId: preset.id, letter: preset.letter, label: nameEn, bucket: "A", hint: `Put your hand near your mouth on ${preset.phoneticSound} — feel the air!` },
      ...hamsPeers.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "A" as const,
        hint: `${p.tag} lets a soft breath whisper flow!`,
      })),
      ...jahrPeers.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "B" as const,
        hint: `${p.tag} holds the breath in with clear voice.`,
      })),
    ];
  } else {
    sifatPrompt = "Listen for lightness! Light Sound (Tarqeeq) vs Heavy Sound (Tafkheem).";
    sBucketA = {
      id: "A",
      label: "Light Sound (Tarqeeq)",
      sublabel: "Tongue stays low & relaxed",
      colorClass:
        "bg-sky-50 dark:bg-sky-950/40 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-300",
    };
    sBucketB = {
      id: "B",
      label: "Heavy Sound (Tafkheem)",
      sublabel: "Back of tongue raised high",
      colorClass:
        "bg-purple-50 dark:bg-purple-950/40 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300",
    };
    const lightPeers = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "istifal")
    ).slice(0, 1);
    const heavyPeers = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "istila")
    ).slice(0, 3);
    sItems = [
      { presetId: preset.id, letter: preset.letter, label: nameEn, bucket: "A", hint: `${preset.tag} stays light and bright!` },
      ...lightPeers.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "A" as const,
        hint: `${p.tag} is light and smooth too!`,
      })),
      ...heavyPeers.map((p) => ({
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: "B" as const,
        hint: `${p.tag} lifts the back of the tongue for a heavy sound!`,
      })),
    ];
  }

  // Stage 2A options (1 correct + 2 distractors from different zones)
  const distractorZones = (["al-halq", "al-lisan", "ash-shafatan"] as MakhrajZone[]).filter(
    (z) => z !== zone
  );
  const distractorTemplates: Record<MakhrajZone, { title: string; subtitle: string; hint: string }> = {
    "al-halq": {
      title: "Inside the Throat",
      subtitle: "Vocal cords or throat wall",
      hint: `Feel your neck on ${preset.phoneticSound} — this letter is made higher up in the mouth.`,
    },
    "al-lisan": {
      title: "Tongue & Palate / Teeth",
      subtitle: "Articulated with the tongue",
      hint: `Notice where the movement actually happens when you say ${preset.phoneticSound}!`,
    },
    "ash-shafatan": {
      title: "Between the Lips",
      subtitle: "Lips closing or rounding",
      hint: `Keep your lips relaxed when saying ${preset.phoneticSound} — watch inside!`,
    },
    "al-jawf": {
      title: "Empty Mouth & Throat Space",
      subtitle: "Open cavity for long vowels",
      hint: "That open space is for long Madd vowels.",
    },
    "al-khayshum": {
      title: "Nasal Passage",
      subtitle: "Humming through the nose",
      hint: "That's for nasal Ghunnah.",
    },
  };

  const stage2Options: MakhrajMatchOption[] = [
    {
      id: "correct",
      title: preset.en.zoneLabel,
      subtitle: preset.en.category,
      zone,
      isCorrect: true,
      hint: `Spot on! ${preset.en.desc}`,
    },
    ...distractorZones.slice(0, 2).map((dz) => ({
      id: `dist_${dz}`,
      title: distractorTemplates[dz].title,
      subtitle: distractorTemplates[dz].subtitle,
      zone: dz,
      isCorrect: false,
      hint: distractorTemplates[dz].hint,
    })),
  ];

  // Stage 2B & 4A Sifat selection (strictly 3 accurate Sifat + non-overlapping distractors)
  const priorityOrder = [
    "qalqalah",
    "safeer",
    "tafashshi",
    "istitalah",
    "inhiraf",
    "takreer",
    "leen",
    "istila",
    "itbaq",
    "hams",
    "shiddah",
    "tawassut",
    "rikhwah",
    "jahr",
    "istifal",
    "infitah",
  ];
  const sortedTargetIds = priorityOrder.filter((id) => allSifahIds.includes(id)).slice(0, 3);
  const distractorCandidates = [
    "qalqalah",
    "safeer",
    "istila",
    "istifal",
    "hams",
    "jahr",
    "shiddah",
    "rikhwah",
    "tawassut",
  ].filter((id) => !allSifahIds.includes(id));

  const stage2Chips = [...sortedTargetIds, ...distractorCandidates.slice(0, 3)];
  const stage4SifahChoices = [...sortedTargetIds, ...distractorCandidates.slice(0, 2)];

  const stage4MakhrajOptions: RecallMakhrajOption[] = [
    {
      id: "correct",
      label: `${ZONE_THEMES[zone].nameEn.split(" ")[0]} (${preset.en.zoneLabel})`,
      sublabel: preset.ar.zoneLabel,
      zone,
      isCorrect: true,
      hint: `Yes! ${preset.en.zoneLabel}.`,
    },
    ...distractorZones.slice(0, 2).map((dz) => ({
      id: `d_${dz}`,
      label: `${ZONE_THEMES[dz].nameEn}`,
      sublabel: ZONE_THEMES[dz].nameAr,
      zone: dz,
      isCorrect: false,
      hint: `Think about what touches when you say ${preset.phoneticSound}!`,
    })),
    {
      id: "d_jawf",
      label: ZONE_THEMES["al-jawf"].nameEn,
      sublabel: ZONE_THEMES["al-jawf"].nameAr,
      zone: "al-jawf",
      isCorrect: false,
      hint: "Al-Jawf is for long Madd vowels.",
    },
  ];

  const secondaryZone: MakhrajZone | undefined =
    preset.id === "noon" || preset.id === "meem" ? "al-khayshum" : undefined;

  return {
    id: preset.id,
    letter: preset.letter,
    nameEn,
    nameAr,
    tag: preset.tag,
    preset,
    zone,
    secondaryZone,
    makhrajShort: preset.en.zoneLabel,
    makhrajArabicTerm: preset.ar.zoneLabel,
    kidClue: preset.fingerGuide?.en || preset.en.desc,
    allSifahIds,
    ...getAdjacentIds(preset.id),
    stage1: {
      makhrajSort: {
        prompt: `Tap each letter to hear it, then sort into ${getZoneDisplayLabel(zone)} or ${getZoneDisplayLabel(contrastZone)}.`,
        bucketA: {
          id: "A",
          label: getZoneDisplayLabel(zone),
          sublabel: ZONE_THEMES[zone].nameEn,
          zone,
          colorClass: `${ZONE_THEMES[zone].bgSoft} ${ZONE_THEMES[zone].border} ${ZONE_THEMES[zone].textStrong}`,
        },
        bucketB: {
          id: "B",
          label: getZoneDisplayLabel(contrastZone),
          sublabel: ZONE_THEMES[contrastZone].nameEn,
          zone: contrastZone,
          colorClass: `${ZONE_THEMES[contrastZone].bgSoft} ${ZONE_THEMES[contrastZone].border} ${ZONE_THEMES[contrastZone].textStrong}`,
        },
        items: stage1AItems,
      },
      sifatSort: {
        prompt: sifatPrompt,
        bucketA: sBucketA,
        bucketB: sBucketB,
        items: sItems,
      },
      celebrationLine: `Great! Now let's see where ${preset.letter} comes from in 3D.`,
    },
    stage2: {
      makhrajMatch: {
        prompt: `Where does ${preset.letter} (${nameEn}) come from?`,
        options: stage2Options,
      },
      sifatMatch: {
        prompt: `Tap the clues that match ${preset.letter} (${nameEn})!`,
        targetSifahIds: sortedTargetIds,
        chipIds: stage2Chips,
      },
    },
    stage3: {
      earTraining: {
        prompt: `Listen to Sound A and Sound B. Which sound is the real ${preset.letter} (${nameEn})?`,
        confusableLetter: confusable.letter,
        confusableName: confusable.name,
        hint: confusable.hint,
      },
      wordHunt: {
        prompt: `Tap the letter ${preset.letter} inside each Quranic word!`,
        words: QURANIC_WORD_BANK[preset.id] || QURANIC_WORD_BANK.baa,
      },
    },
    stage4: {
      quickRecall: {
        makhrajQuestion: `What is the Makhraj of ${preset.letter} (${nameEn})?`,
        makhrajOptions: stage4MakhrajOptions,
        sifatQuestion: `Which Sifat belong to ${preset.letter} (${nameEn})?`,
        targetSifahIds: sortedTargetIds,
        sifahChoiceIds: stage4SifahChoices,
      },
      voiceSelfCheck: {
        practicePrompt: `${preset.phoneticSound} — ${preset.letter}`,
        tip: preset.en.desc,
      },
    },
  };
}

// ============================================================================
// 8. PUBLIC LOOKUP & LOCALSTORAGE PERSISTENCE (MONGODB-READY SCHEMA)
// ============================================================================

const STARTER_OVERRIDES = buildStarterOverrides();

const ALL_MASTERY_CACHE: Map<string, LetterMasteryData> = new Map();

export function getLetterMasteryData(slugOrLetter: string): LetterMasteryData | null {
  const decoded = decodeURIComponent(slugOrLetter).trim();
  const normalized = decoded.toLowerCase();

  const preset =
    LETTER_PRESETS.find((p) => p.id.toLowerCase() === normalized) ||
    LETTER_PRESETS.find((p) => p.letter === decoded) ||
    LETTER_PRESETS.find(
      (p) => p.tag.toLowerCase().replace(/\s*\(.*\)/, "").trim() === normalized
    );

  if (!preset) return null;

  const cached = ALL_MASTERY_CACHE.get(preset.id);
  if (cached) return cached;

  const data = STARTER_OVERRIDES[preset.id] || buildGeneratedMasteryData(preset);
  ALL_MASTERY_CACHE.set(preset.id, data);
  return data;
}

export function getAllMasteryIds(): string[] {
  return LETTER_PRESETS.map((p) => p.id);
}

// --- Persistence Layer ---

export const MASTERY_STORAGE_KEY = "tajweed_mastery_progress_v1";

export interface StageScoreEntry {
  attempts: number;
  completedAt: string;
}

export interface LetterProgressRecord {
  letterId: string;
  letterChar: string;
  completedStages: number[];
  stageScores: Record<number, StageScoreEntry>;
  voiceRecorded: boolean;
  lastStage: number;
  masteredAt?: string;
  updatedAt: string;
}

export interface MasteryProgressStore {
  version: number;
  userId?: string;
  letters: Record<string, LetterProgressRecord>;
  updatedAt: string;
}

function createEmptyStore(): MasteryProgressStore {
  return {
    version: 1,
    letters: {},
    updatedAt: new Date().toISOString(),
  };
}

const masterySubscribers = new Set<() => void>();
let cachedRawStore: string | null | undefined = undefined;
let cachedParsedStore: MasteryProgressStore = createEmptyStore();
const EMPTY_STORE_SERVER = createEmptyStore();

export function loadMasteryStore(): MasteryProgressStore {
  if (typeof window === "undefined") return EMPTY_STORE_SERVER;
  try {
    const raw = window.localStorage.getItem(MASTERY_STORAGE_KEY);
    if (raw === cachedRawStore) {
      return cachedParsedStore;
    }
    cachedRawStore = raw;
    if (!raw) {
      cachedParsedStore = EMPTY_STORE_SERVER;
      return cachedParsedStore;
    }
    const parsed = JSON.parse(raw) as Partial<MasteryProgressStore>;
    if (!parsed || typeof parsed !== "object" || !parsed.letters) {
      cachedParsedStore = EMPTY_STORE_SERVER;
      return cachedParsedStore;
    }
    cachedParsedStore = {
      version: typeof parsed.version === "number" ? parsed.version : 1,
      userId: parsed.userId,
      letters: parsed.letters,
      updatedAt: parsed.updatedAt || new Date().toISOString(),
    };
    return cachedParsedStore;
  } catch {
    return EMPTY_STORE_SERVER;
  }
}

export function getServerMasteryStore(): MasteryProgressStore {
  return EMPTY_STORE_SERVER;
}

export function subscribeMasteryStore(callback: () => void): () => void {
  masterySubscribers.add(callback);
  if (typeof window === "undefined") {
    return () => {
      masterySubscribers.delete(callback);
    };
  }
  const onStorage = (e: StorageEvent) => {
    if (e.key === MASTERY_STORAGE_KEY) {
      cachedRawStore = undefined;
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    masterySubscribers.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function writeMasteryStore(store: MasteryProgressStore): void {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(store);
    window.localStorage.setItem(MASTERY_STORAGE_KEY, serialized);
    cachedRawStore = serialized;
    cachedParsedStore = store;
    masterySubscribers.forEach((cb) => cb());
  } catch {
    // Ignore storage quota or private mode failures gracefully
  }
}

export function getLetterProgress(letterId: string): LetterProgressRecord | null {
  const store = loadMasteryStore();
  return store.letters[letterId] || null;
}

export function saveLetterStageProgress(
  letterId: string,
  letterChar: string,
  stage: number,
  attempts = 1,
  voiceRecorded?: boolean
): LetterProgressRecord {
  const store = loadMasteryStore();
  const now = new Date().toISOString();
  const existing = store.letters[letterId];

  const prevStages = existing?.completedStages || [];
  const nextStages = Array.from(new Set([...prevStages, stage])).sort((a, b) => a - b);
  const allFourDone = [1, 2, 3, 4].every((s) => nextStages.includes(s));

  const nextRecord: LetterProgressRecord = {
    letterId,
    letterChar,
    completedStages: nextStages,
    stageScores: {
      ...(existing?.stageScores || {}),
      [stage]: {
        attempts: Math.max(1, attempts),
        completedAt: now,
      },
    },
    voiceRecorded: voiceRecorded ?? existing?.voiceRecorded ?? false,
    lastStage: stage,
    masteredAt: allFourDone ? existing?.masteredAt || now : existing?.masteredAt,
    updatedAt: now,
  };

  store.letters[letterId] = nextRecord;
  store.updatedAt = now;
  writeMasteryStore(store);
  return nextRecord;
}

export function resetLetterProgress(letterId: string): void {
  const store = loadMasteryStore();
  if (store.letters[letterId]) {
    delete store.letters[letterId];
    store.updatedAt = new Date().toISOString();
    writeMasteryStore(store);
  }
}
