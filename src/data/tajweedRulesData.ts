export type TajweedRuleModuleId =
  | "noon-sakinah"
  | "meem-sakinah"
  | "hamzatul-wasl"
  | "heavy-light-ra-lam";

export interface RuleSubPoint {
  label?: string;
  text: string;
  arabicLetters?: string;
  examples: string[];
}

export interface TajweedRuleCard {
  id: string;
  title: string;
  badge?: string;
  color: "rose" | "blue" | "emerald" | "amber" | "purple";
  ruleText?: string;
  letters?: string;
  lettersNote?: string;
  example?: string;
  subPoints?: RuleSubPoint[];
  note?: string;
}

export interface TajweedRuleModule {
  id: TajweedRuleModuleId;
  title: string;
  arabicSymbol: string;
  shortDesc: string;
  introText: string;
  color: "rose" | "blue" | "emerald" | "amber";
  cards: TajweedRuleCard[];
  practiceTitle: string;
  practiceDesc: string;
}

// ============================================================================
// PRACTICE DATASET TYPES
// ============================================================================

export type NoonRuleChoice = "izhar" | "idgham" | "iqlab" | "ikhfa";

export interface NoonPracticeItem {
  id: string;
  nextLetter: string;
  nextLetterName: string;
  exampleWord: string;
  answer: NoonRuleChoice;
  feedback: string;
}

export type MeemRuleChoice = "hide" | "merge" | "clear";

export interface MeemPracticeItem {
  id: string;
  phrase: string;
  beforeMeem: string;
  meemText: string;
  afterMeemHighlight: string;
  afterMeemBaseLetter: string;
  restOfPhrase: string;
  answer: MeemRuleChoice;
  feedback: string;
}

export type WaslVowelChoice = "a" | "i" | "u";

export interface WaslPracticeItem {
  id: string;
  word: string;
  prefixPart: string;
  highlightedPart: string;
  restPart: string;
  readingHint: string;
  isAlNoun: boolean;
  answer: WaslVowelChoice;
  feedback: string;
}

export type WeightChoice = "heavy" | "light";

export interface RaLamPracticeItem {
  id: string;
  phrase: string;
  beforeTarget: string;
  targetPart: string;
  afterTarget: string;
  targetType: "ra" | "allah";
  answer: WeightChoice;
  feedback: string;
}

// ============================================================================
// RULE COLOR STYLES (5-ZONE PALETTE MATCHING REST OF APP)
// ============================================================================

export const RULE_COLOR_STYLES: Record<
  "rose" | "blue" | "emerald" | "amber" | "purple",
  {
    bgSoft: string;
    border: string;
    textStrong: string;
    badge: string;
    buttonActive: string;
    dot: string;
  }
> = {
  rose: {
    bgSoft: "bg-rose-50/90 dark:bg-rose-950/35",
    border: "border-rose-200 dark:border-rose-800/70",
    textStrong: "text-rose-700 dark:text-rose-300",
    badge:
      "bg-rose-100 dark:bg-rose-900/60 text-rose-700 dark:text-rose-200 border-rose-200 dark:border-rose-700",
    buttonActive: "bg-rose-600 text-white border-rose-600",
    dot: "bg-rose-500",
  },
  blue: {
    bgSoft: "bg-blue-50/90 dark:bg-blue-950/35",
    border: "border-blue-200 dark:border-blue-800/70",
    textStrong: "text-blue-700 dark:text-blue-300",
    badge:
      "bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-200 border-blue-200 dark:border-blue-700",
    buttonActive: "bg-blue-600 text-white border-blue-600",
    dot: "bg-blue-500",
  },
  emerald: {
    bgSoft: "bg-emerald-50/90 dark:bg-emerald-950/35",
    border: "border-emerald-200 dark:border-emerald-800/70",
    textStrong: "text-emerald-700 dark:text-emerald-300",
    badge:
      "bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-200 border-emerald-200 dark:border-emerald-700",
    buttonActive: "bg-emerald-600 text-white border-emerald-600",
    dot: "bg-emerald-500",
  },
  amber: {
    bgSoft: "bg-amber-50/90 dark:bg-amber-950/35",
    border: "border-amber-200 dark:border-amber-800/70",
    textStrong: "text-amber-700 dark:text-amber-300",
    badge:
      "bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-200 border-amber-200 dark:border-amber-700",
    buttonActive: "bg-amber-600 text-white border-amber-600",
    dot: "bg-amber-500",
  },
  purple: {
    bgSoft: "bg-purple-50/90 dark:bg-purple-950/35",
    border: "border-purple-200 dark:border-purple-800/70",
    textStrong: "text-purple-700 dark:text-purple-300",
    badge:
      "bg-purple-100 dark:bg-purple-900/60 text-purple-700 dark:text-purple-200 border-purple-200 dark:border-purple-700",
    buttonActive: "bg-purple-600 text-white border-purple-600",
    dot: "bg-purple-500",
  },
};

