"use client";

import { useEffect, useState, useRef, useMemo, useCallback, useSyncExternalStore } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useTeacherMode } from "@/context/TeacherModeContext";
import MakhrajPractice from "@/components/practice/MakhrajPractice";
import { stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import VocalTractViewer, { type VocalTractViewerHandle } from "@/components/tajweed/VocalTractViewer";
import { flowTitle } from "@/components/tajweed/flowText";
import {
  GEAR_DEFINITIONS,
  LETTER_PRESETS,
  MAKHARIJ_17_DATA,
  type LetterPreset,
} from "@/data/tajweedData";
import {
  ZONE_THEMES,
  getZoneForPreset,
  loadMasteryStore,
  getServerMasteryStore,
  subscribeMasteryStore,
} from "@/data/masteryData";
import {
  Play,
  Volume2,
  Loader2,
  RotateCcw,
  Eye,
  Palette,
  Layers,
  BookOpen,
  Sparkles,
  SlidersHorizontal,
  ChevronDown,
  ChevronUp,
  GraduationCap,
  ArrowRight,
  Check,
  Wind,
} from "lucide-react";

const FlowLesson = dynamic(() => import("@/components/tajweed/FlowLesson"));

type StudioLang = "en" | "ar" | "ml";
const langListeners = new Set<() => void>();

function subscribeLangStore(cb: () => void): () => void {
  langListeners.add(cb);
  if (typeof window === "undefined") return () => langListeners.delete(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === "tajweed_language") cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    langListeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

function getLangSnapshot(): StudioLang {
  if (typeof window === "undefined") return "en";
  try {
    const saved = window.localStorage.getItem("tajweed_language");
    if (saved === "ar" || saved === "en" || saved === "ml") return saved;
  } catch {}
  return "en";
}

function getServerLangSnapshot(): StudioLang {
  return "en";
}

export default function TajweedStudioPage() {
  const router = useRouter();
  const { teacherMode } = useTeacherMode();
  const lang = useSyncExternalStore(
    subscribeLangStore,
    getLangSnapshot,
    getServerLangSnapshot
  );
  const masteryStore = useSyncExternalStore(
    subscribeMasteryStore,
    loadMasteryStore,
    getServerMasteryStore
  );
  const masteredIds = useMemo(
    () =>
      Object.values(masteryStore.letters)
        .filter((item) => item.completedStages.length === 4)
        .map((item) => item.letterId),
    [masteryStore]
  );
  const [makhrajMode, setMakhrajMode] = useState<"learn" | "practice" | "flow">("learn");

  useEffect(() => {
    try {
      if (new URLSearchParams(window.location.search).get("tab") === "sifaat") {
        router.replace("/sifat");
      }
    } catch {}
  }, [router]);

  const changeLanguage = (nextLang: StudioLang) => {
    try {
      localStorage.setItem("tajweed_language", nextLang);
    } catch {}
    langListeners.forEach((cb) => cb());
  };

  const [currentLetter, setCurrentLetter] = useState<LetterPreset>(LETTER_PRESETS[0]);
  const [dhaadMode, setDhaadMode] = useState<"right" | "left" | "both">("right");
  const [showAnatomy, setShowAnatomy] = useState<boolean>(false);
  const [isGearsOpen, setIsGearsOpen] = useState<boolean>(false);

  const viewerRef = useRef<VocalTractViewerHandle | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (!viewerRef.current || target?.matches("input, textarea, button, select, [contenteditable]")) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        viewerRef.current?.adjustCameraElevation(0.035);
      } else if (e.key === "Shift") {
        viewerRef.current?.adjustCameraElevation(-0.035);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const [showMakhrajColors, setShowMakhrajColors] = useState<boolean>(true);
  const [showPalate, setShowPalate] = useState<boolean>(true);
  const [showUpperTeeth, setShowUpperTeeth] = useState<boolean>(true);
  const [upperTeethOpacity, setUpperTeethOpacity] = useState<number>(56);
  const [showLowerTeeth, setShowLowerTeeth] = useState<boolean>(true);
  const [gears, setGears] = useState<Record<string, number>>(() => ({ ...LETTER_PRESETS[0].gears }));
  const [gearsOverride, setGearsOverride] = useState<Record<string, number> | null>(null);

  const [isPlayingSimulation, setIsPlayingSimulation] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);

  const handleSimStateChange = useCallback(
    (state: { isPlaying: boolean; isAudioLoading: boolean; hasPlayedOnce: boolean }) => {
      setIsPlayingSimulation(state.isPlaying);
      setIsAudioLoading(state.isAudioLoading);
      setHasPlayedOnce(state.hasPlayedOnce);
    },
    []
  );

  useEffect(() => {
    return () => {
      stopLetterAudio();
    };
  }, []);

  const triggerSimulation = (playAudioOption: boolean | React.MouseEvent = true) => {
    const playAudio = typeof playAudioOption === "boolean" ? playAudioOption : true;
    viewerRef.current?.triggerSimulation(playAudio);
  };

  const handleResetToMakhraj = () => {
    setGearsOverride(null);
    setGears({ ...currentLetter.gears, upperOpacity: upperTeethOpacity });
    viewerRef.current?.resetToMakhraj();
  };

  const selectLetter = (preset: LetterPreset) => {
    stopLetterAudio();
    setIsPlayingSimulation(false);
    setCurrentLetter(preset);
    setGearsOverride(null);
    setGears({ ...preset.gears, upperOpacity: upperTeethOpacity });
  };

  const handleGearChange = (key: string, value: number) => {
    setGears((prev) => {
      const next = { ...prev, [key]: value };
      setGearsOverride(next);
      return next;
    });
    if (key === "upperOpacity") {
      setUpperTeethOpacity(value);
    }
  };

  const handleResetGears = () => {
    const neutral: Record<string, number> = {
      jawOpen: 20,
      tipElevation: 0,
      tipForward: 0,
      backIstila: 0,
      middleArch: 0,
      lateralSpread: 10,
      greenPointPos: 18,
      upperOpacity: 56,
    };
    setGears(neutral);
    setGearsOverride(neutral);
    setUpperTeethOpacity(56);
  };

  const currentZoneTheme = ZONE_THEMES[getZoneForPreset(currentLetter)];

  // Translations object
  const t = useMemo(() => {
    if (lang === 'ar') {
      return {
        studioTitle: 'استوديو التجويد ثلاثي الأبعاد',
        anatomy: 'أقسام الفم',
        anatomyPartCol: 'العضو',
        anatomyLettersCol: 'حروف المخرج',
        selectLetter: 'اختر الحرف:',
        simulate: 'تشغيل',
        simulateTitle: 'تشغيل الحركة والصوت (ألف ← المخرج)',
        resetMakhrajTitle: 'إعادة لموضع المخرج',
        resetView: 'إعادة العرض',
        makhrajColors: 'ألوان المخرج',
        palate: 'الحنك',
        upperTeeth: 'الأسنان العليا',
        lowerTeeth: 'الأسنان السفلى',
        dhaadVariants: 'أوجه نطق الضاد الثلاثة:',
        dhaadRight: '١. ضغط الأضراس اليمنى',
        dhaadLeft: '٢. ضغط الأضراس اليسرى',
        dhaadBoth: '٣. ضغط الأضراس معاً',
        shajariyyahNotice: 'الحروف الشجرية (وسط اللسان):',
        jeemLabel: '١. الجيم (قفل تام)',
        sheenLabel: '٢. الشين (فرجة التفشي)',
        yaaLabel: '٣. الياء (تضيق المخرج)',
        controls: 'التحكم الحركي في أعضاء النطق',
        reset: 'وضع السكون',
        firmPress: 'ضغط قوي',
        gentleTouch: 'تلامس لطيف',
        gumShelfBadge: 'اللثة ومقدم الحنك',
        tongueBadge: 'اللسان',
        toggleLanguage: 'English',
        makharijTab: 'مخارج',
        sifaatTab: 'صفات',
        sifaatSectionTitle: 'صفات الحروف (أحكام التجويد الصوتية)',
        sifaatSectionDesc: 'الصفات الصوتية اللازمة التي تميز الحروف المشتركة في المخرج الواحد وتحدد كيفيات خروجها.',
        withOppositesTitle: '١. الصفات المتضادة (ٱلصِّفَاتُ الْمُتَضَادَّةُ — ٤ أزواج)',
        withoutOppositesTitle: '٢. الصفات التي لا ضد لها (ٱلصِّفَاتُ الَّتِى لَيْسَ لَهَا الْأَضْدَادُ — ٧ صفات)',
        characteristicCol: 'الصفة',
        literalCol: 'المعنى اللغوي (مَعْنًى)',
        technicalCol: 'المعنى الاصطلاحي (سَانْكِيتِكَ أَرْتَهَمْ)',
        lettersCol: 'الحروف (حَرْفُكَلْ)',
        mnemonicCol: 'العبارة المجمِّعة',
        modalLettersTitle: 'الحروف المشتركة في هذه الصفة:',
        openIn3D: 'عرض في المخرج ثلاثي الأبعاد',
        close: 'إغلاق',
        letterSifaatTitle: 'صفات الحرف:',
        clickToExplain: 'انقر للشرح',
        filterAll: 'الكل (١٦)',
        filterOpposite: 'المتضادة (٤ أزواج)',
        filterNonOpposite: 'غير المتضادة (٧)'
      };
    }
    if (lang === 'ml') {
      return {
        studioTitle: '3D തജ്‌വീദ് സ്റ്റുഡിയോ',
        anatomy: 'അൽമഖാരിജ് (17)',
        anatomyPartCol: 'ക്രമം / പേര്',
        anatomyLettersCol: 'ഹർഫുകൾ',
        selectLetter: 'ഹർഫ് (الحرف):',
        simulate: 'പ്ലേ',
        simulateTitle: 'ഉച്ചാരണ ചലനവും ശബ്ദവും പ്ലേ ചെയ്യുക',
        resetMakhrajTitle: 'മഖ്റജ് വീണ്ടും കാണിക്കുക',
        resetView: 'റീസെറ്റ്',
        makhrajColors: 'മഖ്റജ് അടയാളങ്ങൾ',
        palate: 'അണ്ണാക്ക്',
        upperTeeth: 'മേൽപല്ലുകൾ',
        lowerTeeth: 'കീഴ്‌പല്ലുകൾ',
        dhaadVariants: 'ളാദ് (ض) — ളർസിയ്യത്ത്:',
        dhaadRight: '1. വലതുഭാഗത്തെ അണപ്പല്ലുകൾ',
        dhaadLeft: '2. ഇടതുഭാഗത്തെ അണപ്പല്ലുകൾ',
        dhaadBoth: '3. ഇരുഭാഗത്തെയും അണപ്പല്ലുകൾ',
        shajariyyahNotice: 'ശജരിയ്യത്ത് അക്ഷരങ്ങൾ:',
        jeemLabel: '1. ജീം (ج)',
        sheenLabel: '2. ശീൻ (ش)',
        yaaLabel: '3. യാഅ് (ي)',
        controls: 'ഉച്ചാരണ നിയന്ത്രണം',
        reset: 'യഥാർത്ഥ അവസ്ഥ',
        firmPress: 'ശക്തിയായി അമർത്തൽ',
        gentleTouch: 'നേർത്ത സ്പർശനം',
        gumShelfBadge: 'മോണ',
        tongueBadge: 'നാവ്',
        toggleLanguage: 'English',
        makharijTab: 'മഖാരിജ്',
        sifaatTab: 'സിഫാത്ത്',
        sifaatSectionTitle: 'സിഫാതുൽ ഹുറൂഫ്',
        sifaatSectionDesc: 'തജ്വീദിന്റെ ഫന്നിൽ മഖ്റജ് പോലെത്തന്നെ സിഫാതിനെ കുറിച്ചും അറിയൽ വളരെ പ്രധാനപ്പെട്ടതാകുന്നു.',
        withOppositesTitle: 'അസ്സിഫാതുൽ മുതളാദ്ദത്ത്',
        withoutOppositesTitle: 'വിപരീതമില്ലാത്ത സിഫതുകൾ (ളിദ്ദല്ലാത്തവ)',
        characteristicCol: 'സിഫത്ത്',
        literalCol: 'മഅ്ന',
        technicalCol: 'സാങ്കേതിക അർത്ഥവും ഹർഫുകളും',
        lettersCol: 'ഹർഫുകൾ',
        mnemonicCol: 'സൂചന വാക്യം',
        modalLettersTitle: 'ഈ സിഫത്തുള്ള ഹർഫുകൾ:',
        openIn3D: 'മഖ്റജിൽ കാണുക',
        close: 'അടയ്ക്കുക',
        letterSifaatTitle: 'സിഫാത്തുകൾ (صفات الحرف):',
        clickToExplain: 'വിശദീകരണത്തിന് ക്ലിക്ക് ചെയ്യുക',
        filterAll: 'എല്ലാം',
        filterOpposite: 'മുതളാദ്ദത്ത്',
        filterNonOpposite: 'ളിദ്ദല്ലാത്തവ'
      };
    }
    return {
      studioTitle: '3D Tajweed Studio',
      anatomy: 'Anatomy Parts (أقسام الفم)',
      anatomyPartCol: 'Part',
      anatomyLettersCol: 'Letters',
      selectLetter: 'Letter (الحرف):',
      simulate: 'Play',
      simulateTitle: 'Play Motion & Sound (ألف ← المخرج)',
      resetMakhrajTitle: 'Show Makhraj Position',
      resetView: 'Reset View',
      makhrajColors: 'Makhraj Marks',
      palate: 'Palate',
      upperTeeth: 'Upper Teeth',
      lowerTeeth: 'Lower Teeth',
      dhaadVariants: 'Letter Zad / Dhaad (ض) — 3 Articulation Variants:',
      dhaadRight: '1. Press Right Molars (يمين)',
      dhaadLeft: '2. Press Left Molars (يسار)',
      dhaadBoth: '3. Press Both Molars (كلاهما)',
      shajariyyahNotice: 'Middle Tongue Letters (الحروف الشجرية):',
      jeemLabel: '1. Jeem (ج) — 0.0 mm Seal (قفل تام)',
      sheenLabel: '2. Sheen (ش) — ~3.2 mm Gap (تفشٍّ)',
      yaaLabel: '3. Yaa (ي) — ~1.6 mm Arch (رخاوة)',
      controls: 'Mechanical Articulation Controls (التحكم بالمخرج)',
      reset: 'Neutral Pose',
      firmPress: 'Firm Press (ضغط)',
      gentleTouch: 'Gentle Touch (تلامس لطيف)',
      gumShelfBadge: 'Gum Shelf (اللثة)',
      tongueBadge: 'Tongue (اللسان)',
      toggleLanguage: 'عربي',
      makharijTab: 'Makharij',
      sifaatTab: 'Sifaat',
      sifaatSectionTitle: 'Sifaat al-Huroof (Characteristics of Arabic Letters)',
      sifaatSectionDesc: 'The essential phonetic attributes that distinguish letters sharing the same Makhraj.',
      withOppositesTitle: '1. Characteristics with Opposites (ٱلصِّفَاتُ الْمُتَضَادَّةُ — 4 Pairs)',
      withoutOppositesTitle: '2. Characteristics without Opposites (ٱلصِّفَاتُ الَّتِى لَيْسَ لَهَا الْأَضْدَادُ — 7 Sifaat)',
      characteristicCol: 'Characteristic (الصفة)',
      literalCol: 'Literal Meaning (المعنى اللغوي)',
      technicalCol: 'Technical Meaning (المعنى الاصطلاحي)',
      lettersCol: 'Letters (الحروف)',
      mnemonicCol: 'Mnemonic (العبارة)',
      modalLettersTitle: 'Letters with this characteristic:',
      openIn3D: 'View in 3D Makhraj',
      close: 'Close',
      letterSifaatTitle: 'Letter Sifaat (صفات الحرف):',
      clickToExplain: 'Click for details',
      filterAll: 'All (16)',
      filterOpposite: 'With Opposites (4 Pairs)',
      filterNonOpposite: 'Without Opposites (7)'
    };
  }, [lang]);

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-gray-950 text-slate-800 dark:text-gray-100 flex flex-col relative selection:bg-emerald-500 selection:text-white ${lang === 'ar' ? 'font-serif lang-ar' : lang === 'ml' ? 'lang-ml' : 'lang-en'}`} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
      <Navbar />

      {/* Ambient background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-200/40 dark:bg-emerald-950/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-sky-200/30 dark:bg-sky-950/20 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-indigo-200/30 dark:bg-indigo-950/20 rounded-full blur-[140px]" />
      </div>

      <main className="flex-1 max-w-[1500px] w-full mx-auto px-3 sm:px-5 py-4 flex flex-col gap-3 relative z-10">

        {/* Clean Studio Header */}
        <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-3 sm:p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>{t.studioTitle}</span>
            </h1>

            <div className="flex flex-wrap items-center p-1 bg-slate-100/90 dark:bg-gray-800/90 rounded-2xl border border-slate-200/80 dark:border-gray-700/80 text-xs font-bold shadow-inner">
              <button
                type="button"
                onClick={() => {
                  stopLetterAudio();
                  setMakhrajMode('learn');
                }}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  makhrajMode === 'learn'
                    ? 'bg-white dark:bg-gray-900 text-emerald-600 dark:text-emerald-400 shadow-sm border border-slate-200/60 dark:border-gray-700 font-black'
                    : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>{t.makharijTab}</span>
              </button>
              <button
                type="button"
                onClick={() => { stopLetterAudio(); setMakhrajMode("flow"); }}
                aria-pressed={makhrajMode === "flow"}
                className="px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer text-sky-700 dark:text-sky-300 aria-pressed:bg-sky-700 aria-pressed:text-white"
              >
                <Wind className="w-4 h-4" />
                {flowTitle[lang]}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopLetterAudio();
                  setMakhrajMode('practice');
                }}
                className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer ${
                  makhrajMode === 'practice'
                    ? 'bg-emerald-600 text-white shadow-sm font-black'
                    : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                <span>{lang === 'ar' ? 'تدريب المخارج' : lang === 'ml' ? 'പരിശീലനം' : 'Practice Makharij'}</span>
              </button>
            </div>
          </div>

          {/* Language Selector: English | العربية | മലയാളം */}
          <div className="flex items-center p-1 bg-slate-100/90 dark:bg-gray-800/90 rounded-2xl border border-slate-200/80 dark:border-gray-700/80 text-xs font-bold shadow-inner">
            <button
              type="button"
              onClick={() => changeLanguage('en')}
              className={`px-2.5 py-1 rounded-xl transition-all ${
                lang === 'en'
                  ? 'bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/60 dark:border-gray-700 font-black'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              English
            </button>
            <button
              type="button"
              onClick={() => changeLanguage('ar')}
              className={`px-2.5 py-1 rounded-xl transition-all arabic-font ${
                lang === 'ar'
                  ? 'bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/60 dark:border-gray-700 font-black'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              العربية
            </button>
            <button
              type="button"
              onClick={() => changeLanguage('ml')}
              className={`px-2.5 py-1 rounded-xl transition-all ${
                lang === 'ml'
                  ? 'bg-white dark:bg-gray-900 text-indigo-600 dark:text-indigo-400 shadow-sm border border-slate-200/60 dark:border-gray-700 font-black'
                  : 'text-slate-600 dark:text-gray-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              മലയാളം
            </button>
          </div>
        </div>

        {teacherMode && (
          <div className="rounded-2xl px-3.5 py-2 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" />
              Teacher Mode: Jump directly
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMakhrajMode("learn")}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-amber-200 dark:border-amber-800 font-bold text-amber-800 dark:text-amber-200 cursor-pointer"
              >
                3D Makhraj Explorer
              </button>
              <button
                type="button"
                onClick={() => setMakhrajMode("practice")}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer"
              >
                4-Stage Makhraj Practice
              </button>
              <Link
                href={`/learn/${currentLetter.id}`}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-amber-200 dark:border-amber-800 font-bold text-amber-800 dark:text-amber-200"
              >
                Open {currentLetter.letter} Full Page
              </Link>
            </div>
          </div>
        )}

                {/* Desktop 2-Column Layout (Makharijul Huroof: 3D Simulator & Letter Controls) */}
        {makhrajMode === "flow" ? (
          <FlowLesson letter={currentLetter} selectLetter={selectLetter} lang={lang} />
        ) : makhrajMode === 'learn' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-start">

          {/* Left Column (Desktop): Letter Selection + 3D Viewport + 2 Divs under 3D */}
          <div className="lg:col-span-7 flex flex-col gap-3">

            {/* All 28 Arabic Letters Bar (in Anatomical Order: 6 Throat + 22 Oral) */}
            <section className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-2.5 sm:p-3 shadow-sm flex flex-col gap-2">
              <div className="flex items-center justify-between px-1 text-xs">
                <span className="font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider text-[11px]">
                  {lang === 'ar' ? 'حروف الهجاء حسب ترتيب المخارج (من أقصى الحلق إلى الشفتين):' : lang === 'ml' ? 'അക്ഷരങ്ങൾ മഖ്റജ് ക്രമത്തിൽ (തൊണ്ട മുതൽ ചുണ്ട് വരെ):' : 'Letters in Anatomical Order (Bottom Throat → Lips):'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                {LETTER_PRESETS.map((preset, pIdx) => {
                  const isSelected = preset.id === currentLetter.id;
                  const isFirstThroatAqsa = pIdx === 0;
                  const isFirstThroatWasat = pIdx === 2;
                  const isFirstThroatAdna = pIdx === 4;
                  const isFirstBackRoot = pIdx === 6;
                  const isFirstMidTongue = pIdx === 8;
                  const isFirstTongueEdge = pIdx === 11;
                  const isFirstTongueTip = pIdx === 13;
                  const isFirstLips = pIdx === 24;
                  
                  return (
                    <div key={preset.id} className="flex items-center gap-1.5 shrink-0">
                      {isFirstThroatAqsa && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-sky-50 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 border border-sky-200 dark:border-sky-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'أقصى الحلق' : lang === 'ml' ? 'അടിത്തൊണ്ട' : 'Bottom Throat'}
                        </span>
                      )}
                      {isFirstThroatWasat && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'وسط الحلق' : lang === 'ml' ? 'നടു തൊണ്ട' : 'Mid Throat'}
                        </span>
                      )}
                      {isFirstThroatAdna && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'أدنى الحلق' : lang === 'ml' ? 'മേൽതൊണ്ട' : 'Top Throat'}
                        </span>
                      )}
                      {isFirstBackRoot && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'أقصى اللسان' : lang === 'ml' ? 'നാവിന്റെ മുരട്' : 'Back Root'}
                        </span>
                      )}
                      {isFirstMidTongue && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'وسط اللسان' : lang === 'ml' ? 'നാവിന്റെ മധ്യം' : 'Middle Tongue'}
                        </span>
                      )}
                      {isFirstTongueEdge && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'حافة اللسان' : lang === 'ml' ? 'നാവിന്റെ അരിക്' : 'Tongue Edge'}
                        </span>
                      )}
                      {isFirstTongueTip && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'طرف اللسان' : lang === 'ml' ? 'നാവിന്റെ തുമ്പ്' : 'Tongue Tip'}
                        </span>
                      )}
                      {isFirstLips && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-xl bg-orange-50 dark:bg-orange-950/60 text-orange-700 dark:text-orange-300 border border-orange-200 dark:border-orange-800/60 whitespace-nowrap select-none">
                          {lang === 'ar' ? 'الشفتان' : lang === 'ml' ? 'ചുണ്ടുകൾ' : 'Lips'}
                        </span>
                      )}

                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <button
                          onClick={() => selectLetter(preset)}
                          className={`min-w-[3.25rem] h-12 sm:h-14 px-3.5 py-1 rounded-2xl font-bold transition-all flex items-center justify-center shrink-0 border active:scale-95 ${
                            isSelected
                              ? 'bg-emerald-600 text-white border-emerald-500 shadow-md shadow-emerald-500/20 scale-105'
                              : 'bg-slate-100/80 dark:bg-gray-800/80 text-slate-700 dark:text-gray-300 border-slate-200/60 dark:border-gray-700 hover:bg-slate-200 dark:hover:bg-gray-700'
                          }`}
                        >
                          <span className="arabic-font text-3xl sm:text-4xl leading-none font-bold">{preset.letter}</span>
                        </button>
                        <Link
                          href={`/learn/${preset.id}`}
                          title={`Practice ${preset.tag}`}
                          className={`inline-flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full border transition-all whitespace-nowrap ${
                            masteredIds.includes(preset.id)
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                              : 'bg-white dark:bg-gray-900 text-slate-500 dark:text-gray-400 border-slate-200/80 dark:border-gray-700 hover:text-emerald-600 hover:border-emerald-300 dark:hover:text-emerald-300'
                          }`}
                        >
                          {masteredIds.includes(preset.id) && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          <span>{lang === 'ar' ? 'تدرّب' : lang === 'ml' ? 'പഠിക്കുക' : 'Learn'}</span>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3D Viewport Section */}
            <section className="flex flex-col gap-2">
              {/* 3D Canvas Container */}
              <div className="bg-slate-100 dark:bg-gray-950 overflow-hidden shadow-inner relative w-full rounded-3xl border border-slate-200/80 dark:border-gray-800 h-[360px] sm:h-[420px] lg:h-[460px]">
                <VocalTractViewer
                  ref={viewerRef}
                  letter={currentLetter}
                  showMakhrajColors={showMakhrajColors}
                  showAnatomy={showAnatomy}
                  showPalate={showPalate}
                  showUpperTeeth={showUpperTeeth}
                  showLowerTeeth={showLowerTeeth}
                  upperTeethOpacity={upperTeethOpacity}
                  dhaadMode={dhaadMode}
                  gearsOverride={gearsOverride}
                  paused={false}
                  showControls
                  lang={lang}
                  className="w-full h-full"
                  onSimStateChange={handleSimStateChange}
                />
              </div>

                  {/* Div 1 under 3D Section: Viewport Toggles Toolbar */}
                  <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-2xl sm:rounded-3xl p-2 sm:p-2.5 shadow-sm flex flex-wrap items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs">
                    <button type="button" disabled={isPlayingSimulation}
                      onClick={() => viewerRef.current?.triggerSimulation(false)}
                      className="rounded-xl bg-slate-900 px-3 py-1.5 font-bold disabled:opacity-60 cursor-pointer">
                      <span className="text-cyan-300">▶ • {lang === "ar" ? "الهواء" : lang === "ml" ? "വായു" : "Air"}</span>
                      <span className="text-amber-300"> ◎ {lang === "ar" ? "الصوت" : lang === "ml" ? "ശബ്ദം" : "Sound"}</span>
                    </button>
                    {/* Anatomy Parts Toggle Button */}
                    <button
                      type="button"
                      onClick={() => {
                        const next = !showAnatomy;
                        setShowAnatomy(next);
                        viewerRef.current?.markDirty(4);
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl font-bold border transition-all flex items-center gap-1.5 whitespace-nowrap select-none shrink-0 ${
                        showAnatomy
                          ? 'bg-sky-600 text-white border-sky-500 shadow-sm'
                          : 'bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-gray-300 border-slate-200 dark:border-gray-700 hover:bg-slate-200 dark:hover:bg-gray-700'
                      }`}
                      title={t.anatomy}
                    >
                      <Layers className="w-3.5 h-3.5 shrink-0" />
                      <span>
                        {lang === 'en' ? (
                          <>
                            <span>Anatomy Parts</span>
                            <span className="hidden md:inline"> (أقسام الفم)</span>
                          </>
                        ) : (
                          t.anatomy
                        )}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !showMakhrajColors;
                        setShowMakhrajColors(next);
                        viewerRef.current?.markDirty(4);
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl font-bold border transition-all flex items-center gap-1.5 whitespace-nowrap select-none shrink-0 ${
                        showMakhrajColors
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                          : 'bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400 border-slate-200 dark:border-gray-700 hover:bg-slate-200 dark:hover:bg-gray-700'
                      }`}
                      title={t.makhrajColors}
                    >
                      <Palette className="w-3.5 h-3.5 shrink-0" />
                      <span>{t.makhrajColors}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !showPalate;
                        setShowPalate(next);
                        viewerRef.current?.applyVisibility({ showPalate: next });
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl font-bold border transition-all flex items-center gap-1.5 whitespace-nowrap select-none shrink-0 ${
                        showPalate
                          ? 'bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-white border-slate-300 dark:border-gray-700 shadow-sm'
                          : 'opacity-50 border-transparent text-slate-400 hover:opacity-80'
                      }`}
                      title={t.palate}
                    >
                      <span>{t.palate}</span>
                    </button>

                    <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-100 dark:bg-gray-800 px-2 sm:px-2.5 py-1 rounded-xl sm:rounded-2xl border border-slate-200 dark:border-gray-700 shrink-0 select-none">
                      <button
                        type="button"
                        onClick={() => {
                          const next = !showUpperTeeth;
                          setShowUpperTeeth(next);
                          viewerRef.current?.applyVisibility({ showUpperTeeth: next });
                        }}
                        className="font-bold flex items-center gap-1 text-slate-700 dark:text-gray-300 whitespace-nowrap cursor-pointer"
                        title={t.upperTeeth}
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span className="hidden sm:inline">{t.upperTeeth}</span>
                      </button>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={upperTeethOpacity}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setUpperTeethOpacity(val);
                          viewerRef.current?.applyUpperOpacity(val);
                        }}
                        className="w-12 sm:w-16 accent-emerald-500 cursor-pointer"
                        title={`${t.upperTeeth} Opacity`}
                      />
                      <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400 min-w-[26px] text-end">{upperTeethOpacity}%</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const next = !showLowerTeeth;
                        setShowLowerTeeth(next);
                        viewerRef.current?.applyVisibility({ showLowerTeeth: next });
                      }}
                      className={`px-2.5 sm:px-3 py-1.5 rounded-xl sm:rounded-2xl font-bold border transition-all flex items-center gap-1.5 whitespace-nowrap select-none shrink-0 ${
                        showLowerTeeth
                          ? 'bg-slate-100 dark:bg-gray-800 text-slate-800 dark:text-white border-slate-300 dark:border-gray-700 shadow-sm'
                          : 'opacity-50 border-transparent text-slate-400 hover:opacity-80'
                      }`}
                      title={t.lowerTeeth}
                    >
                      <span>{t.lowerTeeth}</span>
                    </button>

                    {/* Viewport Actions: Reset to Makhraj (after Play) & Play */}
                    <div className="ms-auto flex items-center gap-1.5 shrink-0">
                      {hasPlayedOnce && (
                        <button
                          type="button"
                          onClick={handleResetToMakhraj}
                          title={t.resetMakhrajTitle}
                          aria-label={t.resetMakhrajTitle}
                          className="p-2 sm:p-2.5 rounded-xl sm:rounded-2xl font-bold shadow-md transition-all flex items-center justify-center select-none shrink-0 bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 border border-slate-200 dark:border-gray-700 active:scale-95 cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4 shrink-0" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => triggerSimulation(true)}
                        disabled={isPlayingSimulation || isAudioLoading}
                        title={t.simulateTitle}
                        aria-label={t.simulateTitle}
                        className={`p-2 sm:p-2.5 rounded-xl sm:rounded-2xl font-bold shadow-md transition-all flex items-center justify-center select-none shrink-0 ${
                          isPlayingSimulation || isAudioLoading
                            ? 'bg-emerald-700/80 text-white shadow-emerald-700/20 cursor-not-allowed opacity-90'
                            : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20 active:scale-95 cursor-pointer'
                        }`}
                      >
                        {isPlayingSimulation ? (
                          <Volume2 className="w-4 h-4 shrink-0 animate-pulse" />
                        ) : isAudioLoading ? (
                          <Loader2 className="w-4 h-4 shrink-0 animate-spin" />
                        ) : (
                          <Play className="w-4 h-4 fill-current shrink-0" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Div 2 under 3D Section: 17 Makharij Reference Table */}
                  {showAnatomy ? (
                    <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-2xl shadow-sm overflow-hidden">
                      <div className="p-3 border-b border-slate-200/80 dark:border-gray-800 flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-800 dark:text-white">
                          {lang === 'ar' ? 'جدول المخارج الـ ١٧' : lang === 'ml' ? 'അൽമഖാരിജ് (17)' : 'The 17 Makharij'}
                        </span>
                      </div>
                      <div className="max-h-60 overflow-y-auto">
                        <table className="w-full text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-50/90 dark:bg-gray-800/70 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400 border-b border-slate-200/80 dark:border-gray-800 sticky top-0">
                              <th className="py-1.5 px-2.5 text-start w-10">{lang === 'ar' ? 'رقم' : lang === 'ml' ? 'ക്രമം' : 'No.'}</th>
                              <th className="py-1.5 px-2 text-start">{lang === 'ar' ? 'الحروف' : lang === 'ml' ? 'അക്ഷരങ്ങൾ' : 'Letters'}</th>
                              <th className="py-1.5 px-2 text-start">{lang === 'ar' ? 'الاسم' : lang === 'ml' ? 'പേര്' : 'Name'}</th>
                              <th className="py-1.5 px-2 text-start">{lang === 'ar' ? 'المخرج' : lang === 'ml' ? 'മഖ്റജ്' : 'Exit Spot'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-gray-800/80">
                            {MAKHARIJ_17_DATA.map(row => (
                              <tr key={row.num} className="hover:bg-slate-50/70 dark:hover:bg-gray-800/40 transition-colors">
                                <td className="py-1.5 px-2.5 font-bold text-slate-400">{row.num}</td>
                                <td className="py-1.5 px-2 font-bold arabic-font text-sm text-emerald-600 dark:text-emerald-400">{row.letters}</td>
                                <td className="py-1.5 px-2 text-slate-700 dark:text-gray-300 font-medium">
                                  {lang === 'ar' ? row.nameAr : lang === 'ml' ? row.nameMl : row.nameEn}
                                </td>
                                <td className="py-1.5 px-2 text-slate-600 dark:text-gray-400">
                                  {lang === 'ar' ? row.makhrajAr : lang === 'ml' ? row.makhrajMl : row.makhrajEn}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-2xl px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-gray-300 shadow-sm">
                      <div className="flex flex-wrap items-center gap-3 font-medium">
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-md bg-[#0d6828] border border-emerald-400"></span>
                          <span>{t.firmPress}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-md bg-[#7be89a] border border-emerald-200"></span>
                          <span>{t.gentleTouch}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-md bg-[#eab368] border border-yellow-200"></span>
                          <span>{t.gumShelfBadge}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-md bg-[#8c3246]"></span>
                          <span>{t.palate}</span>
                        </span>
                        <span className="flex items-center gap-1.5">
                          <span className="w-2.5 h-2.5 rounded-md bg-[#b83b44]"></span>
                          <span>{t.tongueBadge}</span>
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {lang === 'ar' ? 'سحب للتدوير • عجلة للتقريب' : lang === 'ml' ? 'തിരിക്കാൻ ഡ്രാഗ് ചെയ്യുക • സൂം ചെയ്യാൻ വീൽ തിരിക്കുക' : 'Drag to rotate • Wheel to zoom'}
                      </span>
                    </div>
                  )}

            </section>

          </div>

          {/* Right Column (Desktop): Selected Letter Info & Controls */}
          <div className="lg:col-span-5 flex flex-col gap-3">

            {/* Selected Letter Information (Small, Compact Space) */}
            <section className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-3.5 sm:p-4 shadow-sm flex flex-col gap-2.5">
              <div className="flex flex-col items-center justify-center text-center gap-2 py-1">
                <div
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800/80 flex items-center justify-center select-none shadow-sm overflow-hidden"
                >
                  <span
                    className="arabic-font !text-5xl sm:!text-6xl font-bold text-indigo-600 dark:text-indigo-400 !leading-none flex items-center justify-center text-center w-full h-full select-none pointer-events-none"
                  >
                    {currentLetter.letter}
                  </span>
                </div>
                <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  {lang === 'ar' ? currentLetter.ar.title : lang === 'ml' ? (currentLetter.ml?.title || currentLetter.ar.title) : currentLetter.en.title}
                </h2>
              </div>

              {/* Makhraj Articulation Description */}
              <p className="text-xs text-slate-600 dark:text-gray-300 leading-relaxed bg-slate-50 dark:bg-gray-800/50 p-2.5 rounded-2xl border border-slate-100 dark:border-gray-700/60 text-center">
                {lang === 'ar' ? currentLetter.ar.desc : lang === 'ml' ? (currentLetter.ml?.desc || currentLetter.en.desc) : currentLetter.en.desc}
              </p>

              {/* Entry link to the Interactive 4-Stage Makhraj Mastery Lesson */}
              <div className="flex flex-col gap-2">
                <Link
                  href={`/learn/${currentLetter.id}`}
                  className={`w-full py-2.5 px-4 rounded-2xl border font-bold text-xs sm:text-sm flex items-center justify-between gap-2 transition-all active:scale-[0.98] shadow-xs ${currentZoneTheme.bgSoft} ${currentZoneTheme.border} ${currentZoneTheme.textStrong} ${currentZoneTheme.bgHover}`}
                >
                  <span className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>
                      {lang === 'ar'
                        ? `تدريب مخرج حرف ${currentLetter.letter} (٤ مراحل)`
                        : lang === 'ml'
                        ? `${currentLetter.letter} മഖ്റജ് പരിശീലിക്കുക (4 ഘട്ടങ്ങൾ)`
                        : `Practice ${currentLetter.letter} Makhraj — 4 Stages`}
                    </span>
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>



              {/* Throat Letter Student Learning Aids: Twin Comparison + Feel It on Neck */}
              {lang !== 'ml' && currentLetter.isThroat && (
                <div className="flex flex-col gap-2.5">
                  {/* Same Spot, Different Sound! (Twin Comparison Box) */}
                  {currentLetter.throatTwinId && (() => {
                    const twin = LETTER_PRESETS.find(p => p.id === currentLetter.throatTwinId);
                    if (!twin) return null;
                    return (
                      <div className="bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700/80 rounded-2xl p-3 flex flex-col gap-2 shadow-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                            <span>{lang === 'ar' ? 'الفرق بين التوأمين (نفس المخرج)' : 'Same Spot, Different Sound!'}</span>
                          </span>
                          <button
                            type="button"
                            onClick={() => selectLetter(twin)}
                            className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800/60 hover:bg-emerald-100 transition-all cursor-pointer"
                          >
                            {lang === 'ar' ? `مقارنة ${twin.letter} ←` : `Compare ${twin.letter} →`}
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {/* Active Letter Box */}
                          <div className="rounded-xl p-2 bg-emerald-50/80 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 flex flex-col gap-1">
                            <div className="flex items-center justify-between">
                              <span className="arabic-font text-2xl font-bold text-emerald-700 dark:text-emerald-300 leading-none">{currentLetter.letter}</span>
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900/80 text-emerald-800 dark:text-emerald-200">
                                {currentLetter.isHeavy ? (lang === 'ar' ? 'مفخم' : 'Heavy') : (lang === 'ar' ? 'مرقق' : 'Light')}
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-slate-700 dark:text-gray-200 leading-tight">
                              {lang === 'ar' ? currentLetter.twinSummary?.ar : currentLetter.twinSummary?.en}
                            </span>
                          </div>
                          {/* Twin Letter Box */}
                          <div
                            onClick={() => selectLetter(twin)}
                            className="rounded-xl p-2 bg-white dark:bg-gray-900/80 border border-slate-200 dark:border-gray-700 hover:border-emerald-400 transition-all cursor-pointer flex flex-col gap-1"
                          >
                            <div className="flex items-center justify-between">
                              <span className="arabic-font text-2xl font-bold text-slate-700 dark:text-gray-300 leading-none">{twin.letter}</span>
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-400">
                                {twin.isHeavy ? (lang === 'ar' ? 'مفخم' : 'Heavy') : (lang === 'ar' ? 'مرقق' : 'Light')}
                              </span>
                            </div>
                            <span className="text-[10px] font-medium text-slate-600 dark:text-gray-400 leading-tight">
                              {lang === 'ar' ? twin.twinSummary?.ar : twin.twinSummary?.en}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Feel It On Your Own Neck! (2-Finger Touch Guide) */}
                  <div className="bg-gradient-to-br from-slate-50 to-emerald-50/50 dark:from-gray-900 dark:to-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/60 rounded-2xl p-3 flex items-start gap-2.5 shadow-xs">
                    <span className="text-xl select-none shrink-0 mt-0.5">✌️</span>
                    <div className="flex flex-col gap-1">
                      <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wide">
                        {lang === 'ar' ? 'جرّب بيدك الآن (اللمس الحسي)' : 'Try It With 2 Fingers! (Feel It On Neck)'}
                      </span>
                      <p className="text-[11px] text-slate-700 dark:text-gray-300 leading-relaxed font-medium">
                        {lang === 'ar' ? currentLetter.fingerGuide?.ar : currentLetter.fingerGuide?.en}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Zad (ض) 3 Variants Pill Switcher */}
              {lang !== 'ml' && currentLetter.id === 'dhaad' && (
                <div className="bg-emerald-50/70 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800/80 rounded-2xl p-2 flex flex-col gap-1.5 shadow-sm">
                  <span className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5 px-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{t.dhaadVariants}</span>
                  </span>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => setDhaadMode('right')}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${
                        dhaadMode === 'right'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white/80 dark:bg-gray-900/80 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-800'
                      }`}
                    >
                      {t.dhaadRight}
                    </button>
                    <button
                      onClick={() => setDhaadMode('left')}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${
                        dhaadMode === 'left'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white/80 dark:bg-gray-900/80 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-800'
                      }`}
                    >
                      {t.dhaadLeft}
                    </button>
                    <button
                      onClick={() => setDhaadMode('both')}
                      className={`py-1.5 px-2 rounded-xl text-xs font-bold transition-all ${
                        dhaadMode === 'both'
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-white/80 dark:bg-gray-900/80 text-slate-700 dark:text-gray-300 border border-slate-200 dark:border-gray-800'
                      }`}
                    >
                      {t.dhaadBoth}
                    </button>
                  </div>
                </div>
              )}
            </section>

            {/* Collapsible Mechanical Controls Accordion */}
            <section className="bg-white/90 dark:bg-gray-900/90 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl shadow-sm overflow-hidden transition-all">
              <div
                onClick={() => setIsGearsOpen(!isGearsOpen)}
                className="p-4 flex items-center justify-between cursor-pointer hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors select-none"
              >
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <SlidersHorizontal className="w-4 h-4" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {t.controls}
                  </h3>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResetGears();
                    }}
                    className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-300 text-xs font-bold transition-all flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{t.reset}</span>
                  </button>
                  <div className="text-slate-400">
                    {isGearsOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>
              </div>

              {isGearsOpen && (
                <div className="p-4 pt-1 border-t border-slate-100 dark:border-gray-800 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {GEAR_DEFINITIONS.map(def => {
                    const val = Math.round(gears[def.key] ?? 0);
                    return (
                      <div key={def.key} className="bg-slate-50 dark:bg-gray-800/60 border border-slate-200/60 dark:border-gray-700 p-2.5 rounded-2xl flex flex-col justify-between gap-1.5 shadow-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-slate-800 dark:text-white line-clamp-1">
                            {lang === 'ar' ? def.ar : def.en}
                          </span>
                          <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-lg bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-slate-800 dark:text-white">
                            {val}{def.unit}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleGearChange(def.key, Math.max(def.min, val - def.step))}
                            className="w-7 h-7 rounded-xl bg-white dark:bg-gray-900 hover:bg-emerald-500 hover:text-white text-slate-700 dark:text-gray-300 font-black text-xs border border-slate-200 dark:border-gray-700 flex items-center justify-center transition-all"
                          >
                            -
                          </button>
                          <input
                            type="range"
                            min={def.min}
                            max={def.max}
                            step={def.step}
                            value={val}
                            onChange={(e) => handleGearChange(def.key, parseInt(e.target.value, 10))}
                            className="flex-1 accent-emerald-500 cursor-pointer"
                          />
                          <button
                            type="button"
                            onClick={() => handleGearChange(def.key, Math.min(def.max, val + def.step))}
                            className="w-7 h-7 rounded-xl bg-white dark:bg-gray-900 hover:bg-emerald-500 hover:text-white text-slate-700 dark:text-gray-300 font-black text-xs border border-slate-200 dark:border-gray-700 flex items-center justify-center transition-all"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

          </div>

        </div>
        ) : (
          <MakhrajPractice
            letterId={currentLetter.id}
            onSelectLetter={(nextId) => {
              const nextPreset = LETTER_PRESETS.find((p) => p.id === nextId);
              if (nextPreset) selectLetter(nextPreset);
            }}
          />
        )}

      </main>
    </div>
  );
}

