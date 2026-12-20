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
  setGroup: "noon" | "tanween" | "extra";
  triggerDisplay?: string;
  nextLetter: string;
  nextLetterName: string;
  exampleWord: string;
  answer: NoonRuleChoice;
  feedback: string;
}

export type MeemRuleChoice = "hide" | "merge" | "clear";

export interface MeemPracticeItem {
  id: string;
  setGroup: "core" | "extra";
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
  setGroup: "core" | "extra";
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
  setGroup: "core" | "extra";
  phrase: string;
  beforeTarget: string;
  targetPart: string;
  afterTarget: string;
  targetType: "ra" | "allah" | "lam";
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
  // Set 1: Quiet Noon (نْ)
  {
    id: "noon-baa",
    setGroup: "noon",
    triggerDisplay: "نْ",
    nextLetter: "ب",
    nextLetterName: "Baa",
    exampleWord: "مِنْ بَعْدِ",
    answer: "iqlab",
    feedback: "Change (Iqlab): ب turns the quiet Noon into a soft 'M' with nasal hold.",
  },
  {
    id: "noon-ayn",
    setGroup: "noon",
    triggerDisplay: "نْ",
    nextLetter: "ع",
    nextLetterName: "Ayn",
    exampleWord: "مِنْ عِلْمٍ",
    answer: "izhar",
    feedback: "Clear (Izhar): ع is a throat letter, so read the 'N' clearly.",
  },
  {
    id: "noon-yaa",
    setGroup: "noon",
    triggerDisplay: "نْ",
    nextLetter: "ي",
    nextLetterName: "Yaa",
    exampleWord: "مَنْ يَعْمَلْ",
    answer: "idgham",
    feedback: "Merge (Idgham): ي merges the 'N' into Yaa with a nasal sound.",
  },
  {
    id: "noon-qaaf",
    setGroup: "noon",
    triggerDisplay: "نْ",
    nextLetter: "ق",
    nextLetterName: "Qaaf",
    exampleWord: "مِنْ قَبْلِ",
    answer: "ikhfa",
    feedback: "Hide (Ikhfa): ق hides the 'N' with a soft 2-count nasal hold.",
  },
  {
    id: "noon-ra",
    setGroup: "noon",
    triggerDisplay: "نْ",
    nextLetter: "ر",
    nextLetterName: "Ra",
    exampleWord: "مِنْ رَبِّهِمْ",
    answer: "idgham",
    feedback: "Merge (Idgham): ر merges the 'N' smoothly without nasal sound.",
  },
  // Set 2: Tanween (ً ٍ ٌ)
  {
    id: "tanween-haa",
    setGroup: "tanween",
    triggerDisplay: "مٌ",
    nextLetter: "ح",
    nextLetterName: "Haa",
    exampleWord: "عَلِيمٌ حَكِيمٌ",
    answer: "izhar",
    feedback: "Clear (Izhar): ح is a throat letter right after Tanween, so read the 'N' clearly.",
  },
  {
    id: "tanween-ra",
    setGroup: "tanween",
    triggerDisplay: "رٌ",
    nextLetter: "ر",
    nextLetterName: "Ra",
    exampleWord: "غَفُورٌ رَّحِيمٌ",
    answer: "idgham",
    feedback: "Merge (Idgham): ر merges the Tanween smoothly without nasal sound.",
  },
  {
    id: "tanween-baa",
    setGroup: "tanween",
    triggerDisplay: "عٌۢ",
    nextLetter: "ب",
    nextLetterName: "Baa",
    exampleWord: "سَمِيعٌۢ بَصِيرٌ",
    answer: "iqlab",
    feedback: "Change (Iqlab): ب turns the Tanween 'N' into a soft 'M' with nasal hold.",
  },
  {
    id: "tanween-qaaf",
    setGroup: "tanween",
    triggerDisplay: "ءٍ",
    nextLetter: "ق",
    nextLetterName: "Qaaf",
    exampleWord: "شَيْءٍ قَدِيرٌ",
    answer: "ikhfa",
    feedback: "Hide (Ikhfa): ق hides the Tanween with a soft 2-count nasal hold.",
  },
  {
    id: "tanween-meem",
    setGroup: "tanween",
    triggerDisplay: "بًا",
    nextLetter: "م",
    nextLetterName: "Meem",
    exampleWord: "كِتَابًا مَّرْقُومًا",
    answer: "idgham",
    feedback: "Merge (Idgham): م merges the Tanween into Meem with a nasal sound.",
  },
  // Set 3: More Mixed Examples
  {
    id: "noon-khaa",
    setGroup: "extra",
    triggerDisplay: "نْ",
    nextLetter: "خ",
    nextLetterName: "Khaa",
    exampleWord: "مِنْ خَوْفٍ",
    answer: "izhar",
    feedback: "Clear (Izhar): خ is a throat letter, so read the 'N' clearly.",
  },
  {
    id: "noon-laam",
    setGroup: "extra",
    triggerDisplay: "نْ",
    nextLetter: "ل",
    nextLetterName: "Laam",
    exampleWord: "مِنْ لَدُنْهُ",
    answer: "idgham",
    feedback: "Merge (Idgham): ل merges the 'N' cleanly without any nasal sound.",
  },
  {
    id: "noon-faa",
    setGroup: "extra",
    triggerDisplay: "نْ",
    nextLetter: "ف",
    nextLetterName: "Faa",
    exampleWord: "أَنْفُسَهُمْ",
    answer: "ikhfa",
    feedback: "Hide (Ikhfa): ف is an Ikhfa letter, so hide the 'N' with a soft nasal hold.",
  },
  {
    id: "noon-hamzah",
    setGroup: "extra",
    triggerDisplay: "نْ",
    nextLetter: "ء",
    nextLetterName: "Hamzah",
    exampleWord: "مَنْ آمَنَ",
    answer: "izhar",
    feedback: "Clear (Izhar): Hamzah (آ / أ) is a throat letter, so read 'N' clearly.",
  },
  {
    id: "noon-taa",
    setGroup: "extra",
    triggerDisplay: "نْ",
    nextLetter: "ت",
    nextLetterName: "Taa",
    exampleWord: "يَنْتَهُونَ",
    answer: "ikhfa",
    feedback: "Hide (Ikhfa): ت hides the 'N' with a soft 2-count nasal hold.",
  },
];