// ============================================================================
// 4 CORE TAJWEED RULE MODULES (EXACT TEXT & EXAMPLES)
// ============================================================================

export const TAJWEED_RULE_MODULES: TajweedRuleModule[] = [
  {
    id: "noon-sakinah",
    title: "Noon Sakinah & Tanween",
    arabicSymbol: "نْ / ً ٍ ٌ",
    shortDesc: "4 ways quiet Noon (نْ) or Tanween changes before the next letter.",
    introText:
      "When a quiet Noon (نْ) or Tanween (ً ٍ ٌ) meets the next letter, it changes in 4 ways.",
    color: "blue",
    practiceTitle: "Next-Letter Detector",
    practiceDesc: "Look at the letter after نْ and tap which of the 4 rules it triggers.",
    cards: [
      {
        id: "izhar",
        title: "Izhar (Clear)",
        color: "rose",
        ruleText: "Read the 'N' sound clearly with no extra nasal hold.",
        letters: "ء هـ ع ح غ خ",
        lettersNote: "Throat letters",
        example: "مِنْ خَوْفٍ",
      },
      {
        id: "idgham",
        title: "Idgham (Merge)",
        color: "emerald",
        ruleText: "Merge the 'N' into the next letter.",
        subPoints: [
          {
            label: "With Nasal Sound (Ghunnah)",
            text: "Merge with a soft 2-count nasal hold.",
            arabicLetters: "ي ن م و",
            examples: ["مَنْ يَعْمَلْ"],
          },
          {
            label: "Without Nasal Sound",
            text: "Merge smoothly without any nasal sound.",
            arabicLetters: "ل ر",
            examples: ["مِنْ رَبِّهِمْ"],
          },
        ],
      },
      {
        id: "iqlab",
        title: "Iqlab (Change)",
        color: "purple",
        ruleText: "Turn the 'N' into a soft 'M' sound with a nasal hold.",
        letters: "ب",
        example: "مِنْ بَعْدِ",
      },
      {
        id: "ikhfa",
        title: "Ikhfa (Hide)",
        color: "blue",
        ruleText: "Hide the 'N' sound with a soft nasal hold (2 counts).",
        letters: "All other 15 letters",
        example: "مِنْ قَبْلِ",
      },
    ],
  },
  {
    id: "meem-sakinah",
    title: "Meem Sakinah",
    arabicSymbol: "مْ",
    shortDesc: "3 simple lip rules when quiet Meem (مْ) meets the next letter.",
    introText:
      "When a quiet Meem (مْ) meets the next letter, it follows 3 simple lip rules.",
    color: "emerald",
    practiceTitle: "Highlight the Meem",
    practiceDesc: "Tap مْ inside the phrase, then choose Hide, Merge, or Read Clear.",
    cards: [
      {
        id: "ikhfa-shafawi",
        title: "Ikhfa Shafawi (Hide)",
        color: "blue",
        ruleText: "Hide the 'M' with a soft nasal hold when followed by ب.",
        letters: "ب",
        example: "تَرْمِيهِمْ بِحِجَارَةٍ",
      },
      {
        id: "idgham-shafawi",
        title: "Idgham Shafawi (Merge)",
        color: "emerald",
        ruleText: "Merge the two 'M's together with a nasal hold when followed by م.",
        letters: "م",
        example: "لَهُمْ مَغْفِرَةٌ",
      },
      {
        id: "izhar-shafawi",
        title: "Izhar Shafawi (Clear)",
        color: "rose",
        ruleText: "Read the 'M' clearly with closed lips before all other 26 letters.",
        letters: "All other 26 letters",
        example: "أَنْعَمْتَ",
      },
    ],
  },
  {
    id: "hamzatul-wasl",
    title: "Hamzatul Wasl",
    arabicSymbol: "ٱ",
    shortDesc: "When to pronounce the connecting Alif (ٱ) and when to skip it.",
    introText:
      "Hamzatul Wasl (ٱ) is a connecting Alif. Read it only when starting a word. Skip it when joining from the word before.",
    color: "amber",
    practiceTitle: "Start-Sound Picker",
    practiceDesc: "Check the highlighted clue and choose how to start the word.",
    cards: [
      {
        id: "joining-words",
        title: "Joining Words",
        color: "emerald",
        ruleText: "Drop the Hamzah and jump straight to the next letter.",
        example: "وَٱلْعَصْرِ → Read as Wal-'asr",
      },
      {
        id: "starting-al",
        title: "Starting with ال (Al-)",
        color: "amber",
        ruleText: "Always start with a Fathah (a).",
        example: "ٱلْحَمْدُ → Read as Al-hamdu",
      },
      {
        id: "starting-verb",
        title: "Starting a Verb (Look at the 3rd Letter)",
        color: "blue",
        subPoints: [
          {
            label: "If 3rd letter has Dammah (u)",
            text: "Start with Dammah (u)",
            examples: ["ٱدْخُلُوا → Udkhulu"],
          },
          {
            label: "If 3rd letter has Fathah (a) or Kasrah (i)",
            text: "Start with Kasrah (i)",
            examples: ["ٱهْدِنَا → Ihdina", "ٱفْتَحْ → Iftah"],
          },
        ],
      },
    ],
  },
  {
    id: "heavy-light-ra-lam",
    title: "Heavy & Light (Ra & Lam)",
    arabicSymbol: "ر / ل",
    shortDesc: "How Ra (ر) and Lam (ل) change between Heavy and Light.",
    introText:
      "Most letters are always heavy or always light. Ra (ر) and Lam (ل) change depending on the vowels around them.",
    color: "rose",
    practiceTitle: "Heavy or Light Toggle",
    practiceDesc: "Tap Heavy or Light for the highlighted Ra or Allah in each word.",
    cards: [
      {
        id: "ra-heavy",
        title: "Ra (ر) — Heavy (Tafkheem)",
        color: "amber",
        subPoints: [
          {
            text: "Has Fathah (رَ) or Dammah (رُ)",
            examples: ["رَبَّنَا", "رُزِقُوا"],
          },
          {
            text: "Has Sukoon after Fathah or Dammah",
            examples: ["بَرْقٌ", "قُرْآنٌ"],
          },
        ],
      },
      {
        id: "ra-light",
        title: "Ra (ر) — Light (Tarqeeq)",
        color: "blue",
        subPoints: [
          {
            text: "Has Kasrah (رِ)",
            examples: ["رِزْقًا"],
          },
          {
            text: "Has Sukoon after Kasrah",
            examples: ["فِرْعَوْنَ"],
          },
          {
            text: "Stopping after a quiet Yaa (يْ)",
            examples: ["خَيْرْ"],
          },
        ],
      },
      {
        id: "lam-allah",
        title: "Lam (ل) in the Name of Allah (الله)",
        color: "emerald",
        subPoints: [
          {
            label: "Heavy",
            text: "When the letter before الله has Fathah or Dammah",
            examples: ["هُوَ اللهُ", "رَسُولُ اللهِ"],
          },
          {
            label: "Light",
            text: "When the letter before الله has Kasrah",
            examples: ["بِسْمِ اللهِ"],
          },
        ],
        note: "All other Lam letters in the Quran are always Light.",
      },
    ],
  },
];

