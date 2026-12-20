import {
  LETTER_PRESETS,
  SIFAAT_DATA,
  getSifaatForLetter,
  type LetterPreset,
  type SifahItem,
} from "@/data/tajweedData";
import type { MakhrajSpotId } from "@/components/tajweed/VocalTractViewer";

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

export function getSpotIdForPreset(preset: LetterPreset): MakhrajSpotId {
  if (preset.isThroat) return "throat";
  if (preset.showLips) return "lips";
  if (preset.id === "qaaf" || preset.id === "kaaf") return "tongue_back";
  if (preset.id === "jeem" || preset.id === "sheen" || preset.id === "yaa_cons") {
    return "tongue_mid";
  }
  return "tongue_tip";
}

export function getSifatQuickRecallPair(preset: LetterPreset): {
  targetIds: string[];
  choiceIds: string[];
} {
  const allIds = getAccurateSifaatForPreset(preset).map((s) => s.id);
  const priority = [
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
  ];
  const targetIds = priority.filter((id) => allIds.includes(id)).slice(0, 2);
  const distractors = [
    "qalqalah",
    "safeer",
    "istila",
    "hams",
    "shiddah",
    "tawassut",
    "istifal",
    "jahr",
  ].filter((id) => !allIds.includes(id));

  return {
    targetIds,
    choiceIds: [...targetIds, ...distractors.slice(0, 4 - targetIds.length)],
  };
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
  literalEn: string;
  shortHint: string;
  technicalEn: string;
  iconKey: SifahIconKey;
  colorClass: string;
}

const SIFAH_ICON_MAP: Record<string, SifahIconKey> = {
  hams: "wind",
  jahr: "voice",
  shiddah: "stop",
  tawassut: "balance",
  rikhwah: "waves",
  istila: "weight",
  istifal: "feather",
  itbaq: "enclosed",
  infitah: "open",
  qalqalah: "bounce",
  safeer: "whistle",
  tafashshi: "spread",
  istitalah: "stretch",
  inhiraf: "drift",
  takreer: "trill",
  leen: "soft",
};

export const SIFAH_SENSORY_MAP: Record<string, SifahSensoryDef> = Object.fromEntries(
  SIFAAT_DATA.map((s) => [
    s.id,
    {
      id: s.id,
      label: s.en,
      ar: s.ar,
      literalEn: s.literalEn,
      shortHint: s.literalEn,
      technicalEn: s.technicalEn,
      iconKey: SIFAH_ICON_MAP[s.id] || "soft",
      colorClass: s.chipClass,
    },
  ])
);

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
  makhrajDesc: string;
  makhrajArabicTerm: string;
  sifahSummary: string;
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
// 5. CONFUSABLE PAIRS & CURATED STARTER CONFIGS (ب، ق، ع، ص، ل، م)
// ============================================================================

const CONFUSABLE_ID_MAP: Record<string, string> = {
  hamzah: "ayn",
  haa_light: "haa_pharyngeal",
  ayn: "haa_pharyngeal",
  haa_pharyngeal: "haa_light",
  ghayn: "khaa",
  khaa: "ghayn",
  qaaf: "kaaf",
  kaaf: "qaaf",
  jeem: "sheen",
  sheen: "seen",
  yaa_cons: "jeem",
  dhaad: "daal",
  laam: "noon",
  noon: "meem",
  raa: "laam",
  taa_heavy: "taa_light",
  daal: "dhaad",
  taa_light: "taa_heavy",
  saad: "seen",
  seen: "saad",
  zaay: "dhaal_zaa",
  thaa_heavy: "dhaal_zaa",
  dhaal_zaa: "zaay",
  thaa_light: "seen",
  faa: "thaa_light",
  baa: "meem",
  meem: "baa",
  waw: "baa",
};

interface StarterSpec {
  contrastZone: MakhrajZone;
  makhrajSortIds: string[];
  sifatMode: "qalqalah" | "istila" | "hams" | "tawassut" | "ghunnah";
  sifatSortIds: string[];
  targetSifahIds: string[];
  distractorSifahIds: string[];
}

