// ----------------------------------------------------------------------------
// 0. BIOLOGICAL PALATE CONSTANTS
// ----------------------------------------------------------------------------
export const BIO_HARD_PALATE_RATIO = 0.673;
export const BIO_ALVEOLAR_SHELF_U = 0.165; // 11.1% of Total Palate length

// ----------------------------------------------------------------------------
// 1. GEAR CONTROLLER DEFINITIONS
// ----------------------------------------------------------------------------
export interface GearDef {
  key: string;
  en: string;
  ar: string;
  min: number;
  max: number;
  step: number;
  unit: string;
  color: string;
}

export const GEAR_DEFINITIONS: GearDef[] = [
  { key: 'jawOpen', en: 'Lower Jaw Opening (الفك السفلي)', ar: 'فتح الفك السفلي', min: 0, max: 100, step: 5, unit: '%', color: '#10b981' },
  { key: 'tipElevation', en: 'Tongue Tip Height (ارتفاع طرف اللسان)', ar: 'ارتفاع طرف اللسان', min: -45, max: 100, step: 5, unit: '%', color: '#3b82f6' },
  { key: 'tipForward', en: 'Tongue Tip Advance (تقدم طرف اللسان)', ar: 'تقدم طرف اللسان', min: -60, max: 80, step: 5, unit: '%', color: '#06b6d4' },
  { key: 'backIstila', en: 'Deep Tongue Root (أقصى اللسان)', ar: 'أقصى اللسان (استعلاء)', min: 0, max: 100, step: 5, unit: '%', color: '#f59e0b' },
  { key: 'middleArch', en: 'Middle Blade Arch (وسط اللسان)', ar: 'وسط اللسان (ج/ش/ي)', min: -35, max: 100, step: 5, unit: '%', color: '#8b5cf6' },
  { key: 'lateralSpread', en: 'Lateral Molar Contact (حافتا اللسان)', ar: 'تمدد حافتي اللسان', min: 0, max: 100, step: 5, unit: '%', color: '#ec4899' },
  { key: 'greenPointPos', en: 'Makhraj Marker Pos (علامة المخرج)', ar: 'موقع علامة المخرج', min: 0, max: 100, step: 2, unit: '%', color: '#22c55e' },
  { key: 'upperOpacity', en: 'Upper Teeth Opacity (شفافية الأسنان)', ar: 'شفافية الأسنان العليا', min: 0, max: 100, step: 5, unit: '%', color: '#f43f5e' }
];

// ----------------------------------------------------------------------------
// 2. 22 ORAL LETTERS PRESETS IN MAKHRAJ ORDER: FROM QAAF (ق) TO WAW (و)
// ----------------------------------------------------------------------------
export interface LetterPreset {
  id: string;
  tag: string;
  letter: string;
  sukoonText: string;
  isHeavy: boolean;
  dorsalMode: string;
  showLips?: boolean;
  lipMode?: string;
  phoneticSound: string;
  en: {
    title: string;
    category: string;
    zoneLabel: string;
    desc: string;
    sifah: string;
  };
  ar: {
    title: string;
    category: string;
    zoneLabel: string;
    desc: string;
    sifah: string;
  };
  ml?: {
    title: string;
    category: string;
    zoneLabel: string;
    desc: string;
    sifah: string;
  };
  isThroat?: boolean;
  throatFloor?: 'aqsa' | 'wasat' | 'adna';
  throatTwinId?: string;
  practiceGuide?: {
    en: string;
    ar: string;
    ml: string;
  };
  twinSummary?: {
    en: string;
    ar: string;
    ml: string;
  };
  gears: Record<string, number>;
  greenCoords: { x: number; y: number; z: number; rx: number };
}