// ============================================================================
// RULE-SPECIFIC PRACTICE ITEMS
// ============================================================================

export const NOON_PRACTICE_ITEMS: NoonPracticeItem[] = [
  {
    id: "noon-baa",
    nextLetter: "ب",
    nextLetterName: "Baa",
    exampleWord: "مِنْ بَعْدِ",
    answer: "iqlab",
    feedback: "Change (Iqlab): ب turns the quiet Noon into a soft 'M' with nasal hold.",
  },
  {
    id: "noon-ayn",
    nextLetter: "ع",
    nextLetterName: "Ayn",
    exampleWord: "مِنْ عِلْمٍ",
    answer: "izhar",
    feedback: "Clear (Izhar): ع is a throat letter, so read the 'N' clearly.",
  },
  {
    id: "noon-yaa",
    nextLetter: "ي",
    nextLetterName: "Yaa",
    exampleWord: "مَنْ يَعْمَلْ",
    answer: "idgham",
    feedback: "Merge (Idgham): ي merges the 'N' into Yaa with a nasal sound.",
  },
  {
    id: "noon-qaaf",
    nextLetter: "ق",
    nextLetterName: "Qaaf",
    exampleWord: "مِنْ قَبْلِ",
    answer: "ikhfa",
    feedback: "Hide (Ikhfa): ق hides the 'N' with a soft 2-count nasal hold.",
  },
  {
    id: "noon-ra",
    nextLetter: "ر",
    nextLetterName: "Ra",
    exampleWord: "مِنْ رَبِّهِمْ",
    answer: "idgham",
    feedback: "Merge (Idgham): ر merges the 'N' smoothly without nasal sound.",
  },
];