const STARTER_SPECS: Record<string, StarterSpec> = {
  baa: {
    contrastZone: "al-halq",
    makhrajSortIds: ["baa", "meem", "faa", "ayn", "haa_pharyngeal"],
    sifatMode: "qalqalah",
    sifatSortIds: ["baa", "qaaf", "daal", "meem", "seen"],
    targetSifahIds: ["qalqalah", "shiddah", "istifal"],
    distractorSifahIds: ["hams", "istila", "safeer"],
  },
  qaaf: {
    contrastZone: "ash-shafatan",
    makhrajSortIds: ["qaaf", "kaaf", "laam", "baa", "waw"],
    sifatMode: "istila",
    sifatSortIds: ["qaaf", "saad", "taa_heavy", "kaaf", "laam"],
    targetSifahIds: ["istila", "qalqalah", "shiddah"],
    distractorSifahIds: ["hams", "safeer", "istifal"],
  },
  ayn: {
    contrastZone: "al-lisan",
    makhrajSortIds: ["ayn", "haa_pharyngeal", "hamzah", "laam", "saad"],
    sifatMode: "hams",
    sifatSortIds: ["ayn", "ghayn", "haa_pharyngeal", "haa_light", "khaa"],
    targetSifahIds: ["tawassut", "jahr", "istifal"],
    distractorSifahIds: ["hams", "qalqalah", "istila"],
  },
  saad: {
    contrastZone: "al-halq",
    makhrajSortIds: ["saad", "seen", "zaay", "ayn", "khaa"],
    sifatMode: "istila",
    sifatSortIds: ["saad", "dhaad", "seen", "zaay", "thaa_light"],
    targetSifahIds: ["safeer", "istila", "hams"],
    distractorSifahIds: ["qalqalah", "istifal", "jahr"],
  },
  laam: {
    contrastZone: "ash-shafatan",
    makhrajSortIds: ["laam", "noon", "raa", "baa", "meem"],
    sifatMode: "tawassut",
    sifatSortIds: ["laam", "noon", "meem", "baa", "daal"],
    targetSifahIds: ["inhiraf", "tawassut", "istifal"],
    distractorSifahIds: ["qalqalah", "hams", "istila"],
  },
  meem: {
    contrastZone: "al-lisan",
    makhrajSortIds: ["meem", "baa", "waw", "noon", "laam"],
    sifatMode: "ghunnah",
    sifatSortIds: ["meem", "noon", "baa", "laam", "faa"],
    targetSifahIds: ["tawassut", "jahr", "istifal"],
    distractorSifahIds: ["qalqalah", "hams", "istila"],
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
// 6. UNIFIED DATA BUILDER USING EXACT TAJWEEDDATA.TS TEXTS
// ============================================================================

const PRESET_BY_ID = new Map(LETTER_PRESETS.map((p) => [p.id, p]));
const SIFAH_BY_ID = new Map(SIFAAT_DATA.map((s) => [s.id, s]));

function makeSifahBucket(sifahId: string): SortBucket {
  const s = SIFAH_BY_ID.get(sifahId)!;
  return {
    id: "A",
    label: `${s.en} (${s.ar})`,
    sublabel: s.literalEn,
    colorClass: s.chipClass,
  };
}

function buildMasteryDataForPreset(preset: LetterPreset): LetterMasteryData {
  const zone = getZoneForPreset(preset);
  const { nameEn, nameAr } = getNameParts(preset);
  const accurateSifaat = getAccurateSifaatForPreset(preset);
  const allSifahIds = accurateSifaat.map((s) => s.id);
  const spec = STARTER_SPECS[preset.id];

  const confusablePreset =
    PRESET_BY_ID.get(CONFUSABLE_ID_MAP[preset.id] || "qaaf") || LETTER_PRESETS[0];

  // Stage 1A: Makhraj Sort
  const contrastZone: MakhrajZone =
    spec?.contrastZone ||
    (zone === "al-halq" ? "al-lisan" : "al-halq");

  let makhrajPresets: LetterPreset[];
  if (spec) {
    makhrajPresets = spec.makhrajSortIds
      .map((id) => PRESET_BY_ID.get(id))
      .filter((p): p is LetterPreset => Boolean(p));
  } else {
    const sameZone = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getZoneForPreset(p) === zone
    ).slice(0, 1);
    const otherZone = LETTER_PRESETS.filter(
      (p) => p.id !== preset.id && getZoneForPreset(p) === contrastZone
    ).slice(0, 3);
    makhrajPresets = [preset, ...sameZone, ...otherZone];
  }

  const stage1AItems: SortItem[] = makhrajPresets.map((p) => ({
    presetId: p.id,
    letter: p.letter,
    label: getNameParts(p).nameEn,
    bucket: getZoneForPreset(p) === zone ? "A" : "B",
    hint: p.en.desc,
  }));

  // Stage 1B: Sifat Sort (using exact SIFAAT_DATA terms & technicalEn)
  const hasQalqalah = allSifahIds.includes("qalqalah");
  const hasIstila = allSifahIds.includes("istila");
  const hasHams = allSifahIds.includes("hams");
  const sifatMode =
    spec?.sifatMode ||
    (hasQalqalah ? "qalqalah" : hasIstila ? "istila" : hasHams ? "hams" : "istila");

  let sBucketA: SortBucket;
  let sBucketB: SortBucket;
  let sItems: SortItem[];

  if (sifatMode === "qalqalah") {
    const qSifah = SIFAH_BY_ID.get("qalqalah")!;
    sBucketA = { ...makeSifahBucket("qalqalah"), id: "A" };
    sBucketB = {
      id: "B",
      label: "No Qalqalah",
      sublabel: "Without echoing",
      colorClass:
        "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200",
    };
    const pool = spec
      ? spec.sifatSortIds.map((id) => PRESET_BY_ID.get(id)).filter((p): p is LetterPreset => Boolean(p))
      : [
          preset,
          ...LETTER_PRESETS.filter(
            (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "qalqalah")
          ).slice(0, 1),
          ...LETTER_PRESETS.filter(
            (p) => p.id !== preset.id && !getAccurateSifaatForPreset(p).some((s) => s.id === "qalqalah")
          ).slice(0, 3),
        ];
    sItems = pool.map((p) => {
      const isQ = getAccurateSifaatForPreset(p).some((s) => s.id === "qalqalah");
      return {
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: isQ ? "A" : "B",
        hint: isQ ? `${p.letter}: ${qSifah.technicalEn}` : `${p.letter}: ${p.en.sifah}`,
      };
    });
  } else if (sifatMode === "tawassut") {
    const tawSifah = SIFAH_BY_ID.get("tawassut")!;
    const shidSifah = SIFAH_BY_ID.get("shiddah")!;
    sBucketA = { ...makeSifahBucket("tawassut"), id: "A" };
    sBucketB = { ...makeSifahBucket("shiddah"), id: "B" };
    const pool = spec
      ? spec.sifatSortIds.map((id) => PRESET_BY_ID.get(id)).filter((p): p is LetterPreset => Boolean(p))
      : [preset];
    sItems = pool.map((p) => {
      const isTaw = getAccurateSifaatForPreset(p).some((s) => s.id === "tawassut");
      return {
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: isTaw ? "A" : "B",
        hint: isTaw ? `${p.letter}: ${tawSifah.technicalEn}` : `${p.letter}: ${shidSifah.technicalEn}`,
      };
    });
  } else if (sifatMode === "ghunnah") {
    sBucketA = {
      id: "A",
      label: "Ghunnah (غُنَّة)",
      sublabel: "Nasal Cavity (الخيشوم)",
      colorClass: `${ZONE_THEMES["al-khayshum"].bgSoft} ${ZONE_THEMES["al-khayshum"].border} ${ZONE_THEMES["al-khayshum"].textStrong}`,
    };
    sBucketB = {
      id: "B",
      label: "No Ghunnah",
      sublabel: "Oral / Throat",
      colorClass:
        "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200",
    };
    const pool = spec
      ? spec.sifatSortIds.map((id) => PRESET_BY_ID.get(id)).filter((p): p is LetterPreset => Boolean(p))
      : [preset];
    sItems = pool.map((p) => {
      const isNasal = p.id === "meem" || p.id === "noon";
      return {
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: isNasal ? "A" : "B",
        hint: p.en.desc,
      };
    });
  } else if (sifatMode === "hams") {
    const hamsSifah = SIFAH_BY_ID.get("hams")!;
    const jahrSifah = SIFAH_BY_ID.get("jahr")!;
    const targetIsHams = allSifahIds.includes("hams");
    sBucketA = targetIsHams
      ? { ...makeSifahBucket("hams"), id: "A" }
      : { ...makeSifahBucket("jahr"), id: "A" };
    sBucketB = targetIsHams
      ? { ...makeSifahBucket("jahr"), id: "B" }
      : { ...makeSifahBucket("hams"), id: "B" };
    const pool = spec
      ? spec.sifatSortIds.map((id) => PRESET_BY_ID.get(id)).filter((p): p is LetterPreset => Boolean(p))
      : [
          preset,
          ...LETTER_PRESETS.filter(
            (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "hams")
          ).slice(0, 1),
          ...LETTER_PRESETS.filter(
            (p) => p.id !== preset.id && getAccurateSifaatForPreset(p).some((s) => s.id === "jahr")
          ).slice(0, 3),
        ];
    sItems = pool.map((p) => {
      const pIsHams = getAccurateSifaatForPreset(p).some((s) => s.id === "hams");
      const inA = targetIsHams ? pIsHams : !pIsHams;
      return {
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: inA ? "A" : "B",
        hint: pIsHams
          ? `${p.letter}: ${hamsSifah.technicalEn}`
          : `${p.letter}: ${jahrSifah.technicalEn}`,
      };
    });
  } else {
    const istilaSifah = SIFAH_BY_ID.get("istila")!;
    const istifalSifah = SIFAH_BY_ID.get("istifal")!;
    const targetIsHeavy = allSifahIds.includes("istila");
    sBucketA = targetIsHeavy
      ? { ...makeSifahBucket("istila"), id: "A" }
      : { ...makeSifahBucket("istifal"), id: "A" };
    sBucketB = targetIsHeavy
      ? { ...makeSifahBucket("istifal"), id: "B" }
      : { ...makeSifahBucket("istila"), id: "B" };
    const pool = spec
      ? spec.sifatSortIds.map((id) => PRESET_BY_ID.get(id)).filter((p): p is LetterPreset => Boolean(p))
      : [
          preset,
          ...LETTER_PRESETS.filter(
            (p) =>
              p.id !== preset.id &&
              getAccurateSifaatForPreset(p).some((s) => s.id === (targetIsHeavy ? "istila" : "istifal"))
          ).slice(0, 1),
          ...LETTER_PRESETS.filter(
            (p) =>
              p.id !== preset.id &&
              getAccurateSifaatForPreset(p).some((s) => s.id === (targetIsHeavy ? "istifal" : "istila"))
          ).slice(0, 3),
        ];
    sItems = pool.map((p) => {
      const pHeavy = getAccurateSifaatForPreset(p).some((s) => s.id === "istila");
      const inA = targetIsHeavy ? pHeavy : !pHeavy;
      return {
        presetId: p.id,
        letter: p.letter,
        label: getNameParts(p).nameEn,
        bucket: inA ? "A" : "B",
        hint: pHeavy
          ? `${p.letter}: ${istilaSifah.technicalEn}`
          : `${p.letter}: ${istifalSifah.technicalEn}`,
      };
    });
  }

  // Stage 2A: Makhraj Match options (exact zoneLabel & category from tajweedData)
  const distractorZones = (["al-halq", "al-lisan", "ash-shafatan"] as MakhrajZone[]).filter(
    (z) => z !== zone
  );
  const distractorTemplates: Record<
    MakhrajZone,
    { title: string; subtitle: string }
  > = {
    "al-halq": {
      title: "Middle of the throat",
      subtitle: "Halqiyyah (Throat)",
    },
    "al-lisan": {
      title: "Tip of tongue & upper front gums",
      subtitle: "Dhalqiyyah (Tongue Tip)",
    },
    "ash-shafatan": {
      title: "Between both lips",
      subtitle: "Shafawiyyah (Both Lips)",
    },
    "al-jawf": {
      title: "Open space in mouth and throat",
      subtitle: "Jawfiyyah (Empty Space)",
    },
    "al-khayshum": {
      title: "Nasal cavity (Khayshoom)",
      subtitle: "Ghunnah (Nasal Cavity)",
    },
  };

  const stage2Options: MakhrajMatchOption[] = [
    {
      id: "correct",
      title: preset.en.zoneLabel,
      subtitle: preset.en.category,
      zone,
      isCorrect: true,
      hint: preset.en.desc,
    },
    ...distractorZones.slice(0, 2).map((dz) => ({
      id: `dist_${dz}`,
      title: distractorTemplates[dz].title,
      subtitle: distractorTemplates[dz].subtitle,
      zone: dz,
      isCorrect: false,
      hint: `Not ${distractorTemplates[dz].subtitle}. Listen to ${preset.phoneticSound}.`,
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
  const sortedTargetIds =
    spec?.targetSifahIds ||
    priorityOrder.filter((id) => allSifahIds.includes(id)).slice(0, 3);
  const distractorCandidates =
    spec?.distractorSifahIds ||
    [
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
      label: ZONE_THEMES[zone].nameEn,
      sublabel: preset.en.zoneLabel,
      zone,
      isCorrect: true,
      hint: preset.en.desc,
    },
    ...distractorZones.slice(0, 2).map((dz) => ({
      id: `d_${dz}`,
      label: ZONE_THEMES[dz].nameEn,
      sublabel: distractorTemplates[dz].title,
      zone: dz,
      isCorrect: false,
      hint: `Say ${preset.phoneticSound} and feel where it articulates.`,
    })),
    {
      id: "d_jawf",
      label: ZONE_THEMES["al-jawf"].nameEn,
      sublabel: distractorTemplates["al-jawf"].title,
      zone: "al-jawf",
      isCorrect: false,
      hint: distractorTemplates["al-jawf"].title,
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
    makhrajDesc: preset.en.desc,
    makhrajArabicTerm: preset.ar.desc,
    sifahSummary: preset.en.sifah,
    kidClue: preset.en.desc,
    allSifahIds,
    ...getAdjacentIds(preset.id),
    stage1: {
      makhrajSort: {
        prompt: `Sort into ${ZONE_THEMES[zone].shortLabel} vs ${ZONE_THEMES[contrastZone].shortLabel}.`,
        bucketA: {
          id: "A",
          label: ZONE_THEMES[zone].nameEn,
          sublabel: ZONE_THEMES[zone].nameAr,
          zone,
          colorClass: `${ZONE_THEMES[zone].bgSoft} ${ZONE_THEMES[zone].border} ${ZONE_THEMES[zone].textStrong}`,
        },
        bucketB: {
          id: "B",
          label: ZONE_THEMES[contrastZone].nameEn,
          sublabel: ZONE_THEMES[contrastZone].nameAr,
          zone: contrastZone,
          colorClass: `${ZONE_THEMES[contrastZone].bgSoft} ${ZONE_THEMES[contrastZone].border} ${ZONE_THEMES[contrastZone].textStrong}`,
        },
        items: stage1AItems,
      },
      sifatSort: {
        prompt: `Sort: ${sBucketA.label} vs ${sBucketB.label}`,
        bucketA: sBucketA,
        bucketB: sBucketB,
        items: sItems,
      },
      celebrationLine: `Sorted! Next: match Makhraj & Sifat.`,
    },
    stage2: {
      makhrajMatch: {
        prompt: `Makhraj of ${preset.letter} (${nameEn})?`,
        options: stage2Options,
      },
      sifatMatch: {
        prompt: `Sifat of ${preset.letter} (${nameEn})`,
        targetSifahIds: sortedTargetIds,
        chipIds: stage2Chips,
      },
    },
    stage3: {
      earTraining: {
        prompt: `Which sound is ${preset.letter} (${nameEn})?`,
        confusableLetter: confusablePreset.letter,
        confusableName: confusablePreset.tag,
        hint: `${preset.letter}: ${preset.en.sifah} • ${confusablePreset.letter}: ${confusablePreset.en.sifah}`,
      },
      wordHunt: {
        prompt: `Tap ${preset.letter} in each word`,
        words: QURANIC_WORD_BANK[preset.id] || QURANIC_WORD_BANK.baa,
      },
    },
    stage4: {
      quickRecall: {
        makhrajQuestion: `Makhraj of ${preset.letter} (${nameEn})?`,
        makhrajOptions: stage4MakhrajOptions,
        sifatQuestion: `Sifat of ${preset.letter} (${nameEn})?`,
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
// 7. PUBLIC LOOKUP & LOCALSTORAGE PERSISTENCE (MONGODB-READY SCHEMA)
// ============================================================================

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

  const data = buildMasteryDataForPreset(preset);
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