export const MEEM_PRACTICE_ITEMS: MeemPracticeItem[] = [
  // Set 1: Core Phrases
  {
    id: "meem-baa",
    setGroup: "core",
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
    setGroup: "core",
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
    setGroup: "core",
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
    setGroup: "core",
    phrase: "عَلَيْهِمْ وَلَا",
    beforeMeem: "عَلَيْهِ",
    meemText: "مْ",
    afterMeemHighlight: "وَ",
    afterMeemBaseLetter: "و",
    restOfPhrase: "لَا",
    answer: "clear",
    feedback: "Read Clear (Izhar Shafawi): before و, read the Meem clearly without hiding or merging.",
  },
  // Set 2: More Phrases
  {
    id: "meem-baa-allah",
    setGroup: "extra",
    phrase: "يَعْتَصِمْ بِاللَّهِ",
    beforeMeem: "يَعْتَصِ",
    meemText: "مْ",
    afterMeemHighlight: "بِ",
    afterMeemBaseLetter: "ب",
    restOfPhrase: "اللَّهِ",
    answer: "hide",
    feedback: "Hide (Ikhfa Shafawi): مْ is followed by ب, so hide it with a soft nasal hold.",
  },
  {
    id: "meem-meem-maa",
    setGroup: "extra",
    phrase: "لَكُمْ مَا",
    beforeMeem: "لَكُ",
    meemText: "مْ",
    afterMeemHighlight: "مَ",
    afterMeemBaseLetter: "م",
    restOfPhrase: "ا",
    answer: "merge",
    feedback: "Merge (Idgham Shafawi): مْ meets م, so merge them into one held Meem.",
  },
  {
    id: "meem-faa",
    setGroup: "extra",
    phrase: "هُمْ فِيهَا",
    beforeMeem: "هُ",
    meemText: "مْ",
    afterMeemHighlight: "فِ",
    afterMeemBaseLetter: "ف",
    restOfPhrase: "يهَا",
    answer: "clear",
    feedback: "Read Clear (Izhar Shafawi): keep مْ crisp and clear before ف (do not hide it!).",
  },
  {
    id: "meem-daal",
    setGroup: "extra",
    phrase: "لَكُمْ دِينُكُمْ",
    beforeMeem: "لَكُ",
    meemText: "مْ",
    afterMeemHighlight: "دِ",
    afterMeemBaseLetter: "د",
    restOfPhrase: "ينُكُمْ",
    answer: "clear",
    feedback: "Read Clear (Izhar Shafawi): د is not ب or م, so pronounce the Meem clearly.",
  },
];