export const MEEM_PRACTICE_ITEMS: MeemPracticeItem[] = [
  {
    id: "meem-baa",
    phrase: "تَرْمِيهِمْ بِحِجَارَةٍ",
    beforeMeem: "تَرْمِيهِ",
    meemText: "مْ",
    afterMeemHighlight: "بِ",
    afterMeemBaseLetter: "ب",
    restOfPhrase: "حِجَارَةٍ",
    answer: "hide",
    feedback: "Hide (Ikhfa Shafawi): مْ is followed by ب, so hide it with a nasal hold.",
  },
  {
    id: "meem-meem",
    phrase: "لَهُمْ مَغْفِرَةٌ",
    beforeMeem: "لَهُ",
    meemText: "مْ",
    afterMeemHighlight: "مَ",
    afterMeemBaseLetter: "م",
    restOfPhrase: "غْفِرَةٌ",
    answer: "merge",
    feedback: "Merge (Idgham Shafawi): مْ meets another م, so merge them with a nasal hold.",
  },
  {
    id: "meem-taa",
    phrase: "أَنْعَمْتَ",
    beforeMeem: "أَنْعَ",
    meemText: "مْ",
    afterMeemHighlight: "تَ",
    afterMeemBaseLetter: "ت",
    restOfPhrase: "",
    answer: "clear",
    feedback: "Read Clear (Izhar Shafawi): ت is one of the 26 clear letters — close lips cleanly.",
  },
  {
    id: "meem-waw",
    phrase: "عَلَيْهِمْ وَلَا",
    beforeMeem: "عَلَيْهِ",
    meemText: "مْ",
    afterMeemHighlight: "وَ",
    afterMeemBaseLetter: "و",
    restOfPhrase: "لَا",
    answer: "clear",
    feedback: "Read Clear (Izhar Shafawi): before و, read the Meem clearly without hiding or merging.",
  },
];

export const HAMZATUL_WASL_PRACTICE_ITEMS: WaslPracticeItem[] = [
  {
    id: "wasl-udkhulu",
    word: "ٱدْخُلُوا",
    prefixPart: "ٱدْ",
    highlightedPart: "خُ",
    restPart: "لُوا",
    readingHint: "3rd letter has Dammah (ُ)",
    isAlNoun: false,
    answer: "u",
    feedback: "Start with u (ُ) — Udkhulu, because the 3rd letter (خُ) has a Dammah.",
  },
  {
    id: "wasl-ihdina",
    word: "ٱهْدِنَا",
    prefixPart: "ٱهْ",
    highlightedPart: "دِ",
    restPart: "نَا",
    readingHint: "3rd letter has Kasrah (ِ)",
    isAlNoun: false,
    answer: "i",
    feedback: "Start with i (ِ) — Ihdina, because the 3rd letter (دِ) has a Kasrah.",
  },
  {
    id: "wasl-alhamdu",
    word: "ٱلْحَمْدُ",
    prefixPart: "ٱ",
    highlightedPart: "لْ",
    restPart: "حَمْدُ",
    readingHint: "Starts with ال (Al-)",
    isAlNoun: true,
    answer: "a",
    feedback: "Start with a (َ) — Al-hamdu, because words starting with ال always take Fathah.",
  },
  {
    id: "wasl-iftah",
    word: "ٱفْتَحْ",
    prefixPart: "ٱفْ",
    highlightedPart: "تَ",
    restPart: "حْ",
    readingHint: "3rd letter has Fathah (َ)",
    isAlNoun: false,
    answer: "i",
    feedback: "Start with i (ِ) — Iftah, because verbs with Fathah on the 3rd letter start with Kasrah.",
  },
];

export const RA_LAM_PRACTICE_ITEMS: RaLamPracticeItem[] = [
  {
    id: "rl-rabbana",
    phrase: "رَبَّنَا",
    beforeTarget: "",
    targetPart: "رَ",
    afterTarget: "بَّنَا",
    targetType: "ra",
    answer: "heavy",
    feedback: "Heavy because Ra has a Fathah (رَ).",
  },
  {
    id: "rl-firawn",
    phrase: "فِرْعَوْنَ",
    beforeTarget: "فِ",
    targetPart: "رْ",
    afterTarget: "عَوْنَ",
    targetType: "ra",
    answer: "light",
    feedback: "Light because Ra Sukoon comes after a Kasrah (فِ).",
  },
  {
    id: "rl-huwallah",
    phrase: "هُوَ اللهُ",
    beforeTarget: "هُوَ ",
    targetPart: "اللهُ",
    afterTarget: "",
    targetType: "allah",
    answer: "heavy",
    feedback: "Heavy because the letter before الله (وَ) has a Fathah.",
  },
  {
    id: "rl-bismillah",
    phrase: "بِسْمِ اللهِ",
    beforeTarget: "بِسْمِ ",
    targetPart: "اللهِ",
    afterTarget: "",
    targetType: "allah",
    answer: "light",
    feedback: "Light because the letter before الله (مِ) has a Kasrah.",
  },
  {
    id: "rl-quran",
    phrase: "قُرْآنٌ",
    beforeTarget: "قُ",
    targetPart: "رْ",
    afterTarget: "آنٌ",
    targetType: "ra",
    answer: "heavy",
    feedback: "Heavy because Ra Sukoon comes after a Dammah (قُ).",
  },
];
