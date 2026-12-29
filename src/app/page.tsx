"use client";

import { useEffect, useState, useRef, useMemo, useCallback, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import { useTeacherMode } from "@/context/TeacherModeContext";
import MakhrajPractice from "@/components/practice/MakhrajPractice";
import { stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import VocalTractViewer, { type VocalTractViewerHandle } from "@/components/tajweed/VocalTractViewer";
import PlaybackControls, { type LessonFrame } from "@/components/tajweed/PlaybackControls";
import { sukoonProfile } from "@/components/tajweed/sukoon";
import { defaultOpacity } from "@/components/tajweed/mouthSurface";
import { flowTitle, labels } from "@/components/tajweed/flowText";
import {
  GEAR_DEFINITIONS,
  LETTER_PRESETS,
  MAKHARIJ_17_DATA,
  type LetterPreset,
} from "@/data/tajweedData";
import {
  loadMasteryStore,
  getServerMasteryStore,
  subscribeMasteryStore,
} from "@/data/masteryData";
import {
  RotateCcw, Palette, Layers, BookOpen, SlidersHorizontal, ChevronDown,
  GraduationCap, ArrowRight, Check, Wind, MapPin, Box, Globe2, Move3d, ArrowLeftRight, ArrowUpRight,
} from "lucide-react";
import { LetterArrows, LetterPicker, MobileLetterPicker, useLetterOrder } from "@/components/tajweed/LetterPicker";
import ViewerTools from "@/components/tajweed/ViewerTools";
import ui from "@/components/tajweed/Studio.module.css";
import player from "@/components/tajweed/Player.module.css";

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

function studioLabels(lang: StudioLang) {
  const word = (en: string, ar: string, ml: string) => ({ en, ar, ml })[lang];
  return {
    title: word("Makhraj Explorer", "مخارج الحروف", "മഖ്റജ് പഠനം"),
    model: word("3D view", "عرض ثلاثي الأبعاد", "3D കാഴ്ച"),
    practice: word("Practice", "تدريب", "പരിശീലനം"),
    language: word("Language", "اللغة", "ഭാഷ"),
    cutaway: word("Side cutaway", "مقطع جانبي", "അകക്കാഴ്ച"),
    layers: word("Model layers", "طبقات النموذج", "മോഡൽ പാളികൾ"),
    anatomy: word("Anatomy", "أقسام الفم", "വായിലെ ഭാഗങ്ങൾ"),
    makhrajColors: word("Makhraj marks", "علامات المخرج", "മഖ്റജ് അടയാളങ്ങൾ"),
    resetView: word("Reset layers and view", "إعادة ضبط الطبقات والعرض", "പഴയ ദൃശ്യം"),
    gumShelfBadge: word("Gum shelf (اللثة)", "اللثة ومقدم الحنك", "മോണ"),
    palate: word("Palate", "الحنك", "അണ്ണാക്ക്"),
    tongueBadge: word("Tongue (اللسان)", "اللسان", "നാവ്"),
    upperTeeth: word("Upper teeth", "الأسنان العليا", "മുകളിലെ പല്ലുകൾ"),
    lowerTeeth: word("Lower teeth", "الأسنان السفلى", "താഴത്തെ പല്ലുകൾ"),
    lips: word("Lips", "الشفتان", "ചുണ്ടുകൾ"),
    firmPress: word("Contact", "تلامس", "സ്പർശനം"),
    gentleTouch: word("Narrow gap or light touch", "فرجة ضيقة أو تلامس خفيف", "ചെറിയ വിടവ് അല്ലെങ്കിൽ നേരിയ സ്പർശനം"),
    dhaadVariants: word("Tongue contact with upper molars", "ملامسة الأضراس العليا", "അണപ്പല്ലുകളിൽ തൊടുന്ന ഭാഗം"),
    dhaadRight: word("Right", "اليمنى", "വലത്"),
    dhaadLeft: word("Left", "اليسرى", "ഇടത്"),
    dhaadBoth: word("Both sides", "الجانبان", "ഇരുവശവും"),
    compare: word("Same makhraj, different sounds", "مخرج واحد وصوتان مختلفان", "ഒരേ മഖ്റജ്, വ്യത്യസ്ത ശബ്ദം"),
    heavy: word("Heavy", "مفخم", "കനത്തിൽ"),
    light: word("Light", "مرقق", "നേർത്ത്"),
    teacher: word("Teacher mode", "وضع المعلم", "അധ്യാപക മോഡ്"),
    openLesson: word("Open lesson", "فتح الدرس", "പാഠം തുറക്കൂ"),
    controls: word("Articulation controls", "التحكم في أعضاء النطق", "ഉച്ചാരണ നിയന്ത്രണം"),
    reset: word("Neutral pose", "وضع السكون", "യഥാർത്ഥ അവസ്ഥ"),
    stages: word("4 stages", "٤ مراحل", "4 ഘട്ടങ്ങൾ"),
    table: word("The 17 makharij", "جدول المخارج الـ ١٧", "അൽമഖാരിജ് (17)"),
    letters: word("Letters", "الحروف", "അക്ഷരങ്ങൾ"),
    name: word("Name", "الاسم", "പേര്"),
    place: word("Articulation point", "المخرج", "മഖ്റജ്"),
  };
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
  const [upperTeethOpacity, setUpperTeethOpacity] = useState(56);
  const [opacity, setOpacity] = useState(defaultOpacity);
  const [cutaway, setCutaway] = useState(true);
  const [gears, setGears] = useState<Record<string, number>>(() => ({ ...LETTER_PRESETS[0].gears }));
  const [gearsOverride, setGearsOverride] = useState<Record<string, number> | null>(null);

  const profile = useMemo(() => sukoonProfile(currentLetter), [currentLetter]);
  const showFrame = useCallback((sample: LessonFrame) => viewerRef.current?.showFrame(sample), []);

  const selectLetter = (preset: LetterPreset) => {
    stopLetterAudio();
    setCurrentLetter(preset);
    setGearsOverride(null);
    setGears({ ...preset.gears, upperOpacity: upperTeethOpacity });
  };

  const handleGearChange = (key: string, value: number) => {
    if (key === "upperOpacity") {
      setUpperTeethOpacity(value);
      return;
    }
    setGears((prev) => {
      const next = { ...prev, [key]: value };
      setGearsOverride(next);
      return next;
    });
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

  const t = studioLabels(lang);
  const order = useLetterOrder();
  const selection = { letter: currentLetter, lang, selectLetter, order };
  const twin = LETTER_PRESETS.find(item => item.id === currentLetter.throatTwinId);
  const info = currentLetter[lang] ?? currentLetter.en;
  const name = info.title.replace(/^Makhraj of /, "").split(" (")[0];
  const modes = [
    { id: "learn", icon: Box, label: t.model },
    { id: "flow", icon: Wind, label: flowTitle[lang] },
    { id: "practice", icon: GraduationCap, label: t.practice },
  ] as const;

  const resetView = () => {
    setOpacity(defaultOpacity);
    setCutaway(true);
    setUpperTeethOpacity(56);
    viewerRef.current?.resetCamera();
  };

  return (
    <div className={ui.shell}>
      <Navbar>
        <label className={ui.language}>
          <Globe2 size={16} />
          <span>{lang === "en" ? "English" : lang === "ar" ? "العربية" : "മലയാളം"}</span>
          <ChevronDown size={13} />
          <select aria-label={t.language} value={lang} onChange={event => changeLanguage(event.target.value as StudioLang)}>
            <option value="en">English</option>
            <option value="ar">العربية</option>
            <option value="ml">മലയാളം</option>
          </select>
        </label>
      </Navbar>
      <main className={`${ui.content} lang-${lang}`} lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
        <div className={ui.top}>
          <h1>{t.title}{lang !== "ar" && <span lang="ar" className="arabic-font text-2xl">مخارج الحروف</span>}</h1>
          <div className={ui.modes} role="group" aria-label={t.title}>
            {modes.map(({ id, icon: Icon, label }) => (
              <button type="button" key={id} aria-pressed={makhrajMode === id}
                onClick={() => { stopLetterAudio(); setMakhrajMode(id); }}>
                <Icon size={17} />{label}
              </button>
            ))}
          </div>
        </div>

        {teacherMode && (
          <div className={ui.teacher}>
            <GraduationCap size={17} />{t.teacher}
            <button type="button" onClick={() => setMakhrajMode("learn")}>{t.model}</button>
            <button type="button" onClick={() => setMakhrajMode("practice")}>{t.practice}</button>
            <Link href={`/learn/${currentLetter.id}`}>{t.openLesson} <ArrowUpRight size={15} /></Link>
          </div>
        )}

        {makhrajMode === "flow" ? (
          <FlowLesson letter={currentLetter} lang={lang} selectLetter={selectLetter} masteredIds={masteredIds} />
        ) : makhrajMode === "learn" ? (
          <>
            <MobileLetterPicker {...selection} />
            <div className={ui.workspace}>
              <section data-viewer className={player.player} aria-label={t.model}>
                <div className={player.stage}>
                  <VocalTractViewer
                    ref={viewerRef}
                    letter={currentLetter}
                    showMakhrajColors={!showAnatomy && showMakhrajColors}
                    showAnatomy={showAnatomy}
                    mouthOpacity={opacity}
                    cutaway={cutaway}
                    upperTeethOpacity={upperTeethOpacity}
                    dhaadMode={dhaadMode}
                    gearsOverride={gearsOverride}
                    paused={false}
                    showControls
                    lang={lang}
                    className={`w-full h-full ${player.model}`}
                  />
                  <div className={player.badge} dir="ltr">
                    <b lang="ar" className="arabic-font text-3xl">{currentLetter.phoneticSound}</b>
                    <span dir="auto">{labels[profile.breath][lang]} · {labels[profile.sound][lang]}</span>
                  </div>
                  <ViewerTools lang={lang} reset={resetView}>
                    <button type="button" className={player.cutaway} aria-pressed={cutaway}
                      onClick={() => setCutaway(value => !value)}>{t.cutaway}<i /></button>
                  </ViewerTools>
                  <span className={player.hint}><Move3d size={16} />{labels.rotate[lang]}</span>
                </div>
                <PlaybackControls profile={profile} lang={lang} onFrame={showFrame} />
              </section>
              <aside className={ui.sidebar}>
                <section className={`${ui.card} ${ui.letterCard}`}>
                  <div className={ui.letterHead}>
                    <div className={`${ui.glyph} arabic-font text-5xl`} lang="ar">{currentLetter.letter}</div>
                    <div>
                      <h2>{name}</h2>
                      <div className={ui.place}><MapPin size={15} />{info.zoneLabel}</div>
                    </div>
                    <LetterArrows {...selection} />
                  </div>
                  <p className={ui.description}>{currentLetter.practiceGuide?.[lang] ?? info.desc}</p>
                  {currentLetter.id === "dhaad" && (
                    <div className={ui.variants}>
                      <h3>{t.dhaadVariants}</h3>
                      {(["right", "left", "both"] as const).map((side, i) => (
                        <button type="button" key={side} aria-pressed={dhaadMode === side} onClick={() => setDhaadMode(side)}>
                          {[t.dhaadRight, t.dhaadLeft, t.dhaadBoth][i]}
                        </button>
                      ))}
                    </div>
                  )}
                  <Link href={`/learn/${currentLetter.id}`} className={ui.start}>
                    <GraduationCap size={19} />
                    {lang === "ar" ? `تدرّب على ${currentLetter.letter}` : lang === "ml" ? `${currentLetter.letter} പരിശീലിക്കുക` : `Practice ${name}`}
                    <span>{t.stages}</span>
                    <ArrowRight size={17} />
                  </Link>
                </section>
                <LetterPicker {...selection} masteredIds={masteredIds} />
              </aside>
              <section className={`${ui.card} ${ui.layers}`}>
                <div className={ui.sectionHead}>
                  <h2><Layers size={18} />{t.layers}</h2>
                  <div className={ui.layerActions}>
                    <button type="button" aria-pressed={showAnatomy} onClick={() => setShowAnatomy(value => !value)}>
                      <BookOpen size={15} />{t.anatomy}
                    </button>
                    <button type="button" aria-pressed={!showAnatomy && showMakhrajColors} onClick={() => {
                      setShowAnatomy(false);
                      setShowMakhrajColors(value => showAnatomy || !value);
                    }}>
                      <Palette size={15} />{t.makhrajColors}
                    </button>
                    <button type="button" onClick={resetView} title={labels.reset[lang]} aria-label={t.resetView}>
                      <RotateCcw size={15} />
                    </button>
                  </div>
                </div>
                <div className={ui.opacity}>
                  {([
                    ["gums", t.gumShelfBadge, "#df947c"],
                    ["palate", t.palate, "#ce7d9a"],
                    ["tongue", t.tongueBadge, "#e25370"],
                    ["upper", t.upperTeeth, "#c7a57a"],
                    ["lower", t.lowerTeeth, "#c7a57a"],
                    ["lips", t.lips, "#bb475f"],
                  ] as const).map(([part, label, color]) => {
                    const value = part === "upper" ? upperTeethOpacity : opacity[part];
                    if (part === "lips" && !currentLetter.showLips) return null;
                    return (
                      <label key={part}>
                        <span>
                          <i style={{ background: color }} />{label}
                          <output>{value}%</output>
                        </span>
                        <input type="range" min="0" max="100" value={value} aria-label={label} aria-valuetext={value + "%"}
                          style={{ "--value": value + "%" } as CSSProperties}
                          onChange={event => {
                            const next = event.target.valueAsNumber;
                            if (part === "upper") setUpperTeethOpacity(next);
                            else setOpacity(prev => ({ ...prev, [part]: next }));
                          }} />
                      </label>
                    );
                  })}
                </div>
                {!showAnatomy && showMakhrajColors && (
                  <div className={ui.legend}>
                    <span><i />{t.firmPress}</span>
                    <span><i />{t.gentleTouch}</span>
                  </div>
                )}
              </section>

              <div className={ui.extras}>
                {twin && (
                  <section className={`${ui.card} ${ui.compare}`}>
                    <h2><ArrowLeftRight size={18} />{t.compare}</h2>
                    {[currentLetter, twin].map(item => (
                      <button type="button" key={item.id} onClick={() => selectLetter(item)} aria-pressed={item === currentLetter}>
                        <b className="arabic-font text-2xl">{item.letter}</b>
                        <span>{item.twinSummary?.[lang]}</span>
                        <small>{item.isHeavy ? t.heavy : t.light}</small>
                        {item === twin ? <ArrowRight size={16} /> : <Check size={16} />}
                      </button>
                    ))}
                  </section>
                )}
                <section className={`${ui.card} ${ui.gears}`}>
                  <button type="button" aria-expanded={isGearsOpen} onClick={() => setIsGearsOpen(value => !value)}>
                    <SlidersHorizontal size={18} />{t.controls}<ChevronDown size={17} />
                  </button>
                  {isGearsOpen && (
                    <div>
                      <button type="button" onClick={handleResetGears}><RotateCcw size={14} />{t.reset}</button>
                      {GEAR_DEFINITIONS.map(def => {
                        const value = def.key === "upperOpacity" ? upperTeethOpacity : Math.round(gears[def.key] ?? 0);
                        const label = lang === "ar" ? def.ar : def.en;
                        return (
                          <div className={ui.gear} key={def.key}>
                            <label htmlFor={def.key}>{label}<output>{value}{def.unit}</output></label>
                            <button type="button" aria-label={`− ${label}`} onClick={() => handleGearChange(def.key, Math.max(def.min, value - def.step))}>−</button>
                            <input type="range" id={def.key} min={def.min} max={def.max} step={def.step} value={value}
                              onChange={event => handleGearChange(def.key, event.target.valueAsNumber)} />
                            <button type="button" aria-label={`+ ${label}`} onClick={() => handleGearChange(def.key, Math.min(def.max, value + def.step))}>+</button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </div>
            </div>
            {showAnatomy && (
              <section className={`${ui.card} ${ui.anatomy}`}>
                <h2>{t.table}</h2>
                <div>
                  <table>
                    <thead>
                      <tr><th>#</th><th>{t.letters}</th><th>{t.name}</th><th>{t.place}</th></tr>
                    </thead>
                    <tbody>
                      {MAKHARIJ_17_DATA.map(row => (
                        <tr key={row.num}>
                          <td>{row.num}</td>
                          <td className="arabic-font text-xl">{row.letters}</td>
                          <td>{lang === "ar" ? row.nameAr : lang === "ml" ? row.nameMl : row.nameEn}</td>
                          <td>{lang === "ar" ? row.makhrajAr : lang === "ml" ? row.makhrajMl : row.makhrajEn}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </>
        ) : (
          <MakhrajPractice
            letterId={currentLetter.id}
            onSelectLetter={(id) => {
              const preset = LETTER_PRESETS.find(item => item.id === id);
              if (preset) selectLetter(preset);
            }}
          />
        )}
      </main>
    </div>
  );
}