export const LETTER_PRESETS: LetterPreset[] = [
  // ==========================================================================
  // AL-HALQ (الحلق - THE 6 THROAT LETTERS IN ANATOMICAL ORDER: BOTTOM -> TOP)
  // ==========================================================================

  // 1. Hamzah (ء) - Station 1: Bottom Throat (أقصى الحلق)
  {
    id: 'hamzah',
    tag: 'Hamzah (ء)',
    letter: 'ء',
    sukoonText: 'ءْ',
    isHeavy: false,
    dorsalMode: 'normal',
    phoneticSound: 'أَءْ',
    isThroat: true,
    throatFloor: 'aqsa',
    throatTwinId: 'haa_light',
    practiceGuide: {
      en: 'Say “أَءْ”. Listen for the sudden stop after the opening vowel. Watch the vocal folds close.',
      ar: 'انطق (أَءْ). لاحظ توقّف الصوت بعد الفتحة وشاهد انطباق الوترين الصوتيين.',
      ml: '“أَءْ” എന്ന് പറയൂ. ഫത്‌ഹയ്ക്ക് ശേഷം ശബ്ദം പെട്ടെന്ന് നിൽക്കുന്നത് കേൾക്കൂ. സ്വരതന്തികൾ അടയുന്നത് ശ്രദ്ധിക്കൂ.'
    },
    twinSummary: {
      en: 'Gate 100% Shut (قفل تام بلا نَفَس)',
      ar: 'قفل تام للأوتار (انحباس الصوت والنفس)',
      ml: 'ശബ്ദവാതിൽ പൂർണ്ണമായി അടയുന്നു'
    },
    en: {
      title: 'Makhraj of Hamzah (ء / أ)',
      category: 'Halqiyyah (Throat)',
      zoneLabel: 'Bottom of Throat',
      desc: 'Halqiyyah — Bottom of the throat (deepest part).',
      sifah: 'Light • Complete Stop (شدة وجهر)'
    },
    ar: {
      title: 'مخرج حرف الهمزة (ء / أ)',
      category: 'حلقية',
      zoneLabel: 'أقصى الحلق (أسفله)',
      desc: 'حلقية — أقصى الحلق (أسفله).',
      sifah: 'مرقق (شدة وجهر)'
    },
    ml: {
      title: 'ഹംസ (ء / أ)',
      category: 'ഹൽഖിയ്യത്ത് (حلقية)',
      zoneLabel: 'ഹൽഖിന്റെ താഴെ അറ്റം',
      desc: 'ഹൽഖിയ്യത്ത് (حلقية) — ഹൽഖിന്റെ താഴെ അറ്റം.',
      sifah: 'ശിദ്ദത്ത്, ജഹ്ർ'
    },
    gears: { jawOpen: 32, tipElevation: -22, tipForward: -10, backIstila: 0, middleArch: 0, lateralSpread: 0, greenPointPos: 0, upperOpacity: 56, vocalCordsConstriction: 100, epiglottisTilt: 0, throatStation: 1 },
    greenCoords: { x: 0.0, y: -0.68, z: -0.60, rx: 0.0 }
  },
  // 2. Haa (هـ) - Station 1: Bottom Throat (أقصى الحلق)
  {
    id: 'haa_light',
    tag: 'Haa (هـ)',
    letter: 'ه',
    sukoonText: 'هْ',
    isHeavy: false,
    dorsalMode: 'normal',
    phoneticSound: 'أَهْ',
    isThroat: true,
    throatFloor: 'aqsa',
    throatTwinId: 'hamzah',
    practiceGuide: {
      en: 'Say “أَهْ”. Watch the vocal folds open. Listen for the soft sound of breath after the vowel.',
      ar: 'انطق (أَهْ). شاهد تباعد الوترين الصوتيين واستمع إلى صوت النَّفَس الخفيف بعد الفتحة.',
      ml: '“أَهْ” എന്ന് പറയൂ. സ്വരതന്തികൾ അകലുന്നത് ശ്രദ്ധിക്കൂ. ഫത്‌ഹയ്ക്ക് ശേഷം ശ്വാസത്തിന്റെ നേരിയ ശബ്ദം കേൾക്കൂ.'
    },
    twinSummary: {
      en: 'Gate Slightly Open (جريان النفس الدافئ)',
      ar: 'انفتاح جزئي للأوتار وجريان النفس',
      ml: 'ശബ്ദവാതിൽ തുറന്ന് ശ്വാസം ഒഴുകുന്നു'
    },
    en: {
      title: 'Makhraj of Haa (هـ)',
      category: 'Halqiyyah (Throat)',
      zoneLabel: 'Bottom of Throat',
      desc: 'Halqiyyah — Bottom of the throat (deepest part).',
      sifah: 'Light • Continuous breathy sound (همس ورخاوة)'
    },
    ar: {
      title: 'مخرج حرف الهاء (هـ)',
      category: 'حلقية',
      zoneLabel: 'أقصى الحلق (أسفله)',
      desc: 'حلقية — أقصى الحلق (أسفله).',
      sifah: 'مرقق (همس ورخاوة وخفاء)'
    },
    ml: {
      title: 'ഹാ (هـ)',
      category: 'ഹൽഖിയ്യത്ത് (حلقية)',
      zoneLabel: 'ഹൽഖിന്റെ താഴെ അറ്റം',
      desc: 'ഹൽഖിയ്യത്ത് (حلقية) — ഹൽഖിന്റെ താഴെ അറ്റം.',
      sifah: 'ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 34, tipElevation: -22, tipForward: -10, backIstila: 0, middleArch: 0, lateralSpread: 0, greenPointPos: 0, upperOpacity: 56, vocalCordsConstriction: 40, epiglottisTilt: 0, throatStation: 1 },
    greenCoords: { x: 0.0, y: -0.68, z: -0.60, rx: 0.0 }
  },
  // 3. 'Ayn (ع) - Station 2: Middle Throat (وسط الحلق)
  {
    id: 'ayn',
    tag: 'Ayn (ع)',
    letter: 'ع',
    sukoonText: 'عْ',
    isHeavy: false,
    dorsalMode: 'normal',
    phoneticSound: 'أَعْ',
    isThroat: true,
    throatFloor: 'wasat',
    throatTwinId: 'haa_pharyngeal',
    practiceGuide: {
      en: 'Say “أَعْ” gently. Watch the tongue root draw back and narrow the middle of the throat. Listen for the voice.',
      ar: 'انطق (أَعْ) برفق. لاحظ كيف يتراجع جذر اللسان فيضيق وسط الحلق. استمع إلى صوت العين المجهور.',
      ml: '“أَعْ” എന്ന് പതുക്കെ പറയൂ. നാവിന്റെ വേര് പിന്നോട്ട് നീങ്ങി തൊണ്ടയുടെ നടുഭാഗം ഇടുങ്ങുന്നത് നോക്കൂ. ശബ്ദത്തിലെ വിറയൽ ശ്രദ്ധിക്കൂ.'
    },
    twinSummary: {
      en: 'Narrowing with voice (جهر وتوسط)',
      ar: 'رجوع لسان المزمار مع جهر الصوت',
      ml: 'തൊണ്ട ഇടുങ്ങുന്നു, സ്വരതന്തികൾ വിറയ്ക്കുന്നു'
    },
    en: {
      title: 'Makhraj of Ayn (ع)',
      category: 'Halqiyyah (Throat)',
      zoneLabel: 'Middle of Throat',
      desc: 'Halqiyyah — Middle of the throat.',
      sifah: 'Light • Voiced Squeeze (جهر وتوسط)'
    },
    ar: {
      title: 'مخرج حرف العين (ع)',
      category: 'حلقية',
      zoneLabel: 'وسط الحلق',
      desc: 'حلقية — وسط الحلق.',
      sifah: 'مرقق (جهر وتوسط)'
    },
    ml: {
      title: 'ഐൻ (ع)',
      category: 'ഹൽഖിയ്യത്ത് (حلقية)',
      zoneLabel: 'ഹൽഖിന്റെ മധ്യം',
      desc: 'ഹൽഖിയ്യത്ത് (حلقية) — ഹൽഖിന്റെ മധ്യം.',
      sifah: 'തവസ്സുത്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 28, tipElevation: -20, tipForward: -10, backIstila: 15, middleArch: 0, lateralSpread: 0, greenPointPos: 0, upperOpacity: 56, vocalCordsConstriction: 65, epiglottisTilt: 85, throatStation: 2 },
    greenCoords: { x: 0.0, y: -0.38, z: -0.56, rx: 0.2 }
  },
  // 4. Haa Pharyngeal (ح) - Station 2: Middle Throat (وسط الحلق)
  {
    id: 'haa_pharyngeal',
    tag: 'Haa (ح)',
    letter: 'ح',
    sukoonText: 'حْ',
    isHeavy: false,
    dorsalMode: 'normal',
    phoneticSound: 'أَحْ',
    isThroat: true,
    throatFloor: 'wasat',
    throatTwinId: 'ayn',
    practiceGuide: {
      en: 'Compare “أَحْ” with “أَعْ”. Both narrow the middle of the throat. Listen for the breath in ح.',
      ar: 'قارن بين (أَحْ) و(أَعْ). يضيق وسط الحلق في الحرفين. استمع إلى جريان النَّفَس في الحاء.',
      ml: '“أَحْ”, “أَعْ” എന്നിവ താരതമ്യം ചെയ്യൂ. രണ്ടിലും തൊണ്ടയുടെ നടുഭാഗം ഇടുങ്ങുന്നു. ح യിൽ ശ്വാസം ഒഴുകുന്നത് ശ്രദ്ധിക്കൂ.'
    },
    twinSummary: {
      en: 'Narrowing with breath (همس ورخاوة)',
      ar: 'تضيق لطيف مع جريان النفس بلا اهتزاز',
      ml: 'തൊണ്ട ഇടുങ്ങുന്നു, ശ്വാസം ഒഴുകുന്നു'
    },
    en: {
      title: 'Makhraj of Haa (ح)',
      category: 'Halqiyyah (Throat)',
      zoneLabel: 'Middle of Throat',
      desc: 'Halqiyyah — Middle of the throat.',
      sifah: 'Light • Smooth Whisper (همس ورخاوة)'
    },
    ar: {
      title: 'مخرج حرف الحاء (ح)',
      category: 'حلقية',
      zoneLabel: 'وسط الحلق',
      desc: 'حلقية — وسط الحلق.',
      sifah: 'مرقق (همس ورخاوة)'
    },
    ml: {
      title: 'ഹാഅ് (ح)',
      category: 'ഹൽഖിയ്യത്ത് (حلقية)',
      zoneLabel: 'ഹൽഖിന്റെ മധ്യം',
      desc: 'ഹൽഖിയ്യത്ത് (حلقية) — ഹൽഖിന്റെ മധ്യം.',
      sifah: 'ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 28, tipElevation: -20, tipForward: -10, backIstila: 12, middleArch: 0, lateralSpread: 0, greenPointPos: 0, upperOpacity: 56, vocalCordsConstriction: 25, epiglottisTilt: 72, throatStation: 2 },
    greenCoords: { x: 0.0, y: -0.38, z: -0.56, rx: 0.2 }
  },
  // 5. Ghayn (غ) - Station 3: Top Throat (أدنى الحلق)
  {
    id: 'ghayn',
    tag: 'Ghayn (غ)',
    letter: 'غ',
    sukoonText: 'غْ',
    isHeavy: true,
    dorsalMode: 'uvular_fricative',
    phoneticSound: 'أَغْ',
    isThroat: true,
    throatFloor: 'adna',
    throatTwinId: 'khaa',
    practiceGuide: {
      en: 'Say “أَغْ”. Watch the back of the tongue rise. A small gap stays open near the top of the throat. Listen for the voiced sound.',
      ar: 'انطق (أَغْ). لاحظ ارتفاع أقصى اللسان وبقاء فرجة ضيقة في أدنى الحلق. استمع إلى صوت الغين المجهور.',
      ml: '“أَغْ” എന്ന് പറയൂ. നാവിന്റെ പിൻഭാഗം ഉയരുമ്പോഴും തൊണ്ടയുടെ മുകൾഭാഗത്ത് ചെറിയ വിടവ് കാണാം. ശബ്ദത്തിലെ വിറയൽ ശ്രദ്ധിക്കൂ.'
    },
    twinSummary: {
      en: 'Voiced Vibration + Heavy (جهر + تفخيم)',
      ar: 'استعلاء اللسان مع اهتزاز مجهور وتفخيم',
      ml: 'കനത്ത ശബ്ദവും നാവിന്റെ ഉയർച്ചയും'
    },
    en: {
      title: 'Makhraj of Ghayn (غ)',
      category: 'Halqiyyah (Throat)',
      zoneLabel: 'Top of Throat',
      desc: 'Halqiyyah — Top of the throat (closest to mouth).',
      sifah: 'Heavy • Voiced Resonance (استعلاء وجهر ورخاوة)'
    },
    ar: {
      title: 'مخرج حرف الغين (غ)',
      category: 'حلقية',
      zoneLabel: 'أدنى الحلق (أعلاه)',
      desc: 'حلقية — أدنى الحلق (أعلاه).',
      sifah: 'مفخم (استعلاء ورخاوة وجهر)'
    },
    ml: {
      title: 'ഗൈൻ (غ)',
      category: 'ഹൽഖിയ്യത്ത് (حلقية)',
      zoneLabel: 'ഹൽഖിന്റെ മേലെ അറ്റം',
      desc: 'ഹൽഖിയ്യത്ത് (حلقية) — ഹൽഖിന്റെ മേലെ അറ്റം.',
      sifah: 'രിഖ്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 25, tipElevation: -24, tipForward: -12, backIstila: 92, middleArch: 10, lateralSpread: 20, greenPointPos: 90, upperOpacity: 56, vocalCordsConstriction: 60, epiglottisTilt: 20, throatStation: 3 },
    greenCoords: { x: 0.0, y: -0.16, z: -0.46, rx: 0.3 }
  },
  // 6. Khaa (خ) - Station 3: Top Throat (أدنى الحلق)
  {
    id: 'khaa',
    tag: 'Khaa (خ)',
    letter: 'خ',
    sukoonText: 'خْ',
    isHeavy: true,
    dorsalMode: 'uvular_fricative',
    phoneticSound: 'أَخْ',
    isThroat: true,
    throatFloor: 'adna',
    throatTwinId: 'ghayn',
    practiceGuide: {
      en: 'Compare “أَخْ” with “أَغْ”. Watch the narrow gap near the top of the throat. Listen for the breath passing through it in خ.',
      ar: 'قارن بين (أَخْ) و(أَغْ). لاحظ الفرجة الضيقة في أدنى الحلق واستمع إلى جريان النَّفَس منها في الخاء.',
      ml: '“أَخْ”, “أَغْ” എന്നിവ താരതമ്യം ചെയ്യൂ. തൊണ്ടയുടെ മുകൾഭാഗത്തെ ചെറിയ വിടവ് നോക്കൂ. خ യിൽ അതിലൂടെ ശ്വാസം ഒഴുകുന്നത് ശ്രദ്ധിക്കൂ.'
    },
    twinSummary: {
      en: 'Unvoiced Air Scrape + Heavy (همس + تفخيم)',
      ar: 'احتكاك خشن للنفس مع استعلاء وتفخيم',
      ml: 'പരുക്കൻ ശ്വാസ ഉരസലും കനവും'
    },
    en: {
      title: 'Makhraj of Khaa (خ)',
      category: 'Halqiyyah (Throat)',
      zoneLabel: 'Top of Throat',
      desc: 'Halqiyyah — Top of the throat (closest to mouth).',
      sifah: 'Heavy • Raspy Breath Scrape (استعلاء وهمس ورخاوة)'
    },
    ar: {
      title: 'مخرج حرف الخاء (خ)',
      category: 'حلقية',
      zoneLabel: 'أدنى الحلق (أعلاه)',
      desc: 'حلقية — أدنى الحلق (أعلاه).',
      sifah: 'مفخم (استعلاء وهمس ورخاوة)'
    },
    ml: {
      title: 'ഖാഅ് (خ)',
      category: 'ഹൽഖിയ്യത്ത് (حلقية)',
      zoneLabel: 'ഹൽഖിന്റെ മേലെ അറ്റം',
      desc: 'ഹൽഖിയ്യത്ത് (حلقية) — ഹൽഖിന്റെ മേലെ അറ്റം.',
      sifah: 'ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 25, tipElevation: -24, tipForward: -12, backIstila: 94, middleArch: 10, lateralSpread: 20, greenPointPos: 90, upperOpacity: 56, vocalCordsConstriction: 20, epiglottisTilt: 20, throatStation: 3 },
    greenCoords: { x: 0.0, y: -0.16, z: -0.46, rx: 0.3 }
  },

  // ==========================================================================
  // AL-LISAAN & ASH-SHAFATAAN (اللسان والشفتان - 22 ORAL & LIP LETTERS)
  // ==========================================================================

  // 1. Qaaf (ق) - Deep Tongue Root
  {
    id: 'qaaf',
    tag: 'Qaaf (ق)',
    letter: 'ق',
    sukoonText: 'قْ',
    isHeavy: true,
    dorsalMode: 'qaaf_posterior',
    phoneticSound: 'أَقْ',
    en: {
      title: 'Makhraj of Qaaf (ق)',
      category: 'Lahwiyyah (Uvular)',
      zoneLabel: 'Deep Tongue Root & Upper Palate',
      desc: 'Lahwiyyah — Deep root of the tongue and upper soft palate.',
      sifah: 'Heavy (Echoing)'
    },
    ar: {
      title: 'مخرج حرف القاف (ق)',
      category: 'لهوية',
      zoneLabel: 'أصل اللسان والحنك الأعلى',
      desc: 'لهوية — أصل اللسان مع الحنك الأعلى.',
      sifah: 'مفخم (استعلاء وقلقلة)'
    },
    ml: {
      title: 'ഖാഫ് (ق)',
      category: 'ലഹവിയ്യത്ത് (لهوية)',
      zoneLabel: 'നാവിന്റെ മുരടും മേലെ അണ്ണാക്കും',
      desc: 'ലഹവിയ്യത്ത് (لهوية) — നാവിന്റെ മുരടും മേലെ അണ്ണാക്കും.',
      sifah: 'ശിദ്ദത്ത്, ജഹ്ർ'
    },
    gears: { jawOpen: 26, tipElevation: -26, tipForward: -15, backIstila: 98, middleArch: 12, lateralSpread: 30, greenPointPos: 88, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.365, z: -0.39, rx: 0.36 }
  },
  // 2. Kaaf (ك)
  {
    id: 'kaaf',
    tag: 'Kaaf (ك)',
    letter: 'ك',
    sukoonText: 'كْ',
    isHeavy: false,
    dorsalMode: 'kaaf_velar',
    phoneticSound: 'أَكْ',
    en: {
      title: 'Makhraj of Kaaf (ك)',
      category: 'Lahwiyyah (Uvular)',
      zoneLabel: 'Below Qaaf Towards Mouth',
      desc: 'Lahwiyyah — Just below the position of Qaaf, closer to the mouth.',
      sifah: 'Light (Whisper)'
    },
    ar: {
      title: 'مخرج حرف الكاف (ك)',
      category: 'لهوية',
      zoneLabel: 'أسفل من القاف قليلاً',
      desc: 'لهوية — أسفل مخرج القاف قليلاً باتجاه الفم.',
      sifah: 'مرقق (استفال وهمس)'
    },
    ml: {
      title: 'കാഫ് (ك)',
      category: 'ലഹവിയ്യത്ത് (لهوية)',
      zoneLabel: 'ഖാഫോടടുത്ത അൽപ്പം താഴെ',
      desc: 'ലഹവിയ്യത്ത് (لهوية) — ഖാഫോടടുത്ത അൽപ്പം താഴെ.',
      sifah: 'ശിദ്ദത്ത്, ഹംസ്'
    },
    gears: { jawOpen: 25, tipElevation: -25, tipForward: -10, backIstila: 90, middleArch: 48, lateralSpread: 25, greenPointPos: 72, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.41, z: -0.145, rx: 0.13 }
  },
  // 3. Jeem (ج)
  {
    id: 'jeem',
    tag: 'Jeem (ج)',
    letter: 'ج',
    sukoonText: 'جْ',
    isHeavy: false,
    dorsalMode: 'jeem_touch',
    phoneticSound: 'أَجْ',
    en: {
      title: 'Makhraj of Jeem (ج)',
      category: 'Shajariyyah (Middle Tongue)',
      zoneLabel: 'Middle of Tongue & Palate',
      desc: 'The middle of the tongue meets the hard palate just behind the gum ridge. It closes the passage briefly, then releases for qalqalah.',
      sifah: 'Light (Echoing)'
    },
    ar: {
      title: 'مخرج حرف الجيم (ج)',
      category: 'شجرية',
      zoneLabel: 'وسط اللسان والحنك الأعلى',
      desc: 'يلتصق وسط اللسان بالحنك الصلب خلف اللثة، فينغلق المخرج لحظةً ثم ينفتح للقلقلة.',
      sifah: 'مرقق (شدة وقلقلة)'
    },
    ml: {
      title: 'ജീം (ج)',
      category: 'ശജരിയ്യത്ത് (شجرية)',
      zoneLabel: 'നാവിന്റെ മധ്യവും അണ്ണാക്കും',
      desc: 'നാവിന്റെ നടുഭാഗം മോണയ്ക്കു തൊട്ടുപിന്നിലെ കട്ടിയുള്ള അണ്ണാക്കിൽ തൊടുന്നു. വഴി അൽപനേരം അടഞ്ഞ ശേഷം നാവ് വിട്ടുമാറുമ്പോൾ ഖൽഖല കേൾക്കാം.',
      sifah: 'ശിദ്ദത്ത്, ജഹ്ർ'
    },
    gears: { jawOpen: 24, tipElevation: 8, tipForward: 9, backIstila: 10, middleArch: 98, lateralSpread: 45, greenPointPos: 34, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.40, z: 0.60, rx: -0.36 }
  },
  // 4. Sheen (ش)
  {
    id: 'sheen',
    tag: 'Sheen (ش)',
    letter: 'ش',
    sukoonText: 'شْ',
    isHeavy: false,
    dorsalMode: 'middle_dome',
    phoneticSound: 'أَشْ',
    en: {
      title: 'Makhraj of Sheen (ش)',
      category: 'Shajariyyah (Middle Tongue)',
      zoneLabel: 'Middle of Tongue & Palate',
      desc: 'Raise the middle of the tongue a little farther back than for Jeem. Leave a narrow gap so the sound can spread.',
      sifah: 'Light (Diffusion)'
    },
    ar: {
      title: 'مخرج حرف الشين (ش)',
      category: 'شجرية',
      zoneLabel: 'وسط اللسان والحنك الأعلى',
      desc: 'يرتفع وسط اللسان خلف مخرج الجيم قليلًا، ويبقى فراغ ضيّق يتفشّى منه الصوت.',
      sifah: 'مرقق (تفشٍّ ورخاوة)'
    },
    ml: {
      title: 'ശീൻ (ش)',
      category: 'ശജരിയ്യത്ത് (شجرية)',
      zoneLabel: 'നാവിന്റെ മധ്യവും അണ്ണാക്കും',
      desc: 'ജീമിനെക്കാൾ അൽപം പിന്നിൽ നാവിന്റെ നടുഭാഗം ഉയർത്തുക. ശബ്ദം പരക്കാൻ ചെറിയൊരു വിടവ് വയ്ക്കുക.',
      sifah: 'തഫശ്ശീ, ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 24, tipElevation: -22, tipForward: -5, backIstila: 15, middleArch: 90, lateralSpread: 65, greenPointPos: 52, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.47, z: 0.38, rx: 0.11 }
  },
  // 5. Yaa (ي)
  {
    id: 'yaa_cons',
    tag: 'Yaa (ي)',
    letter: 'ي',
    sukoonText: 'يْ',
    isHeavy: false,
    dorsalMode: 'middle_dome',
    phoneticSound: 'أَيْ',
    en: {
      title: 'Makhraj of Non-Madd Yaa (ي)',
      category: 'Shajariyyah (Middle Tongue)',
      zoneLabel: 'Middle of Tongue & Palate',
      desc: 'Raise the middle of the tongue a little farther back than for Sheen. Keep the tip low and leave a wider gap for the sound.',
      sifah: 'Light (Soft)'
    },
    ar: {
      title: 'مخرج حرف الياء غير المدية (ي)',
      category: 'شجرية',
      zoneLabel: 'وسط اللسان والحنك الأعلى',
      desc: 'يرتفع وسط اللسان خلف مخرج الشين قليلًا، ويبقى طرفه منخفضًا مع فراغ أوسع لجريان الصوت.',
      sifah: 'مرقق (رخاوة ولين)'
    },
    ml: {
      title: 'യാഅ് (ي)',
      category: 'ശജരിയ്യത്ത് (شجرية)',
      zoneLabel: 'നാവിന്റെ മധ്യവും അണ്ണാക്കും',
      desc: 'മദ്ദല്ലാത്ത യാഇന് ശീനിനെക്കാൾ അൽപം പിന്നിൽ നാവിന്റെ നടുഭാഗം ഉയർത്തുക. നാവിൻതുമ്പ് താഴ്ത്തി ശബ്ദം ഒഴുകാൻ കുറച്ചുകൂടി വിടവ് നൽകുക.',
      sifah: 'രിഖ്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 24, tipElevation: -24, tipForward: -5, backIstila: 14, middleArch: 92, lateralSpread: 60, greenPointPos: 52, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.466, z: 0.14, rx: 0.13 }
  },
  // 6. Zad / Dhaad (ض)
  {
    id: 'dhaad',
    tag: 'Zad / Dhaad (ض)',
    letter: 'ض',
    sukoonText: 'ضْ',
    isHeavy: true,
    dorsalMode: 'dhaad_lateral',
    phoneticSound: 'أَضْ',
    en: {
      title: 'Makhraj of Zad / Dhaad (ض)',
      category: 'Dhirsiyyah (Molar)',
      zoneLabel: 'Tongue Edge & Upper Molars',
      desc: 'Dhirsiyyah — Side edge of the tongue and upper molars.',
      sifah: 'Heavy (Elongation)'
    },
    ar: {
      title: 'مخرج حرف الضاد (ض)',
      category: 'ضرسية',
      zoneLabel: 'حافة اللسان والأضراس العليا',
      desc: 'ضرسية — حافة اللسان مع الأضراس العليا.',
      sifah: 'مفخم (استعلاء واستطالة)'
    },
    ml: {
      title: 'ളാദ് (ض)',
      category: 'ളർസിയ്യത്ത് (ضرسية)',
      zoneLabel: 'നാവിന്റെ അരുവും മേലെ അണപ്പല്ലുകളും',
      desc: 'ളർസിയ്യത്ത് (ضرسية) — നാവിന്റെ അരുവും മേലെ അണപ്പല്ലുകളും. (ഇസ്തിത്വാലത്ത്: നാവിന്റെ അരിക് നീളത്തിൽ ശബ്ദം നീളൽ).',
      sifah: 'ഇസ്തിത്വാലത്ത്, രിഖ്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 22, tipElevation: 48, tipForward: 44, backIstila: 80, middleArch: 20, lateralSpread: 96, greenPointPos: 48, upperOpacity: 56 },
    greenCoords: { x: -0.56, y: 0.16, z: 0.10, rx: 0.0 }
  },
  // 7. Laam (ل)
  {
    id: 'laam',
    tag: 'Laam (ل)',
    letter: 'ل',
    sukoonText: 'لْ',
    isHeavy: false,
    dorsalMode: 'laam_curl',
    phoneticSound: 'أَلْ',
    en: {
      title: 'Makhraj of Laam (ل)',
      category: 'Dhalqiyyah (Tongue Edge)',
      zoneLabel: 'Tongue Tip Edge & Upper Front Gums',
      desc: 'Dhalqiyyah — Side edge of tongue tip and upper front gums.',
      sifah: 'Light (Drift)'
    },
    ar: {
      title: 'مخرج حرف اللام (ل)',
      category: 'ذلقية',
      zoneLabel: 'حافة طرف اللسان ولثة الثنايا العليا',
      desc: 'ذلقية — حافة طرف اللسان مع لثة الثنايا العليا.',
      sifah: 'مرقق (انحراف وتوسط)'
    },
    ml: {
      title: 'ലാം (ل)',
      category: 'ദലഖിയ്യത്ത് (ذلقية)',
      zoneLabel: 'നാവിന്റെ തലയുടെ അരുവും മേലെ മുൻപല്ലുകളുടെ ഊനും',
      desc: 'ദലഖിയ്യത്ത് (ذلقية) — നാവിന്റെ തലയുടെ അരുവും മേലെ മുൻപല്ലുകളുടെ ഊനും.',
      sifah: 'തവസ്സുത്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 28, tipElevation: 76, tipForward: 38, backIstila: 0, middleArch: -20, lateralSpread: 32, greenPointPos: 24, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.252, z: 0.84, rx: -0.49 }
  },
  // 8. Noon (ن)
  {
    id: 'noon',
    tag: 'Noon (ن)',
    letter: 'ن',
    sukoonText: 'نْ',
    isHeavy: false,
    dorsalMode: 'laam_curl',
    phoneticSound: 'أَنْ',
    en: {
      title: 'Makhraj of Noon (ن)',
      category: 'Dhalqiyyah (Tongue Tip)',
      zoneLabel: 'Tongue Tip & Upper Front Gums',
      desc: 'Dhalqiyyah — Tip of the tongue and upper front gums.',
      sifah: 'Light (Nasal)'
    },
    ar: {
      title: 'مخرج حرف النون (ن)',
      category: 'ذلقية',
      zoneLabel: 'طرف اللسان ولثة الثنايا العليا',
      desc: 'ذلقية — طرف اللسان مع لثة الأسنان العليا.',
      sifah: 'مرقق (غنة وتوسط)'
    },
    ml: {
      title: 'നൂൻ (ن)',
      category: 'ദലഖിയ്യത്ത് (ذلقية)',
      zoneLabel: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലിന്റെ ഊനും',
      desc: 'ദലഖിയ്യത്ത് (ذلقية) — നാവിന്റെ തലയും മേലെ മുൻപല്ലിന്റെ ഊനും. (ഇഖ്ഫാഅ് ചെയ്യപ്പെടുമ്പോൾ തരിമൂക്കിൽ നിന്നും അല്ലാത്തപ്പോൾ നൂൻ നാവിൽ നിന്നും പുറപ്പെടുന്നു).',
      sifah: 'തവസ്സുത്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 26, tipElevation: 78, tipForward: 36, backIstila: 0, middleArch: -18, lateralSpread: 22, greenPointPos: 24, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.254, z: 0.84, rx: -0.48 }
  },
  // 9. Raa (ر)
  {
    id: 'raa',
    tag: 'Raa (ر)',
    letter: 'ر',
    sukoonText: 'رْ',
    isHeavy: true,
    dorsalMode: 'istila_cup',
    phoneticSound: 'أَرْ',
    en: {
      title: 'Makhraj of Raa (ر)',
      category: 'Dhalqiyyah (Tongue Back Tip)',
      zoneLabel: 'Back of Tongue Tip & Upper Front Gums',
      desc: 'Dhalqiyyah — Back of the tongue tip and upper front gums.',
      sifah: 'Heavy / Light'
    },
    ar: {
      title: 'مخرج حرف الراء (ر)',
      category: 'ذلقية',
      zoneLabel: 'ظهر طرف اللسان ولثة الثنايا العليا',
      desc: 'ذلقية — ظهر طرف اللسان مع لثة الثنايا العليا.',
      sifah: 'مفخم (انحراف وتكرير)'
    },
    ml: {
      title: 'റാഅ് (ر)',
      category: 'ദലഖിയ്യത്ത് (ذلقية)',
      zoneLabel: 'നാവിന്റെ തലയുടെ മുതുകും മേലെ മുൻപല്ലുകളുടെ ഊനും',
      desc: 'ദലഖിയ്യത്ത് (ذلقية) — നാവിന്റെ തലയുടെ മുതുകും മേലെ മുൻപല്ലുകളുടെ ഊനും.',
      sifah: 'തവസ്സുത്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 26, tipElevation: 80, tipForward: 20, backIstila: 65, middleArch: -10, lateralSpread: 35, greenPointPos: 30, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.262, z: 0.78, rx: -0.46 }
  },
  // 10. Taa (ط)
  {
    id: 'taa_heavy',
    tag: 'Taa / Tha (ط)',
    letter: 'ط',
    sukoonText: 'طْ',
    isHeavy: true,
    dorsalMode: 'istila_cup',
    phoneticSound: 'أَطْ',
    en: {
      title: 'Makhraj of Taa (ط)',
      category: 'Nit\'iyyah',
      zoneLabel: 'Tip of Tongue & Roots of Teeth',
      desc: 'Nit\'iyyah — Tip of the tongue and roots of upper front teeth.',
      sifah: 'Heavy'
    },
    ar: {
      title: 'مخرج حرف الطاء (ط)',
      category: 'نطعية',
      zoneLabel: 'طرف اللسان وأصول الثنايا',
      desc: 'نطعية — طرف اللسان مع أصول الثنايا العليا.',
      sifah: 'مفخم (إطباق وقلقلة)'
    },
    ml: {
      title: 'ത്വാഅ് (ط)',
      category: 'നിത്ഇയ്യത്ത് (نطعية)',
      zoneLabel: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ മുരടും',
      desc: 'നിത്ഇയ്യത്ത് (نطعية) — നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ മുരടും.',
      sifah: 'ശിദ്ദത്ത്, ജഹ്ർ, ഇത്വ്ബാഖ്'
    },
    gears: { jawOpen: 26, tipElevation: 76, tipForward: 62, backIstila: 88, middleArch: -8, lateralSpread: 42, greenPointPos: 18, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.236, z: 0.90, rx: -0.50 }
  },
  // 11. Daal (د)
  {
    id: 'daal',
    tag: 'Daal (د)',
    letter: 'د',
    sukoonText: 'دْ',
    isHeavy: false,
    dorsalMode: 'laam_curl',
    phoneticSound: 'أَدْ',
    en: {
      title: 'Makhraj of Daal (د)',
      category: 'Nit\'iyyah',
      zoneLabel: 'Tip of Tongue & Roots of Teeth',
      desc: 'Nit\'iyyah — Tip of the tongue and roots of upper front teeth.',
      sifah: 'Light (Echoing)'
    },
    ar: {
      title: 'مخرج حرف الدال (د)',
      category: 'نطعية',
      zoneLabel: 'طرف اللسان وأصول الثنايا',
      desc: 'نطعية — طرف اللسان مع أصول الثنايا العليا.',
      sifah: 'مرقق (جهر وقلقلة)'
    },
    ml: {
      title: 'ദാൽ (د)',
      category: 'നിത്ഇയ്യത്ത് (نطعية)',
      zoneLabel: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ മുരടും',
      desc: 'നിത്ഇയ്യത്ത് (نطعية) — നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ മുരടും.',
      sifah: 'ശിദ്ദത്ത്, ജഹ്ർ'
    },
    gears: { jawOpen: 25, tipElevation: 76, tipForward: 62, backIstila: 0, middleArch: -14, lateralSpread: 24, greenPointPos: 18, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.236, z: 0.90, rx: -0.50 }
  },
  // 12. Taa (ت)
  {
    id: 'taa_light',
    tag: 'Taa (ت)',
    letter: 'ت',
    sukoonText: 'تْ',
    isHeavy: false,
    dorsalMode: 'laam_curl',
    phoneticSound: 'أَتْ',
    en: {
      title: 'Makhraj of Taa (ت)',
      category: 'Nit\'iyyah',
      zoneLabel: 'Tip of Tongue & Roots of Teeth',
      desc: 'Nit\'iyyah — Tip of the tongue and roots of upper front teeth.',
      sifah: 'Light (Whisper)'
    },
    ar: {
      title: 'مخرج حرف التاء (ت)',
      category: 'نطعية',
      zoneLabel: 'طرف اللسان وأصول الثنايا',
      desc: 'نطعية — طرف اللسان مع أصول الثنايا العليا.',
      sifah: 'مرقق (شدة وهمس)'
    },
    ml: {
      title: 'താഅ് (ت)',
      category: 'നിത്ഇയ്യത്ത് (نطعية)',
      zoneLabel: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ മുരടും',
      desc: 'നിത്ഇയ്യത്ത് (نطعية) — നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ മുരടും.',
      sifah: 'ശിദ്ദത്ത്, ഹംസ്'
    },
    gears: { jawOpen: 25, tipElevation: 76, tipForward: 62, backIstila: 0, middleArch: -14, lateralSpread: 24, greenPointPos: 18, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.236, z: 0.90, rx: -0.50 }
  },
  // 13. Saad (ص)
  {
    id: 'saad',
    tag: 'Saad (ص)',
    letter: 'ص',
    sukoonText: 'صْ',
    isHeavy: true,
    dorsalMode: 'safir_hook',
    phoneticSound: 'أَصْ',
    en: {
      title: 'Makhraj of Saad (ص)',
      category: 'Asaliyyah (Whistling)',
      zoneLabel: 'Tongue tip behind the lower incisors',
      desc: 'Keep the tip behind the lower front teeth. Raise the back and sides of the tongue, leaving a narrow channel down the middle for air.',
      sifah: 'Heavy (Whistle)'
    },
    ar: {
      title: 'مخرج حرف الصاد (ص)',
      category: 'أسلية',
      zoneLabel: 'رأس اللسان خلف الثنايا السفلى',
      desc: 'يستقر رأس اللسان خلف الثنايا السفلى ويرتفع أقصاه وحافتاه، ويبقى في وسطه مجرى ضيّق للهواء.',
      sifah: 'مفخم (صفير وإطباق)'
    },
    ml: {
      title: 'സ്വാദ് (ص)',
      category: 'അസലിയ്യത്ത് (اسلية)',
      zoneLabel: 'താഴത്തെ മുൻപല്ലുകൾക്ക് പിന്നിൽ നാവിൻതുമ്പ്',
      desc: 'നാവിൻതുമ്പ് താഴത്തെ മുൻപല്ലുകൾക്കു പിന്നിൽ വയ്ക്കുക. നാവിന്റെ പിൻഭാഗവും ഇരുവശങ്ങളും ഉയർത്തി നടുവിൽ വായു കടക്കാൻ ചെറിയൊരു വഴി വിടുക.',
      sifah: 'സ്വഫീർ, ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 16, tipElevation: -10, tipForward: 24, backIstila: 88, middleArch: 55, lateralSpread: 88, greenPointPos: 2, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: -0.045, z: 0.84, rx: 0.15 }
  },
  // 14. Seen (س)
  {
    id: 'seen',
    tag: 'Seen (س)',
    letter: 'س',
    sukoonText: 'سْ',
    isHeavy: false,
    dorsalMode: 'safir_hook',
    phoneticSound: 'أَسْ',
    en: {
      title: 'Makhraj of Seen (س)',
      category: 'Asaliyyah (Whistling)',
      zoneLabel: 'Tongue tip behind the lower incisors',
      desc: 'Keep the tip just behind the lower front teeth. Air passes down the middle of the tongue and out between the teeth.',
      sifah: 'Light (Whistle)'
    },
    ar: {
      title: 'مخرج حرف السين (س)',
      category: 'أسلية',
      zoneLabel: 'رأس اللسان خلف الثنايا السفلى',
      desc: 'يستقر رأس اللسان خلف الثنايا السفلى ويمر الهواء في وسط اللسان ثم بين الثنايا.',
      sifah: 'مرقق (همس وصفير)'
    },
    ml: {
      title: 'സീൻ (س)',
      category: 'അസലിയ്യത്ത് (اسلية)',
      zoneLabel: 'താഴത്തെ മുൻപല്ലുകൾക്ക് പിന്നിൽ നാവിൻതുമ്പ്',
      desc: 'നാവിൻതുമ്പ് താഴത്തെ മുൻപല്ലുകളുടെ പിന്നിൽ വയ്ക്കൂ. വായു നാവിന്റെ നടുവിലൂടെ പല്ലുകൾക്കിടയിലേക്കു പോകുന്നു.',
      sifah: 'സ്വഫീർ, ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 16, tipElevation: -10, tipForward: 24, backIstila: 0, middleArch: 72, lateralSpread: 72, greenPointPos: 2, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: -0.045, z: 0.84, rx: 0.15 }
  },
  // 15. Zaay (ز)
  {
    id: 'zaay',
    tag: 'Zay / Zaa (ز)',
    letter: 'ز',
    sukoonText: 'زْ',
    isHeavy: false,
    dorsalMode: 'safir_hook',
    phoneticSound: 'أَزْ',
    en: {
      title: 'Makhraj of Zay (ز)',
      category: 'Asaliyyah (Whistling)',
      zoneLabel: 'Tongue tip behind the lower incisors',
      desc: 'Keep the tip just behind the lower front teeth. Air passes down the middle of the tongue and out between the teeth.',
      sifah: 'Light (Whistle)'
    },
    ar: {
      title: 'مخرج حرف الزاي (ز)',
      category: 'أسلية',
      zoneLabel: 'رأس اللسان خلف الثنايا السفلى',
      desc: 'يستقر رأس اللسان خلف الثنايا السفلى ويمر الهواء في وسط اللسان ثم بين الثنايا.',
      sifah: 'مرقق (جهر وصفير)'
    },
    ml: {
      title: 'സാഇ (ز)',
      category: 'അസലിയ്യത്ത് (اسلية)',
      zoneLabel: 'താഴത്തെ മുൻപല്ലുകൾക്ക് പിന്നിൽ നാവിൻതുമ്പ്',
      desc: 'നാവിൻതുമ്പ് താഴത്തെ മുൻപല്ലുകളുടെ പിന്നിൽ വയ്ക്കൂ. വായു നാവിന്റെ നടുവിലൂടെ പല്ലുകൾക്കിടയിലേക്കു പോകുന്നു.',
      sifah: 'സ്വഫീർ, ജഹ്ർ, രിഖ്വ്'
    },
    gears: { jawOpen: 16, tipElevation: -10, tipForward: 24, backIstila: 0, middleArch: 75, lateralSpread: 75, greenPointPos: 2, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: -0.045, z: 0.84, rx: 0.15 }
  },
  // 16. Zhaa (ظ)
  {
    id: 'thaa_heavy',
    tag: 'Zhaa (ظ)',
    letter: 'ظ',
    sukoonText: 'ظْ',
    isHeavy: true,
    dorsalMode: 'istila_cup',
    phoneticSound: 'أَظْ',
    en: {
      title: 'Makhraj of Zhaa (ظ)',
      category: 'Lithawiyyah',
      zoneLabel: 'Tip of Tongue & Edges of Upper Teeth',
      desc: 'Lithawiyyah — Tip of the tongue and edges of upper front teeth.',
      sifah: 'Heavy'
    },
    ar: {
      title: 'مخرج حرف الظاء (ظ)',
      category: 'لثوية',
      zoneLabel: 'طرف اللسان وأطراف الثنايا العليا',
      desc: 'لثوية — طرف اللسان مع أطراف الثنايا العليا.',
      sifah: 'مفخم (إطباق ورخاوة)'
    },
    ml: {
      title: 'ളാഅ് (ظ)',
      category: 'ലിസവിയ്യത്ത് (لثوية)',
      zoneLabel: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ തലയും',
      desc: 'ലിസവിയ്യത്ത് (لثوية) — നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ തലയും.',
      sifah: 'രിഖ്വ്, ജഹ്ർ, ഇത്വ്ബാഖ്'
    },
    gears: { jawOpen: 22, tipElevation: 5, tipForward: 68, backIstila: 90, middleArch: 10, lateralSpread: 40, greenPointPos: 8, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.015, z: 0.91, rx: 0.18 }
  },
  // 17. Dhaal (ذ)
  {
    id: 'dhaal_zaa',
    tag: 'Dhaal (ذ)',
    letter: 'ذ',
    sukoonText: 'ذْ',
    isHeavy: false,
    dorsalMode: 'istila_cup',
    phoneticSound: 'أَذْ',
    en: {
      title: 'Makhraj of Dhaal (ذ)',
      category: 'Lithawiyyah',
      zoneLabel: 'Tip of Tongue & Edges of Upper Teeth',
      desc: 'Lithawiyyah — Tip of the tongue and edges of upper front teeth.',
      sifah: 'Light (Soft)'
    },
    ar: {
      title: 'مخرج حرف الذال (ذ)',
      category: 'لثوية',
      zoneLabel: 'طرف اللسان وأطراف الثنايا العليا',
      desc: 'لثوية — طرف اللسان مع أطراف الثنايا العليا.',
      sifah: 'مرقق (جهر ورخاوة)'
    },
    ml: {
      title: 'ദാൽ (ذ)',
      category: 'ലിസവിയ്യത്ത് (لثوية)',
      zoneLabel: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ തലയും',
      desc: 'ലിസവിയ്യത്ത് (لثوية) — നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ തലയും.',
      sifah: 'രിഖ്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 22, tipElevation: 5, tipForward: 68, backIstila: 0, middleArch: 10, lateralSpread: 25, greenPointPos: 8, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.015, z: 0.91, rx: 0.18 }
  },
  // 18. Thaa (ث)
  {
    id: 'thaa_light',
    tag: 'Thaa (ث)',
    letter: 'ث',
    sukoonText: 'ثْ',
    isHeavy: false,
    dorsalMode: 'istila_cup',
    phoneticSound: 'أَثْ',
    en: {
      title: 'Makhraj of Thaa (ث)',
      category: 'Lithawiyyah',
      zoneLabel: 'Tip of Tongue & Edges of Upper Teeth',
      desc: 'Lithawiyyah — Tip of the tongue and edges of upper front teeth.',
      sifah: 'Light (Whisper)'
    },
    ar: {
      title: 'مخرج حرف الثاء (ث)',
      category: 'لثوية',
      zoneLabel: 'طرف اللسان وأطراف الثنايا العليا',
      desc: 'لثوية — طرف اللسان مع أطراف الثنايا العليا.',
      sifah: 'مرقق (همس ورخاوة)'
    },
    ml: {
      title: 'ഥാഅ് (ث)',
      category: 'ലിസവിയ്യത്ത് (لثوية)',
      zoneLabel: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ തലയും',
      desc: 'ലിസവിയ്യത്ത് (لثوية) — നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ തലയും.',
      sifah: 'ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 22, tipElevation: 5, tipForward: 68, backIstila: 0, middleArch: 10, lateralSpread: 20, greenPointPos: 8, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.015, z: 0.91, rx: 0.18 }
  },
  // 19. Faa (ف)
  {
    id: 'faa',
    tag: 'Faa (ف)',
    letter: 'ف',
    sukoonText: 'فْ',
    isHeavy: false,
    dorsalMode: 'neutral',
    showLips: true,
    lipMode: 'faa_labiodental',
    phoneticSound: 'أَفْ',
    en: {
      title: 'Makhraj of Faa (ف)',
      category: 'Shafawiyyah (Lip)',
      zoneLabel: 'Inside Lower Lip & Upper Teeth',
      desc: 'Shafawiyyah — Inside of lower lip and edges of upper front teeth.',
      sifah: 'Light (Whisper)'
    },
    ar: {
      title: 'مخرج حرف الفاء (ف)',
      category: 'شفوية',
      zoneLabel: 'باطن الشفة السفلى وأطراف الثنايا',
      desc: 'شفوية — باطن الشفة السفلى مع أطراف الثنايا العليا.',
      sifah: 'مرقق (همس ورخاوة)'
    },
    ml: {
      title: 'ഫാഅ് (ف)',
      category: 'ശഫവിയ്യത്ത് (شفوية)',
      zoneLabel: 'താഴെ ചുണ്ടും മേലെ മുൻപല്ലുകളുടെ തലയും',
      desc: 'ശഫവിയ്യത്ത് (شفوية) — താഴെ ചുണ്ടും മേലെ മുൻപല്ലുകളുടെ തലയും.',
      sifah: 'ഹംസ്, രിഖ്വ്'
    },
    gears: { jawOpen: 18, tipElevation: -5, tipForward: -10, backIstila: 0, middleArch: 0, lateralSpread: 15, greenPointPos: 6, upperOpacity: 92 },
    greenCoords: { x: 0.0, y: 0.005, z: 0.94, rx: 0.0 }
  },
  // 20. Baa (ب)
  {
    id: 'baa',
    tag: 'Baa (ب)',
    letter: 'ب',
    sukoonText: 'بْ',
    isHeavy: false,
    dorsalMode: 'neutral',
    showLips: true,
    lipMode: 'bilabial_closed',
    phoneticSound: 'أَبْ',
    en: {
      title: 'Makhraj of Baa (ب)',
      category: 'Shafawiyyah (Both Lips)',
      zoneLabel: 'Between Both Lips (Firm Closure)',
      desc: 'Shafawiyyah — Between both lips (pressing firmly together).',
      sifah: 'Light (Echoing)'
    },
    ar: {
      title: 'مخرج حرف الباء (ب)',
      category: 'شفوية',
      zoneLabel: 'بين الشفتين بانطباق قوي',
      desc: 'شفوية — بين الشفتين بانطباق أقوى من الميم.',
      sifah: 'مرقق (شدة وقلقلة)'
    },
    ml: {
      title: 'ബാഅ് (ب)',
      category: 'ശഫവിയ്യത്ത് (شفوية)',
      zoneLabel: 'രണ്ട് ചുണ്ടുകളുടെ ഇട',
      desc: 'ശഫവിയ്യത്ത് (شفوية) — രണ്ട് ചുണ്ടുകളുടെ ഇട. ബാഇൽ മീമിനേക്കാൾ ശക്തിപൂർവ്വം രണ്ടു ചുണ്ടും തമ്മിൽ ചേർന്നിരിക്കേണ്ടതുമാണ്.',
      sifah: 'ശിദ്ദത്ത്, ജഹ്ർ'
    },
    gears: { jawOpen: 10, tipElevation: -5, tipForward: -10, backIstila: 0, middleArch: 0, lateralSpread: 15, greenPointPos: 4, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.02, z: 1.05, rx: 0.0 }
  },
  // 21. Meem (م)
  {
    id: 'meem',
    tag: 'Meem (م)',
    letter: 'م',
    sukoonText: 'مْ',
    isHeavy: false,
    dorsalMode: 'neutral',
    showLips: true,
    lipMode: 'bilabial_closed',
    phoneticSound: 'أَمْ',
    en: {
      title: 'Makhraj of Meem (م)',
      category: 'Shafawiyyah (Both Lips)',
      zoneLabel: 'Between Both Lips (Gentle Closure)',
      desc: 'Shafawiyyah — Between both lips (closing together gently).',
      sifah: 'Light (Nasal)'
    },
    ar: {
      title: 'مخرج حرف الميم (م)',
      category: 'شفوية',
      zoneLabel: 'بين الشفتين بانطباق',
      desc: 'شفوية — بين الشفتين بانطباقهما مع الغنة.',
      sifah: 'مرقق (غنة وتوسط)'
    },
    ml: {
      title: 'മീം (م)',
      category: 'ശഫവിയ്യത്ത് (شفوية)',
      zoneLabel: 'രണ്ട് ചുണ്ടുകളുടെ ഇട',
      desc: 'ശഫവിയ്യത്ത് (شفوية) — രണ്ട് ചുണ്ടുകളുടെ ഇട. ഇഖ്ഫാഅ് ചെയ്യപ്പെടുമ്പോൾ തരിമൂക്കിൽ നിന്നും അല്ലാത്തപ്പോൾ മീം ചുണ്ടിൽ നിന്നും പുറപ്പെടുന്നു.',
      sifah: 'തവസ്സുത്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 12, tipElevation: -5, tipForward: -10, backIstila: 0, middleArch: 0, lateralSpread: 15, greenPointPos: 4, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.02, z: 1.05, rx: 0.0 }
  },
  // 22. Waw (و)
  {
    id: 'waw',
    tag: 'Waw (و)',
    letter: 'و',
    sukoonText: 'وْ',
    isHeavy: false,
    dorsalMode: 'neutral',
    showLips: true,
    lipMode: 'rounded_waw',
    phoneticSound: 'أَوْ',
    en: {
      title: 'Makhraj of Non-Madd Waw (و)',
      category: 'Shafawiyyah (Both Lips)',
      zoneLabel: 'Between Both Lips (Open/Rounded)',
      desc: 'Shafawiyyah — Between both lips (rounded with an opening).',
      sifah: 'Light (Soft)'
    },
    ar: {
      title: 'مخرج حرف الواو غير المدية (و)',
      category: 'شفوية',
      zoneLabel: 'بين الشفتين مع الانضمام',
      desc: 'شفوية — بين الشفتين بانضمامهما مع بقاء فرجة.',
      sifah: 'مرقق (رخاوة ولين)'
    },
    ml: {
      title: 'വാവ് (و)',
      category: 'ശഫവിയ്യത്ത് (شفوية)',
      zoneLabel: 'രണ്ട് ചുണ്ടുകളുടെ ഇട',
      desc: 'ശഫവിയ്യത്ത് (شفوية) — രണ്ട് ചുണ്ടുകളുടെ ഇട. വാവിൽ ചുണ്ട് തുറന്നിരിക്കേണ്ടതാണ്. മദ്ദക്ഷരമാകുമ്പോൾ ജൗഫിൽ നിന്നും അല്ലാത്ത അവസരത്തിൽ വാവ് ചുണ്ടിൽ നിന്നും പുറപ്പെടുന്നു.',
      sifah: 'രിഖ്വ്, ജഹ്ർ'
    },
    gears: { jawOpen: 20, tipElevation: -5, tipForward: -10, backIstila: 65, middleArch: 0, lateralSpread: 15, greenPointPos: 4, upperOpacity: 56 },
    greenCoords: { x: 0.0, y: 0.02, z: 1.08, rx: 0.0 }
  }
];

// Resting pose for Alif simulation
export const findPresetByLetter = (ltr: string): LetterPreset | undefined => {
  let target = ltr;
  if (['أ', 'ء', 'ئ', 'ا', 'ؤ'].includes(ltr)) target = 'ء';
  if (['ه', 'ة'].includes(ltr)) target = 'ه';

  return (
    LETTER_PRESETS.find(p => p.letter === target) ||
    LETTER_PRESETS.find(p => p.letter === ltr)
  );
};

export const ALIF_MAKHRAJ_GEARS: Record<string, number> = {
  jawOpen: 36, tipElevation: -5, tipForward: -10, backIstila: 0, middleArch: 0, lateralSpread: 15
};

// ----------------------------------------------------------------------------
// 3. ANATOMY LABELS DATA
// ----------------------------------------------------------------------------
export interface AnatomyLabelItem {
  id: string;
  group: 'tongue';
  ar: string;
  en: string;
  ml: string;
  hex: string;
  lightTextHex?: string;
  rgb: [number, number, number];
  letters: string[];
}

export interface MakhrajItem17 {
  num: number;
  letters: string;
  nameEn: string;
  nameAr: string;
  nameMl: string;
  makhrajEn: string;
  makhrajAr: string;
  makhrajMl: string;
}

export const MAKHARIJ_17_DATA: MakhrajItem17[] = [
  { num: 1, letters: 'ا و ي', nameEn: 'Jawfiyyah (Empty Space)', nameAr: 'جوفية', nameMl: 'ജൗഫിയ്യത്ത് (جوفية)', makhrajEn: 'Open space in mouth and throat', makhrajAr: 'الجوف (تجويف الحلق والفم)', makhrajMl: 'വായയുടെ അന്തരീക്ഷം' },
  { num: 2, letters: 'ء ه', nameEn: 'Halqiyyah (Throat)', nameAr: 'حلقية', nameMl: 'ഹൽഖിയ്യത്ത് (حلقية)', makhrajEn: 'Bottom of the throat (deepest part)', makhrajAr: 'أقصى الحلق (أسفله)', makhrajMl: 'ഹൽഖിന്റെ താഴെ അറ്റം' },
  { num: 3, letters: 'ع ح', nameEn: 'Halqiyyah (Throat)', nameAr: 'حلقية', nameMl: 'ഹൽഖിയ്യത്ത് (حلقية)', makhrajEn: 'Middle of the throat', makhrajAr: 'وسط الحلق', makhrajMl: 'ഹൽഖിന്റെ മധ്യം' },
  { num: 4, letters: 'غ خ', nameEn: 'Halqiyyah (Throat)', nameAr: 'حلقية', nameMl: 'ഹൽഖിയ്യത്ത് (حلقية)', makhrajEn: 'Top of the throat (nearest mouth)', makhrajAr: 'أدنى الحلق (أعلاه)', makhrajMl: 'ഹൽഖിന്റെ മേലെ അറ്റം' },
  { num: 5, letters: 'ق', nameEn: 'Lahwiyyah (Uvular)', nameAr: 'لهوية', nameMl: 'ലഹവിയ്യത്ത് (لهوية)', makhrajEn: 'Deep tongue root & upper soft palate', makhrajAr: 'أصل اللسان مع الحنك الأعلى', makhrajMl: 'നാവിന്റെ മുരടും മേലെ അണ്ണാക്കും' },
  { num: 6, letters: 'ك', nameEn: 'Lahwiyyah (Uvular)', nameAr: 'لهوية', nameMl: 'ലഹവിയ്യത്ത് (لهوية)', makhrajEn: 'Just below Qaaf towards mouth', makhrajAr: 'أسفل من القاف قليلاً باتجاه الفم', makhrajMl: 'ഖാഫോടടുത്ത അൽപ്പം താഴെ' },
  { num: 7, letters: 'ج ش ي', nameEn: 'Shajariyyah (Middle Tongue)', nameAr: 'شجرية', nameMl: 'ശജരിയ്യത്ത് (شجرية)', makhrajEn: 'Middle of tongue & hard palate', makhrajAr: 'وسط اللسان مع الحنك الأعلى', makhrajMl: 'നാവിന്റെ മധ്യവും അണ്ണാക്കും' },
  { num: 8, letters: 'ض', nameEn: 'Dhirsiyyah (Molar)', nameAr: 'ضرسية', nameMl: 'ളർസിയ്യത്ത് (ضرسية)', makhrajEn: 'Side edge of tongue & upper molars', makhrajAr: 'حافة اللسان مع الأضراس العليا', makhrajMl: 'നാവിന്റെ അരുവും മേലെ അണപ്പല്ലുകളും' },
  { num: 9, letters: 'ل', nameEn: 'Dhalqiyyah (Tongue Edge)', nameAr: 'ذلقية', nameMl: 'ദലഖിയ്യത്ത് (ذلقية)', makhrajEn: 'Side of tongue tip & upper front gums', makhrajAr: 'حافة طرف اللسان مع لثة الثنايا العليا', makhrajMl: 'നാവിന്റെ തലയുടെ അരുവും മേലെ മുൻപല്ലുകളുടെ ഊനും' },
  { num: 10, letters: 'ن', nameEn: 'Dhalqiyyah (Tongue Tip)', nameAr: 'ذلقية', nameMl: 'ദലഖിയ്യത്ത് (ذلقية)', makhrajEn: 'Tip of tongue & upper front gums', makhrajAr: 'طرف اللسان مع لثة الأسنان العليا', makhrajMl: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലിന്റെ ഊനും' },
  { num: 11, letters: 'ر', nameEn: 'Dhalqiyyah (Tongue Back Tip)', nameAr: 'ذلقية', nameMl: 'ദലഖിയ്യത്ത് (ذلقية)', makhrajEn: 'Back of tongue tip & upper front gums', makhrajAr: 'ظهر طرف اللسان مع لثة الثنايا العليا', makhrajMl: 'നാവിന്റെ തലയുടെ മുതുകും മേലെ മുൻപല്ലുകളുടെ ഊനും' },
  { num: 12, letters: 'ط د ت', nameEn: "Nit\'iyyah", nameAr: 'نطعية', nameMl: 'നിത്ഇയ്യത്ത് (نطعية)', makhrajEn: 'Tip of tongue & roots of upper teeth', makhrajAr: 'طرف اللسان مع أصول الثنايا العليا', makhrajMl: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ മുരടും' },
  { num: 13, letters: 'ص ز س', nameEn: 'Asaliyyah (Whistling)', nameAr: 'أسلية', nameMl: 'അസലിയ്യത്ത് (اسلية)', makhrajEn: 'Tongue tip behind the lower front teeth', makhrajAr: 'رأس اللسان خلف الثنايا السفلى', makhrajMl: 'താഴത്തെ മുൻപല്ലുകൾക്ക് പിന്നിൽ നാവിൻതുമ്പ്' },
  { num: 14, letters: 'ظ ذ ث', nameEn: 'Lithawiyyah', nameAr: 'لثوية', nameMl: 'ലിസവിയ്യത്ത് (لثوية)', makhrajEn: 'Tip of tongue & edges of upper teeth', makhrajAr: 'طرف اللسان مع أطراف الثنايا العليا', makhrajMl: 'നാവിന്റെ തലയും മേലെ മുൻപല്ലുകളുടെ തലയും' },
  { num: 15, letters: 'ف', nameEn: 'Shafawiyyah (Lip)', nameAr: 'شفوية', nameMl: 'ശഫവിയ്യത്ത് (شفوية)', makhrajEn: 'Inside lower lip & upper teeth edges', makhrajAr: 'باطن الشفة السفلى مع أطراف الثنايا العليا', makhrajMl: 'താഴെ ചുണ്ടും മേലെ മുൻപല്ലുകളുടെ തലയും' },
  { num: 16, letters: 'و ب م', nameEn: 'Shafawiyyah (Both Lips)', nameAr: 'شفوية', nameMl: 'ശഫവിയ്യത്ത് (شفوية)', makhrajEn: 'Between both lips', makhrajAr: 'بين الشفتين', makhrajMl: 'രണ്ട് ചുണ്ടുകളുടെ ഇട' },
  { num: 17, letters: '(م ن)', nameEn: 'Ghunnah (Nasal Cavity)', nameAr: 'غنة', nameMl: 'ഗുന്നത്ത് (غُنَّةٌ)', makhrajEn: 'Nasal cavity (Khayshoom)', makhrajAr: 'الخيشوم (التجويف الأنفي)', makhrajMl: 'തരിമൂക്ക്' }
];

export const ANATOMY_LABELS_DATA: AnatomyLabelItem[] = [
  // 4 Tongue Anatomy Parts based on Tajweed rules
  {
    id: 'aqsa_lisaan',
    group: 'tongue',
    ar: 'أقصى اللسان (الجذر)',
    en: 'Tongue Root',
    ml: 'നാവിന്റെ മുരട്',
    hex: '#7c3aed',
    rgb: [0.49, 0.23, 0.93],
    letters: ['ق', 'ك']
  },
  {
    id: 'wasat_lisaan',
    group: 'tongue',
    ar: 'وسط اللسان',
    en: 'Middle Tongue',
    ml: 'നാവിന്റെ മധ്യമം',
    hex: '#2563eb',
    rgb: [0.15, 0.39, 0.92],
    letters: ['ج', 'ش', 'ي']
  },
  {
    id: 'haafah_lisaan',
    group: 'tongue',
    ar: 'حافتا اللسان',
    en: 'Tongue Sides / Edges',
    ml: 'നാവിന്റെ അരിക്',
    hex: '#d97706',
    rgb: [0.85, 0.47, 0.02],
    letters: ['ض', 'ل']
  },
  {
    id: 'taraf_lisaan',
    group: 'tongue',
    ar: 'طرف اللسان',
    en: 'Tongue Tip',
    ml: 'നാവിന്റെ തുമ്പ്',
    hex: '#059669',
    rgb: [0.02, 0.59, 0.41],
    letters: ['ن', 'ر', 'ط', 'د', 'ت', 'ص', 'ز', 'س', 'ظ', 'ذ', 'ث']
  }
];

// ----------------------------------------------------------------------------
// 3.1 SIFAAT AL-HUROOF DATA (Characteristics of Arabic Letters)
// ----------------------------------------------------------------------------
export interface SifahItem {
  id: string;
  order: number;
  category: 'opposite' | 'non_opposite';
  oppositeId?: string;
  oppositeNameEn?: string;
  oppositeNameAr?: string;
  oppositeNameMl?: string;
  pairGroupEn?: string;
  pairGroupAr?: string;
  pairGroupMl?: string;
  tonguePartEn?: string;
  tonguePartAr?: string;
  tonguePartMl?: string;
  ar: string;
  en: string;
  ml: string;
  literalAr: string;
  literalEn: string;
  literalMl: string;
  technicalAr: string;
  technicalEn: string;
  technicalMl: string;
  mnemonic?: string;
  letters: string[];
  chipClass: string;
  badgeHex: string;
}

export const SIFAAT_DATA: SifahItem[] = [
  // 1. Characteristics with Opposites (ٱلصِّفَاتُ الْمُتَضَادَّةُ)
  {
    id: 'jahr',
    order: 1,
    category: 'opposite',
    oppositeId: 'hams',
    oppositeNameEn: 'Hams (هَمْس)',
    oppositeNameAr: 'الهمس',
    oppositeNameMl: 'ഹംസ് (هَمْسْ)',
    pairGroupEn: 'Breath (النفس)',
    pairGroupAr: 'جريان النفس وانحباسه',
    pairGroupMl: 'കാറ്റിന്റെ ഒഴുക്ക് (ശ്വാസം നടക്കലും നടക്കാതിരിക്കലും)',
    ar: 'جَهْر',
    en: 'Jahr',
    ml: 'ജഹ്ർ (جَهْرْ)',
    literalAr: 'الوضوح والظهور',
    literalEn: 'Clarity / Loudness',
    literalMl: 'വെളിവാക്കൽ',
    technicalAr: 'انحباس جريان النفس عند النطق بالحرف لقوة الاعتماد على المخرج.',
    technicalEn: 'Stopping the flow of breath due to strong reliance on the articulation point (Makhraj).',
    technicalMl: 'മഖ്റജിൽ ശക്തിയായി ഉച്ചരിക്കുന്നതിനാൽ കാറ്റ് നടക്കാതിരിക്കൽ',
    mnemonic: 'عظم وزن قارئ ذى غضّ جدّ طلب',
    letters: ['ع', 'ظ', 'م', 'و', 'ز', 'ن', 'ق', 'ا', 'ر', 'ئ', 'ذ', 'ي', 'غ', 'ض', 'ج', 'د', 'ط', 'ل', 'ب', 'أ', 'ء'],
    chipClass: 'bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border-sky-300 dark:border-sky-800',
    badgeHex: '#0284c7'
  },
  {
    id: 'hams',
    order: 2,
    category: 'opposite',
    oppositeId: 'jahr',
    oppositeNameEn: 'Jahr (جَهْر)',
    oppositeNameAr: 'الجهر',
    oppositeNameMl: 'ജഹ്ർ (جَهْرْ)',
    pairGroupEn: 'Breath (النفس)',
    pairGroupAr: 'جريان النفس وانحباسه',
    pairGroupMl: 'കാറ്റിന്റെ ഒഴുക്ക് (ശ്വാസം നടക്കലും നടക്കാതിരിക്കലും)',
    ar: 'هَمْس',
    en: 'Hams',
    ml: 'ഹംസ് (هَمْسْ)',
    literalAr: 'الخفاء والصوت الخفي',
    literalEn: 'Whispering / Concealment',
    literalMl: 'മറക്കൽ',
    technicalAr: 'جريان النفس عند النطق بالحرف لضعف الاعتماد على المخرج.',
    technicalEn: 'Continuation of the breath due to weak reliance on the articulation point.',
    technicalMl: 'മഖ്റജിൽ ബലഹീനമായി ഉച്ചരിക്കുന്നതിനാൽ കാറ്റ് നടക്കൽ',
    mnemonic: 'فَحَثَّهُ شَخْصٌ سَكَتَ',
    letters: ['ف', 'ح', 'ث', 'ه', 'ش', 'خ', 'ص', 'س', 'ك', 'ت'],
    chipClass: 'bg-cyan-50 dark:bg-cyan-950/60 text-cyan-700 dark:text-cyan-300 border-cyan-300 dark:border-cyan-800',
    badgeHex: '#0891b2'
  },
  {
    id: 'shiddah',
    order: 3,
    category: 'opposite',
    oppositeId: 'rikhwah',
    oppositeNameEn: 'Rikhwah & Tawassut (الرخاوة والتوسط)',
    oppositeNameAr: 'الرخاوة والتوسط',
    oppositeNameMl: 'രിഖ്‌വും തവസ്സുത്വും',
    pairGroupEn: 'Sound (الصوت)',
    pairGroupAr: 'جريان الصوت وانحباسه',
    pairGroupMl: 'ശബ്ദത്തിന്റെ ഒഴുക്ക്',
    ar: 'شِدَّة',
    en: 'Shiddah',
    ml: 'ശിദ്ദത്ത് (شِدَّةْ)',
    literalAr: 'القوة والصلابة',
    literalEn: 'Strength',
    literalMl: 'ശക്തി',
    technicalAr: 'انحباس جريان الصوت لقوة الاعتماد على المخرج.',
    technicalEn: 'Stopping the flow of sound due to strong, firm reliance on the articulation point.',
    technicalMl: 'മഖ്റജിൽ ശക്തിയായി അമർത്തി ഉച്ചരിക്കുന്നതിനാൽ ശബ്ദം നടക്കാതിരിക്കൽ',
    mnemonic: 'أَجِدْ قَطٍ بَكَتَ',
    letters: ['أ', 'ج', 'د', 'ق', 'ط', 'ب', 'ك', 'ت'],
    chipClass: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800',
    badgeHex: '#e11d48'
  },
  {
    id: 'rikhwah',
    order: 4,
    category: 'opposite',
    oppositeId: 'shiddah',
    oppositeNameEn: 'Shiddah & Tawassut (الشدة والتوسط)',
    oppositeNameAr: 'الشدة والتوسط',
    oppositeNameMl: 'ശിദ്ദത്തും തവസ്സുത്വും',
    pairGroupEn: 'Sound (الصوت)',
    pairGroupAr: 'جريان الصوت وانحباسه',
    pairGroupMl: 'ശബ്ദത്തിന്റെ ഒഴുക്ക്',
    ar: 'رِخْو',
    en: 'Rikhwah',
    ml: 'രിഖ്വ് (رِخْوْ)',
    literalAr: 'اللين والرخاوة',
    literalEn: 'Softness / Looseness',
    literalMl: 'പതം',
    technicalAr: 'جريان تام للصوت مع الحرف لضعف الاعتماد على المخرج.',
    technicalEn: 'Easy flow of sound due to weak reliance on the articulation point.',
    technicalMl: 'മഖ്റജിൽ ബലഹീനമായി സ്ഥിതി ചെയ്യുന്നതിനാൽ ശബ്ദം നടക്കൽ മൃദുവാകൽ',
    mnemonic: 'خذ غث حصّ فظّ شوص زيّ ساهٍ',
    letters: ['خ', 'ذ', 'غ', 'ث', 'ح', 'ض', 'ف', 'ظ', 'ش', 'و', 'ص', 'ز', 'ي', 'س', 'ا', 'ه'],
    chipClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800',
    badgeHex: '#059669'
  },
  {
    id: 'tawassut',
    order: 5,
    category: 'opposite',
    oppositeId: 'shiddah',
    oppositeNameEn: 'Between Shiddah & Rikhwah',
    oppositeNameAr: 'بين الشدة والرخاوة',
    oppositeNameMl: 'ശിദ്ദത്തിനും രിഖ്‌വിനുമിടയിൽ',
    pairGroupEn: 'Sound (الصوت)',
    pairGroupAr: 'جريان الصوت وانحباسه',
    pairGroupMl: 'ശബ്ദത്തിന്റെ ഒഴുക്ക്',
    ar: 'تَوَسُّط',
    en: 'Tawassut',
    ml: 'തവസ്സുത്വ് (تَوَسُّطْ)',
    literalAr: 'الاعتدال والتوسط',
    literalEn: 'Moderation',
    literalMl: 'മധ്യം',
    technicalAr: 'اعتدال الصوت بين كمال الانحباس وكمال الجريان.',
    technicalEn: 'Moderate flow of sound between softness and strength.',
    technicalMl: 'മൃദു കഠോരത്തിനിടയിൽ ശബ്ദം നടക്കൽ',
    mnemonic: 'لن عمر',
    letters: ['ل', 'ن', 'ع', 'م', 'ر'],
    chipClass: 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800',
    badgeHex: '#d97706'
  },
  {
    id: 'istila',
    order: 6,
    category: 'opposite',
    oppositeId: 'istifal',
    oppositeNameEn: 'Istifal (اِسْتِفَال)',
    oppositeNameAr: 'الاستفال',
    oppositeNameMl: 'ഇസ്തിഫാൽ',
    pairGroupEn: 'Elevation — Root of Tongue (أقصى اللسان)',
    pairGroupAr: 'الاستعلاء — أقصى اللسان',
    pairGroupMl: 'ഉയരൽ — നാവിന്റെ മുരട്',
    tonguePartEn: 'Root of Tongue (أقصى اللسان)',
    tonguePartAr: 'أقصى اللسان (الجذر)',
    tonguePartMl: 'നാവിന്റെ മുരട്',
    ar: 'اِسْتِعْلَاء',
    en: 'Isti\'la\'',
    ml: 'ഇസ്തിഅ്‌ലാഅ്',
    literalAr: 'الارتفاع والعلو',
    literalEn: 'Elevation',
    literalMl: 'ഉയരൽ',
    technicalAr: 'ارتفاع أقصى اللسان (جذره) إلى الحنك الأعلى فيرتفع معه الصوت بالتفخيم.',
    technicalEn: 'Raising the root / back of the tongue (أقصى اللسان) towards the upper palate, directing sound upwards (Tafkheem).',
    technicalMl: 'നാവിന്റെ മുരട് മേൽപ്പാക്കിലേക്ക് ഉയർന്നിരിക്കൽ',
    mnemonic: 'خُصَّ ضَغْطٍ قِظْ',
    letters: ['خ', 'ص', 'ض', 'غ', 'ط', 'ق', 'ظ'],
    chipClass: 'bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800',
    badgeHex: '#7c3aed'
  },
  {
    id: 'istifal',
    order: 7,
    category: 'opposite',
    oppositeId: 'istila',
    oppositeNameEn: 'Isti\'la\' (اِسْتِعْلَاء)',
    oppositeNameAr: 'الاستعلاء',
    oppositeNameMl: 'ഇസ്തിഅ്‌ലാഅ്',
    pairGroupEn: 'Elevation — Root of Tongue (أقصى اللسان)',
    pairGroupAr: 'الاستعلاء — أقصى اللسان',
    pairGroupMl: 'താഴുക — നാവിന്റെ മുരട്',
    tonguePartEn: 'Root of Tongue (أقصى اللسان)',
    tonguePartAr: 'أقصى اللسان (الجذر)',
    tonguePartMl: 'നാവിന്റെ മുരട്',
    ar: 'اِسْتِفَال',
    en: 'Istifal',
    ml: 'ഇസ്തിഫാൽ',
    literalAr: 'الانخفاض والهبوط',
    literalEn: 'Lowering',
    literalMl: 'താഴുക',
    technicalAr: 'انخفاض أقصى اللسان (جذره) عن الحنك الأعلى إلى قاع الفم فينحدر الصوت بالترقيق.',
    technicalEn: 'Lowering the root of the tongue (أقصى اللسان) to the mouth floor away from the palate, keeping sound flat (Tarqeeq).',
    technicalMl: 'നാവ് വായയുടെ അടിഭാഗത്തേക്ക് താഴ്ന്നിരിക്കൽ',
    letters: ['ث', 'ب', 'ت', 'ع', 'ز', 'م', 'ن', 'ي', 'ج', 'و', 'د', 'ح', 'ر', 'ف', 'ه', 'ا', 'ذ', 'س', 'ل', 'ش', 'ك', 'أ', 'ء'],
    chipClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-800',
    badgeHex: '#2563eb'
  },
  {
    id: 'itbaq',
    order: 8,
    category: 'opposite',
    oppositeId: 'infitah',
    oppositeNameEn: 'Infitah (اِنْفِتَاح)',
    oppositeNameAr: 'الانفتاح',
    oppositeNameMl: 'ഇൻഫിതാഹ്',
    pairGroupEn: 'Adhesion — Middle of Tongue (وسط اللسان)',
    pairGroupAr: 'الإطباق — وسط اللسان',
    pairGroupMl: 'ചേരൽ — നാവിന്റെ മധ്യമം',
    tonguePartEn: 'Middle of Tongue (وسط اللسان)',
    tonguePartAr: 'وسط اللسان',
    tonguePartMl: 'നാവിന്റെ മധ്യമം',
    ar: 'إِطْبَاق',
    en: 'Itbaq',
    ml: 'ഇത്വ്ബാഖ്',
    literalAr: 'الإلصاق والتطابق',
    literalEn: 'Adhesion / Closing',
    literalMl: 'ചേരൽ',
    technicalAr: 'إلصاق وسط اللسان وطائفة منه بالحنك الأعلى وانحصار الصوت بينهما بأعلى درجات التفخيم.',
    technicalEn: 'Adhering the middle of the tongue (وسط اللسان) to the upper palate, trapping and confining sound (strongest heaviness).',
    technicalMl: 'നാവിന്റെ മധ്യമം മേൽപ്പാക്കിലേക്ക് ചേരൽ',
    letters: ['ط', 'ص', 'ض', 'ظ'],
    chipClass: 'bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-300 dark:border-violet-800',
    badgeHex: '#6d28d9'
  },
  {
    id: 'infitah',
    order: 9,
    category: 'opposite',
    oppositeId: 'itbaq',
    oppositeNameEn: 'Itbaq (إِطْبَاق)',
    oppositeNameAr: 'الإطباق',
    oppositeNameMl: 'ഇത്വ്ബാഖ്',
    pairGroupEn: 'Adhesion — Middle of Tongue (وسط اللسان)',
    pairGroupAr: 'الإطباق — وسط اللسان',
    pairGroupMl: 'അകന്നിരിക്കൽ — നാവിന്റെ മധ്യമം',
    tonguePartEn: 'Middle of Tongue (وسط اللسان)',
    tonguePartAr: 'وسط اللسان',
    tonguePartMl: 'നാവിന്റെ മധ്യമം',
    ar: 'اِنْفِتَاح',
    en: 'Infitah',
    ml: 'ഇൻഫിതാഹ്',
    literalAr: 'الافتراق والانفراج',
    literalEn: 'Opening / Separation',
    literalMl: 'അകന്നിരിക്കൽ',
    technicalAr: 'تجافي وسط اللسان وتباعده عن الحنك الأعلى فلا ينحصر الصوت بينهما.',
    technicalEn: 'Keeping the middle of the tongue (وسط اللسان) separated from the upper palate, allowing sound to escape unconfined.',
    technicalMl: 'അണ്ണാക്കുമായി നാവ് അകന്നിരിക്കൽ',
    letters: ['م', 'ن', 'أ', 'ء', 'خ', 'ذ', 'و', 'ج', 'د', 'س', 'ع', 'ة', 'ف', 'ز', 'ك', 'ا', 'ح', 'ق', 'ل', 'ه', 'ش', 'ر', 'ب', 'غ', 'ي', 'ث'],
    chipClass: 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-300 dark:border-indigo-800',
    badgeHex: '#4f46e5'
  },

  // 2. Characteristics without Opposites (ٱلصِّفَاتُ الَّتِى لَيْسَ لَهَا الْأَضْدَادُ)
  {
    id: 'safeer',
    order: 10,
    category: 'non_opposite',
    tonguePartEn: 'Tip of Tongue (طرف اللسان)',
    tonguePartAr: 'طرف اللسان',
    tonguePartMl: 'നാവിന്റെ തുമ്പ്',
    ar: 'صَفِير',
    en: 'Safeer',
    ml: 'സ്വഫീറ്',
    literalAr: 'صوت يشبه صفير الطائر',
    literalEn: 'Bird\'s chirp / Whistle',
    literalMl: 'പക്ഷി സ്വരം',
    technicalAr: 'صوت زائد يخرج من بين الثنايا وطرف اللسان بصفير حاد ناصع.',
    technicalEn: 'A sharp sound resembling the chirping of a bird.',
    technicalMl: 'പക്ഷി സ്വരത്തോട് തുല്യമായ ശബ്ദം',
    letters: ['ص', 'ز', 'س'],
    chipClass: 'bg-pink-50 dark:bg-pink-950/60 text-pink-700 dark:text-pink-300 border-pink-300 dark:border-pink-800',
    badgeHex: '#db2777'
  },
  {
    id: 'qalqalah',
    order: 11,
    category: 'non_opposite',
    ar: 'قَلْقَلَة',
    en: 'Qalqalah',
    ml: 'ഖൽഖലത്ത്',
    literalAr: 'التحريك والاضطراب',
    literalEn: 'Shaking / Echoing',
    literalMl: 'ചലിക്കുക',
    technicalAr: 'اضطراب المخرج عند النطق بالحرف ساكناً حتى يُسمع له نبرة قوية.',
    technicalEn: 'An echoing or vibrating sound produced by pressing firmly on the articulation point.',
    technicalMl: 'മഖ്റജിൽ അമർത്തി ഉച്ചരിക്കുന്നത് കൊണ്ട് ശബ്ദത്തിന് മുഴക്കമുണ്ടാവൽ',
    mnemonic: 'قُطْبُ جَدٍّ',
    letters: ['ق', 'ط', 'ب', 'ج', 'د'],
    chipClass: 'bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border-orange-300 dark:border-orange-800',
    badgeHex: '#ea580c'
  },
  {
    id: 'leen',
    order: 12,
    category: 'non_opposite',
    ar: 'لِين',
    en: 'Leen',
    ml: 'ലീൻ',
    literalAr: 'السهولة واليسر',
    literalEn: 'Gentleness / Ease',
    literalMl: 'മയം',
    technicalAr: 'إخراج الحرف بسهولة ويسر من غير كلفة على اللسان (إذا سكنا وانفتح ما قبلهما).',
    technicalEn: 'Pronouncing the letter effortlessly without any strain on the tongue (when saakin preceded by fathah).',
    technicalMl: 'നാവിന് വിഷമം കൂടാതെ പുറപ്പെടൽ',
    mnemonic: 'الواو والياء الساكنتان المفتوح ما قبلهما',
    letters: ['و', 'ي'],
    chipClass: 'bg-lime-50 dark:bg-lime-950/60 text-lime-700 dark:text-lime-300 border-lime-300 dark:border-lime-800',
    badgeHex: '#65a30d'
  },
  {
    id: 'inhiraf',
    order: 13,
    category: 'non_opposite',
    tonguePartEn: 'Tongue Tip & Sides (طرف وحافتي اللسان)',
    tonguePartAr: 'طرف وحافتي اللسان',
    tonguePartMl: 'നാവിന്റെ തുമ്പും അരികും',
    ar: 'اِنْحِرَاف',
    en: 'Inhiraf',
    ml: 'ഇൻഹിറാഫ്',
    literalAr: 'الميل والعدول',
    literalEn: 'Inclination / Drifting',
    literalMl: 'തെറ്റൽ',
    technicalAr: 'ميل الحرف عن مخرجه (الراء تميل للسان واللام تميل للحافة والضاد).',
    technicalEn: 'Drifting from its own articulation point to another (ر inclines towards ل, and ل inclines towards ض).',
    technicalMl: 'സ്വന്തം മഖ്റജിൽ നിന്ന് മറ്റു മഖ്റജിലേക്ക് ചായൽ (റാഅ് ലാമിലേക്കും ലാം ളാദിലേക്കും)',
    letters: ['ر', 'ل'],
    chipClass: 'bg-fuchsia-50 dark:bg-fuchsia-950/60 text-fuchsia-700 dark:text-fuchsia-300 border-fuchsia-300 dark:border-fuchsia-800',
    badgeHex: '#c026d3'
  },
  {
    id: 'takreer',
    order: 14,
    category: 'non_opposite',
    tonguePartEn: 'Tip of Tongue (طرف اللسان)',
    tonguePartAr: 'طرف/رأس اللسان',
    tonguePartMl: 'നാവിന്റെ തുമ്പ്',
    ar: 'تَكْرِير',
    en: 'Takreer',
    ml: 'തക്രീറ്',
    literalAr: 'إعادة الشيء مرة بعد أخرى',
    literalEn: 'Repetition / Trilling',
    literalMl: 'വിറക്കൽ',
    technicalAr: 'ارتعاد رأس اللسان عند النطق بالحرف، وتُعرف هذه الصفة لتُجتنب ولا يُبالغ فيها.',
    technicalEn: 'Shivering or trilling of the tip of the tongue (this trait is taught so that excessive trilling is avoided).',
    technicalMl: 'നാവിന്റെ തല വിറക്കൽ (അത് ഒഴിവാക്കേണ്ടതാണ്)',
    letters: ['ر'],
    chipClass: 'bg-red-50 dark:bg-red-950/60 text-red-700 dark:text-red-300 border-red-300 dark:border-red-800',
    badgeHex: '#dc2626'
  },
  {
    id: 'tafashshi',
    order: 15,
    category: 'non_opposite',
    tonguePartEn: 'Middle of Tongue (وسط اللسان)',
    tonguePartAr: 'وسط اللسان',
    tonguePartMl: 'നാവിന്റെ മധ്യമം',
    ar: 'تَفَشِّي',
    en: 'Tafashshi',
    ml: 'തഫശ്ശീ (تَفَشِّى)',
    literalAr: 'الاتساع والانتشار',
    literalEn: 'Spreading',
    literalMl: 'പരക്കൽ',
    technicalAr: 'انتشار خروج الريح بين اللسان والحنك الأعلى حتى يتصل بمخرج الظاء.',
    technicalEn: 'Spreading of breath inside the mouth until it reaches the articulation point of ظ.',
    technicalMl: 'ളാഇന്റെ മഖ്റജ് വരെ കാറ്റ് പരക്കൽ',
    letters: ['ش'],
    chipClass: 'bg-amber-100 dark:bg-yellow-950/60 text-yellow-800 dark:text-yellow-300 border-yellow-300 dark:border-yellow-700',
    badgeHex: '#ca8a04'
  },
  {
    id: 'istitalah',
    order: 16,
    category: 'non_opposite',
    tonguePartEn: 'Side of Tongue (حافة اللسان)',
    tonguePartAr: 'إحدى حافتي اللسان',
    tonguePartMl: 'നാവിന്റെ അരിക്',
    ar: 'اِسْتِطَالَة',
    en: 'Istitalah',
    ml: 'ഇസ്തിത്വാലത്ത് (اِسْتِطَالَةٌ)',
    literalAr: 'الامتداد والطول',
    literalEn: 'Elongation',
    literalMl: 'നീളൽ',
    technicalAr: 'امتداد الصوت من أول إحدى حافتي اللسان إلى آخرها حتى يتصل بمخرج اللام.',
    technicalEn: 'Stretching of the sound along the entire length of the side of the tongue.',
    technicalMl: 'നാവിന്റെ അരിക് നീളത്തിൽ ശബ്ദം നീളൽ',
    letters: ['ض'],
    chipClass: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border-emerald-400 dark:border-emerald-700',
    badgeHex: '#047857'
  }
];

export interface SifahPairDef {
  id: string;
  pairNo: number;
  titleEn: string;
  titleAr: string;
  titleMl: string;
  descEn: string;
  descAr: string;
  descMl: string;
  itemIds: string[];
}

export const OPPOSITE_PAIRS: SifahPairDef[] = [
  {
    id: 'breath',
    pairNo: 1,
    titleEn: '1. Flow of Breath',
    titleAr: '١. جريان النفس وانحباسه (الهمس والجهر)',
    titleMl: '1. കാറ്റിന്റെ ഒഴുക്ക് (ശ്വാസം നടക്കലും നടക്കാതിരിക്കലും)',
    descEn: 'Whether breath continues or is stopped during pronunciation.',
    descAr: 'جريان النفس لضعف الاعتماد على المخرج (همس) أو انحباسه لقوته (جهر).',
    descMl: 'ശ്വാസം നടക്കൽ vs ശ്വാസം നടക്കാതിരിക്കൽ.',
    itemIds: ['hams', 'jahr']
  },
  {
    id: 'sound',
    pairNo: 2,
    titleEn: '2. Flow of Sound',
    titleAr: '٢. جريان الصوت وانحباسه (الشدة والتوسط والرخاوة)',
    titleMl: '2. ശബ്ദത്തിന്റെ ഒഴുക്ക് (ശബ്ദം നടക്കലും നടക്കാതിരിക്കലും)',
    descEn: 'Degree of sound flow: stopping, moderate, or continuing.',
    descAr: 'انحباس الصوت تماماً (شدة)، أو اعتداله (توسط)، أو كمال جريانه (رخاوة).',
    descMl: 'ശബ്ദം നിൽക്കൽ, മധ്യമം, ശബ്ദം ഒഴുകൽ.',
    itemIds: ['shiddah', 'tawassut', 'rikhwah']
  },
  {
    id: 'elevation',
    pairNo: 3,
    titleEn: '3. Elevation & Lowering — Root of Tongue',
    titleAr: '٣. استعلاء اللسان وانخفاضه — أقصى اللسان (جذره)',
    titleMl: '3. നാവിന്റെ മുരട് ഉയരലും താഴലും',
    descEn: 'Focus: Root of Tongue — Raising the root towards the upper palate vs Lowering it to mouth floor.',
    descAr: 'الموضع: أقصى اللسان (الجذر) — ارتفاع جذر اللسان إلى الحنك الأعلى بالتفخيم أو انخفاضه بالترقيق.',
    descMl: 'നാവിന്റെ മുരട് മേൽപ്പാക്കിലേക്ക് ഉയരൽ vs അടിഭാഗത്തേക്ക് താഴൽ.',
    itemIds: ['istila', 'istifal']
  },
  {
    id: 'adhesion',
    pairNo: 4,
    titleEn: '4. Adhesion & Opening — Middle of Tongue',
    titleAr: '٤. انحصار الصوت وانفتاحه — وسط اللسان (الإطباق والانفتاح)',
    titleMl: '4. നാവിന്റെ മധ്യമം ചേരലും അകലലും',
    descEn: 'Focus: Middle of Tongue — Adhering the middle of the tongue to the upper palate vs Separating it.',
    descAr: 'الموضع: وسط اللسان — إلصاق وسط اللسان بالحنك وانحصار الصوت (إطباق) أو تجافيه عنه (انفتاح).',
    descMl: 'നാവിന്റെ മധ്യമം മേൽപ്പാക്കിലേക്ക് ചേരൽ vs അകന്നിരിക്കൽ.',
    itemIds: ['itbaq', 'infitah']
  }
];

export const getSifaatForLetter = (letterChar: string): SifahItem[] => {
  return SIFAAT_DATA.filter(s => s.letters.includes(letterChar));
};