export const HAMZATUL_WASL_PRACTICE_ITEMS: WaslPracticeItem[] = [
  // Set 1: Core Words
  {
    id: "wasl-udkhulu",
    setGroup: "core",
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
    setGroup: "core",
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
    setGroup: "core",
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
    setGroup: "core",
    word: "ٱفْتَحْ",
    prefixPart: "ٱفْ",
    highlightedPart: "تَ",
    restPart: "حْ",
    readingHint: "3rd letter has Fathah (َ)",
    isAlNoun: false,
    answer: "i",
    feedback: "Start with i (ِ) — Iftah, because verbs with Fathah on the 3rd letter start with Kasrah.",
  },
  // Set 2: More Verbs & Nouns
  {
    id: "wasl-usjudu",
    setGroup: "extra",
    word: "ٱسْجُدُوا",
    prefixPart: "ٱسْ",
    highlightedPart: "جُ",
    restPart: "دُوا",
    readingHint: "3rd letter has Dammah (ُ)",
    isAlNoun: false,
    answer: "u",
    feedback: "Start with u (ُ) — Usjudu, because the 3rd letter (جُ) has a Dammah.",
  },
  {
    id: "wasl-iqra",
    setGroup: "extra",
    word: "ٱقْرَأْ",
    prefixPart: "ٱقْ",
    highlightedPart: "رَ",
    restPart: "أْ",
    readingHint: "3rd letter has Fathah (َ)",
    isAlNoun: false,
    answer: "i",
    feedback: "Start with i (ِ) — Iqra', because verbs with Fathah on the 3rd letter start with Kasrah.",
  },
  {
    id: "wasl-arrahman",
    setGroup: "extra",
    word: "ٱلرَّحْمَٰنِ",
    prefixPart: "ٱ",
    highlightedPart: "لرَّ",
    restPart: "حْمَٰنِ",
    readingHint: "Starts with ال (Al-)",
    isAlNoun: true,
    answer: "a",
    feedback: "Start with a (َ) — Ar-Rahmani, because nouns starting with ال always take Fathah.",
  },
  {
    id: "wasl-istaghfiru",
    setGroup: "extra",
    word: "ٱسْتَغْفِرُوا",
    prefixPart: "ٱسْ",
    highlightedPart: "تَ",
    restPart: "غْفِرُوا",
    readingHint: "3rd letter has Fathah (َ)",
    isAlNoun: false,
    answer: "i",
    feedback: "Start with i (ِ) — Istaghfiru, because the 3rd letter (تَ) has Fathah.",
  },
];

export const RA_LAM_PRACTICE_ITEMS: RaLamPracticeItem[] = [
  // Set 1: Starter Mix
  {
    id: "rl-rabbana",
    setGroup: "core",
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
    setGroup: "core",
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
    setGroup: "core",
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
    setGroup: "core",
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
    setGroup: "core",
    phrase: "قُرْآنٌ",
    beforeTarget: "قُ",
    targetPart: "رْ",
    afterTarget: "آنٌ",
    targetType: "ra",
    answer: "heavy",
    feedback: "Heavy because Ra Sukoon comes after a Dammah (قُ).",
  },
  // Set 2: More Ra & Lam Cases
  {
    id: "rl-khayr",
    setGroup: "extra",
    phrase: "خَيْرْ",
    beforeTarget: "خَيْ",
    targetPart: "رْ",
    afterTarget: "",
    targetType: "ra",
    answer: "light",
    feedback: "Light because stopping on Ra (رْ) right after a quiet Yaa (يْ) makes it Light.",
  },
  {
    id: "rl-rasulullah",
    setGroup: "extra",
    phrase: "رَسُولُ اللهِ",
    beforeTarget: "رَسُولُ ",
    targetPart: "اللهِ",
    afterTarget: "",
    targetType: "allah",
    answer: "heavy",
    feedback: "Heavy because the letter before الله (لُ) has a Dammah.",
  },
  {
    id: "rl-barqun",
    setGroup: "extra",
    phrase: "بَرْقٌ",
    beforeTarget: "بَ",
    targetPart: "رْ",
    afterTarget: "قٌ",
    targetType: "ra",
    answer: "heavy",
    feedback: "Heavy because Ra Sukoon comes after a Fathah (بَ).",
  },
  {
    id: "rl-rizqan",
    setGroup: "extra",
    phrase: "رِزْقًا",
    beforeTarget: "",
    targetPart: "رِ",
    afterTarget: "زْقًا",
    targetType: "ra",
    answer: "light",
    feedback: "Light because Ra directly has a Kasrah (رِ).",
  },
  {
    id: "rl-lakum",
    setGroup: "extra",
    phrase: "لَكُمْ",
    beforeTarget: "",
    targetPart: "لَ",
    afterTarget: "كُمْ",
    targetType: "lam",
    answer: "light",
    feedback: "Light — every Lam outside the Name of Allah is always Light.",
  },
];
