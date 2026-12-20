"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Ear,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import {
  playLetterAudio,
  preloadLetterAudio,
  stopLetterAudio,
} from "@/components/tajweed/CleanLetterAudio";
import { LETTER_PRESETS, findPresetByLetter } from "@/data/tajweedData";
import {
  SIFAH_SENSORY_MAP,
  ZONE_THEMES,
  getLetterMasteryData,
  getSifatQuickRecallPair,
  type LetterMasteryData,
  type SortItem,
} from "@/data/masteryData";
import PracticeStepper, { type StageNumber } from "@/components/learn/PracticeStepper";
import {
  GentleFeedbackBanner,
  SifahIcon,
  SubStepHeader,
  playSoftFeedback,
} from "@/components/learn/learnHelpers";
import { useTeacherMode } from "@/context/TeacherModeContext";

const FEATURED_SIFAT_LETTERS = ["ب", "ق", "ص", "ش", "ح", "ض", "ر", "ل"];

interface SifatPracticeProps {
  initialLetterId?: string;
}

export default function SifatPractice({ initialLetterId }: SifatPracticeProps) {
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (initialLetterId && getLetterMasteryData(initialLetterId)) {
      return initialLetterId;
    }
    return (
      findPresetByLetter("ب")?.id ??
      LETTER_PRESETS[0]?.id ??
      ""
    );
  });

  const data =
    getLetterMasteryData(selectedId) ??
    getLetterMasteryData(LETTER_PRESETS[0]?.id || "");

  if (!data) return null;

  return (
    <SifatPracticeInner
      key={data.id}
      data={data}
      onSelectLetter={(nextId) => {
        stopLetterAudio();
        setSelectedId(nextId);
      }}
    />
  );
}

interface InnerProps {
  data: LetterMasteryData;
  onSelectLetter: (id: string) => void;
}

function SifatPracticeInner({ data, onSelectLetter }: InnerProps) {
  const { teacherMode } = useTeacherMode();
  const stepperTheme = ZONE_THEMES["ash-shafatan"];

  const [stage, setStage] = useState<StageNumber>(1);
  const [completedStages, setCompletedStages] = useState<number[]>([]);
  const [showAllLetters, setShowAllLetters] = useState(false);

  const markStageDone = (s: StageNumber) => {
    setCompletedStages((prev) =>
      prev.includes(s) ? prev : [...prev, s].sort((a, b) => a - b)
    );
  };

  // Stage 1: Sort (Sound <-> Sound across selectable Sifat sets)
  const sifatSortSets = data.stage1.sifatSortSets;
  const [sifatSetIndex, setSifatSetIndex] = useState(0);
  const activeSifatSort = sifatSortSets[sifatSetIndex] ?? data.stage1.sifatSort;
  const sortItems = activeSifatSort.items;
  const [selectedSortId, setSelectedSortId] = useState<string | null>(
    sortItems[0]?.presetId ?? null
  );
  const [sortedMap, setSortedMap] = useState<Record<string, "A" | "B">>({});
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [shakeSortId, setShakeSortId] = useState<string | null>(null);
  const [stage1Feedback, setStage1Feedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  // Stage 2: Match (Letter <-> Sensory Icon)
  const targetMatchIds = data.stage2.sifatMatch.targetSifahIds;
  const [matchedIcons, setMatchedIcons] = useState<string[]>([]);
  const [shakeIconId, setShakeIconId] = useState<string | null>(null);
  const [stage2Feedback, setStage2Feedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  // Stage 3: Identify (Ear Check — multiple confusable contrast pairs)
  const earTrainingSets = data.stage3.earTrainingSets;
  const [earSetIndex, setEarSetIndex] = useState(0);
  const activeEarSet = earTrainingSets[earSetIndex] ?? data.stage3.earTraining;
  const letterIndex = LETTER_PRESETS.findIndex((p) => p.id === data.id);
  const swapOrder =
    letterIndex >= 0 && (letterIndex + earSetIndex) % 2 === 1;
  const soundA = swapOrder ? activeEarSet.confusableLetter : data.letter;
  const soundB = swapOrder ? data.letter : activeEarSet.confusableLetter;
  const correctChoice: "A" | "B" = swapOrder ? "B" : "A";
  const [earSolved, setEarSolved] = useState(false);
  const [shakeEarChoice, setShakeEarChoice] = useState<"A" | "B" | null>(null);
  const [stage3Feedback, setStage3Feedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  // Stage 4: Name (Quick Recall — 1-2 Sifat chips)
  const recallPair = getSifatQuickRecallPair(data.preset);
  const [pickedRecallIds, setPickedRecallIds] = useState<string[]>([]);
  const [recallSolved, setRecallSolved] = useState(false);
  const [shakeRecallGroup, setShakeRecallGroup] = useState(false);
  const [stage4Feedback, setStage4Feedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  useEffect(() => {
    preloadLetterAudio(data.letter);
    data.stage3.earTrainingSets.forEach((pair) => {
      preloadLetterAudio(pair.confusableLetter);
    });
    data.stage1.sifatSortSets.forEach((set) => {
      set.items.forEach((item) => preloadLetterAudio(item.letter));
    });
    return () => {
      stopLetterAudio();
    };
  }, [data]);

  const remainingSortItems = sortItems.filter((item) => !sortedMap[item.presetId]);
  const allSorted = remainingSortItems.length === 0 && sortItems.length > 0;
  const allIconsMatched =
    targetMatchIds.length > 0 &&
    targetMatchIds.every((id) => matchedIcons.includes(id));

  // ---- Stage 1 Handlers ----
  const handleSelectSortCard = (item: SortItem) => {
    playLetterAudio(item.letter);
    setSelectedSortId(item.presetId);
    setStage1Feedback(null);
  };

  const handlePlaceInBucket = (bucketId: "A" | "B", itemOverrideId?: string) => {
    const activeId = itemOverrideId ?? selectedSortId;
    if (!activeId) return;
    const item = sortItems.find((i) => i.presetId === activeId);
    if (!item || sortedMap[item.presetId]) return;

    if (item.bucket === bucketId) {
      const nextMap = { ...sortedMap, [item.presetId]: bucketId };
      setSortedMap(nextMap);
      playSoftFeedback("success");

      const nextRemaining = sortItems.filter((i) => !nextMap[i.presetId]);
      setSelectedSortId(nextRemaining[0]?.presetId ?? null);

      if (nextRemaining.length === 0) {
        markStageDone(1);
        setStage1Feedback({
          kind: "success",
          message: "Sounds sorted! Next, match this letter to its sensory icon.",
        });
      } else {
        setStage1Feedback({
          kind: "success",
          message: `${item.letter} belongs in ${
            bucketId === "A"
              ? activeSifatSort.bucketA.label
              : activeSifatSort.bucketB.label
          }.`,
        });
      }
    } else {
      playSoftFeedback("hint");
      setShakeSortId(item.presetId);
      setStage1Feedback({ kind: "hint", message: item.hint });
      window.setTimeout(() => setShakeSortId(null), 420);
    }
  };

  // ---- Stage 2 Handlers ----
  const handleTapSensoryChip = (sifahId: string) => {
    if (allIconsMatched) return;
    const def = SIFAH_SENSORY_MAP[sifahId];
    if (!def) return;

    if (targetMatchIds.includes(sifahId)) {
      if (matchedIcons.includes(sifahId)) return;
      const next = [...matchedIcons, sifahId];
      setMatchedIcons(next);
      playSoftFeedback("success");

      if (targetMatchIds.every((id) => next.includes(id))) {
        markStageDone(2);
        setStage2Feedback({
          kind: "success",
          message: `${def.label}: ${def.technicalEn}`,
        });
      } else {
        setStage2Feedback({
          kind: "success",
          message: `${def.label} matches! Tap the next matching feel.`,
        });
      }
    } else {
      playSoftFeedback("hint");
      setShakeIconId(sifahId);
      setStage2Feedback({
        kind: "hint",
        message: `${def.label} (${def.shortHint}) does not fit ${data.letter}. Listen again.`,
      });
      window.setTimeout(() => setShakeIconId(null), 420);
    }
  };

  // ---- Stage 3 Handlers ----
  const handleChooseEar = (choice: "A" | "B") => {
    if (earSolved) return;
    if (choice === correctChoice) {
      setEarSolved(true);
      playSoftFeedback("success");
      markStageDone(3);
      setStage3Feedback({
        kind: "success",
        message: `Correct! Sound ${choice} is real ${data.letter}.`,
      });
    } else {
      playSoftFeedback("hint");
      setShakeEarChoice(choice);
      setStage3Feedback({
        kind: "hint",
        message: activeEarSet.hint,
      });
      window.setTimeout(() => setShakeEarChoice(null), 420);
    }
  };

  // ---- Stage 4 Handlers ----
  const handleToggleRecallChip = (id: string) => {
    if (recallSolved) return;
    setPickedRecallIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
    setStage4Feedback(null);
  };

  const handleCheckRecall = () => {
    if (recallSolved) return;
    const isExactMatch =
      pickedRecallIds.length === recallPair.targetIds.length &&
      recallPair.targetIds.every((id) => pickedRecallIds.includes(id));

    if (isExactMatch) {
      setRecallSolved(true);
      playSoftFeedback("success");
      markStageDone(4);
      const summary = recallPair.targetIds
        .map((id) => SIFAH_SENSORY_MAP[id]?.label)
        .filter(Boolean)
        .join(" + ");
      setStage4Feedback({
        kind: "success",
        message: `Well done! ${data.letter} has ${summary}.`,
      });
    } else {
      playSoftFeedback("hint");
      setShakeRecallGroup(true);
      setStage4Feedback({
        kind: "hint",
        message: `Select the ${recallPair.targetIds.length} sound feel${
          recallPair.targetIds.length > 1 ? "s" : ""
        } that belong to ${data.letter}.`,
      });
      window.setTimeout(() => setShakeRecallGroup(false), 420);
    }
  };

  const handleRestartCurrent = () => {
    stopLetterAudio();
    setStage(1);
    setSifatSetIndex(0);
    setSortedMap({});
    setSelectedSortId(sifatSortSets[0]?.items[0]?.presetId ?? null);
    setStage1Feedback(null);
    setMatchedIcons([]);
    setStage2Feedback(null);
    setEarSetIndex(0);
    setEarSolved(false);
    setStage3Feedback(null);
    setPickedRecallIds([]);
    setRecallSolved(false);
    setStage4Feedback(null);
  };

  const featuredPresets = FEATURED_SIFAT_LETTERS.map((ch) =>
    findPresetByLetter(ch)
  ).filter((p): p is NonNullable<typeof p> => Boolean(p));

  const nextPreset =
    LETTER_PRESETS.find((p) => p.id === data.nextLetterId) ?? LETTER_PRESETS[0];

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Compact Sifat Practice Letter Switcher & Stepper */}
      <div className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-3.5 sm:p-4 shadow-xs flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => playLetterAudio(data.letter)}
              aria-label={`Play ${data.nameEn} audio`}
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 transition-all cursor-pointer active:scale-95"
            >
              <span className="arabic-font text-3xl sm:text-4xl font-bold leading-none">
                {data.letter}
              </span>
              <span className="flex flex-col items-start text-left">
                <span className="text-xs sm:text-sm font-black leading-tight">
                  {data.nameEn}
                </span>
                <span className="text-[11px] font-semibold opacity-80 flex items-center gap-1">
                  <Volume2 className="w-3 h-3" />
                  Tap to hear
                </span>
              </span>
            </button>

            <div className="hidden md:flex items-center gap-1" dir="rtl">
              {featuredPresets.map((preset) => {
                const isActive = preset.id === data.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      playLetterAudio(preset.letter);
                      onSelectLetter(preset.id);
                    }}
                    className={`arabic-font w-9 h-9 rounded-xl border text-lg font-bold transition-all cursor-pointer ${
                      isActive
                        ? "bg-emerald-600 text-white border-transparent shadow-xs"
                        : "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 hover:border-emerald-400"
                    }`}
                  >
                    {preset.letter}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAllLetters((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200/80 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>All Letters</span>
              {showAllLetters ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
            <button
              type="button"
              onClick={handleRestartCurrent}
              title="Reset practice"
              className="p-2 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200/80 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showAllLetters && (
          <div
            dir="rtl"
            className="pt-2 border-t border-slate-100 dark:border-gray-800 flex flex-wrap gap-1.5"
          >
            {LETTER_PRESETS.map((preset) => {
              const isActive = preset.id === data.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    playLetterAudio(preset.letter);
                    onSelectLetter(preset.id);
                    setShowAllLetters(false);
                  }}
                  className={`arabic-font px-2.5 py-1 rounded-xl border text-base font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-emerald-600 text-white border-transparent shadow-xs"
                      : "bg-slate-50 dark:bg-gray-800/80 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200 hover:border-slate-400"
                  }`}
                >
                  {preset.letter}
                </button>
              );
            })}
          </div>
        )}

        <PracticeStepper
          currentStage={stage}
          completedStages={completedStages}
          teacherMode={teacherMode}
          zoneTheme={stepperTheme}
          onSelectStage={(s) => setStage(s)}
        />
      </div>

      {/* ==================================================================== */}
      {/* STAGE 1: SORT (Sound <-> Sound)                                      */}
      {/* ==================================================================== */}
      {stage === 1 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SubStepHeader
              badge="Stage 1 • Sort"
              title={activeSifatSort.prompt}
              instruction="Tap a letter to hear how it sounds, then place it into a bucket."
            />

            {sifatSortSets.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">
                  Topic:
                </span>
                {sifatSortSets.map((set, sIdx) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() => {
                      setSifatSetIndex(sIdx);
                      setSortedMap({});
                      setSelectedSortId(set.items[0]?.presetId ?? null);
                      setStage1Feedback(null);
                    }}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      sifatSetIndex === sIdx
                        ? "bg-emerald-600 text-white border-transparent shadow-2xs"
                        : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:border-emerald-400"
                    }`}
                  >
                    {set.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {!allSorted && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 py-2">
              {remainingSortItems.map((item) => {
                const isSelected = selectedSortId === item.presetId;
                const isShaking = shakeSortId === item.presetId;
                return (
                  <button
                    key={item.presetId}
                    type="button"
                    draggable
                    onDragStart={() => {
                      setDraggedId(item.presetId);
                      setSelectedSortId(item.presetId);
                    }}
                    onDragEnd={() => setDraggedId(null)}
                    onClick={() => handleSelectSortCard(item)}
                    className={`min-w-[68px] sm:min-w-[78px] px-4 py-3 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer select-none ${
                      isShaking ? "animate-gentle-shake" : ""
                    } ${
                      isSelected
                        ? "bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-400 ring-2 ring-emerald-200 dark:ring-emerald-800 scale-105 shadow-sm"
                        : "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 hover:border-slate-300"
                    }`}
                  >
                    <span className="arabic-font text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white leading-none">
                      {item.letter}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500 dark:text-gray-400 flex items-center gap-1">
                      <Volume2 className="w-3 h-3" />
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(["A", "B"] as const).map((bucketKey) => {
              const bucket =
                bucketKey === "A"
                  ? activeSifatSort.bucketA
                  : activeSifatSort.bucketB;
              const placed = sortItems.filter(
                (i) => sortedMap[i.presetId] === bucketKey
              );

              return (
                <button
                  key={bucketKey}
                  type="button"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (draggedId) {
                      handlePlaceInBucket(bucketKey, draggedId);
                      setDraggedId(null);
                    }
                  }}
                  onClick={() => handlePlaceInBucket(bucketKey)}
                  className={`p-4 rounded-2xl border-2 border-dashed text-left flex flex-col gap-3 min-h-[124px] transition-all cursor-pointer ${
                    bucketKey === "A"
                      ? "bg-amber-50/60 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800/70 hover:bg-amber-50"
                      : "bg-blue-50/60 dark:bg-blue-950/20 border-blue-300 dark:border-blue-800/70 hover:bg-blue-50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div>
                      <div className="text-sm font-black text-slate-900 dark:text-white">
                        {bucket.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                        {bucket.sublabel}
                      </div>
                    </div>
                    <span className="text-[11px] font-bold text-slate-400 dark:text-gray-500">
                      {placed.length} sorted
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5 min-h-[34px]">
                    {placed.map((item) => (
                      <span
                        key={item.presetId}
                        className="arabic-font px-3 py-1 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-xl font-bold text-slate-900 dark:text-white animate-soft-pop flex items-center gap-1"
                      >
                        <Check className="w-3 h-3 text-emerald-500" />
                        {item.letter}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {stage1Feedback && (
            <GentleFeedbackBanner
              kind={stage1Feedback.kind}
              message={stage1Feedback.message}
            />
          )}

          {allSorted && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStage(2)}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer transition-all active:scale-95"
              >
                <span>Next: 2. Match Sensory Icon</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* STAGE 2: MATCH (Letter <-> Sensory Icon)                             */}
      {/* ==================================================================== */}
      {stage === 2 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
          <SubStepHeader
            badge="Stage 2 • Match"
            title={data.stage2.sifatMatch.prompt}
            instruction="Listen to the letter and tap the icon(s) that match how it feels."
          />

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => playLetterAudio(data.letter)}
              className="px-7 py-4 rounded-3xl border-2 bg-slate-50 dark:bg-gray-800/80 border-slate-200 dark:border-gray-700 hover:border-emerald-400 flex flex-col items-center gap-1 transition-all cursor-pointer active:scale-95"
            >
              <span className="arabic-font text-5xl font-bold text-slate-900 dark:text-white leading-none">
                {data.letter}
              </span>
              <span className="text-xs font-bold text-emerald-700 dark:text-emerald-300 flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" />
                Play {data.nameEn}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {data.stage2.sifatMatch.chipIds.map((chipId) => {
              const def = SIFAH_SENSORY_MAP[chipId];
              if (!def) return null;
              const isMatched = matchedIcons.includes(chipId);
              const isShaking = shakeIconId === chipId;

              return (
                <button
                  key={chipId}
                  type="button"
                  onClick={() => handleTapSensoryChip(chipId)}
                  className={`p-4 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    isMatched
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100 animate-soft-pop"
                      : "bg-slate-50/80 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 hover:border-slate-400 text-slate-800 dark:text-white"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                        isMatched
                          ? "bg-emerald-600 text-white border-emerald-500"
                          : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-200"
                      }`}
                    >
                      <SifahIcon iconKey={def.iconKey} className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="text-sm font-black">
                        {def.label}{" "}
                        <span className="arabic-font text-xs font-bold opacity-75">
                          ({def.ar})
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                        {def.shortHint}
                      </div>
                    </div>
                  </div>
                  {isMatched && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {stage2Feedback && (
            <GentleFeedbackBanner
              kind={stage2Feedback.kind}
              message={stage2Feedback.message}
            />
          )}

          {allIconsMatched && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStage(3)}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer transition-all active:scale-95"
              >
                <span>Next: 3. Ear Check</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* STAGE 3: IDENTIFY (Ear Check — Listen & Pick Correct Sifat Sound)    */}
      {/* ==================================================================== */}
      {stage === 3 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SubStepHeader
              badge="Stage 3 • Identify"
              title={activeEarSet.prompt}
              instruction={`Listen to both clips carefully, then choose the real ${data.letter}.`}
            />

            {earTrainingSets.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">
                  Compare:
                </span>
                {earTrainingSets.map((pair, pIdx) => (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => {
                      setEarSetIndex(pIdx);
                      setEarSolved(false);
                      setStage3Feedback(null);
                    }}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      earSetIndex === pIdx
                        ? "bg-emerald-600 text-white border-transparent shadow-2xs"
                        : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:border-emerald-400"
                    }`}
                  >
                    {pair.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {(
              [
                { label: "A" as const, audioLetter: soundA },
                { label: "B" as const, audioLetter: soundB },
              ] as const
            ).map((opt) => {
              const isRightCard = earSolved && opt.label === correctChoice;
              const isShaking = shakeEarChoice === opt.label;

              return (
                <div
                  key={opt.label}
                  className={`p-4 rounded-2xl border-2 flex flex-col gap-3 transition-all ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    isRightCard
                      ? "bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-500"
                      : "bg-slate-50/90 dark:bg-gray-800/60 border-slate-200 dark:border-gray-700"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => playLetterAudio(opt.audioLetter)}
                    className="w-full py-3 px-4 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 hover:border-emerald-400 text-slate-800 dark:text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                  >
                    <Ear className="w-4 h-4 text-emerald-600" />
                    <span>Play Sound {opt.label}</span>
                  </button>

                  <button
                    type="button"
                    disabled={earSolved}
                    onClick={() => handleChooseEar(opt.label)}
                    className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isRightCard
                        ? "bg-emerald-600 text-white"
                        : "bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 disabled:opacity-50"
                    }`}
                  >
                    {isRightCard ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Real {data.letter}</span>
                      </>
                    ) : (
                      <span>Sound {opt.label} is {data.letter}</span>
                    )}
                  </button>
                </div>
              );
            })}
          </div>

          {stage3Feedback && (
            <GentleFeedbackBanner
              kind={stage3Feedback.kind}
              message={stage3Feedback.message}
            />
          )}

          {earSolved && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {earSetIndex < earTrainingSets.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setEarSetIndex((i) => i + 1);
                    setEarSolved(false);
                    setStage3Feedback(null);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-800 dark:text-white text-xs sm:text-sm font-bold cursor-pointer transition-all"
                >
                  Compare Another Sound
                </button>
              )}
              <button
                type="button"
                onClick={() => setStage(4)}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer transition-all active:scale-95"
              >
                <span>Next: 4. Name Sifat</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* STAGE 4: NAME (Quick Recall — Tap 1-2 Sifat Chips)                   */}
      {/* ==================================================================== */}
      {stage === 4 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
          <SubStepHeader
            badge="Stage 4 • Name"
            title={`Which Sifat belong to ${data.letter}?`}
            instruction={`Tap the ${recallPair.targetIds.length} sound feel${
              recallPair.targetIds.length > 1 ? "s" : ""
            } for this letter, then tap Check.`}
          />

          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => playLetterAudio(data.letter)}
              className="px-7 py-4 rounded-3xl border-2 bg-emerald-50/90 dark:bg-emerald-950/35 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 flex flex-col items-center gap-1 transition-all cursor-pointer active:scale-95"
            >
              <span className="arabic-font text-5xl sm:text-6xl font-bold leading-none">
                {data.letter}
              </span>
              <span className="text-xs font-bold flex items-center gap-1">
                <Volume2 className="w-3.5 h-3.5" />
                {data.nameEn}
              </span>
            </button>
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-2 gap-2.5 ${
              shakeRecallGroup ? "animate-gentle-shake" : ""
            }`}
          >
            {recallPair.choiceIds.map((chipId) => {
              const def = SIFAH_SENSORY_MAP[chipId];
              if (!def) return null;
              const isPicked = pickedRecallIds.includes(chipId);
              const isTargetSolved =
                recallSolved && recallPair.targetIds.includes(chipId);

              return (
                <button
                  key={chipId}
                  type="button"
                  disabled={recallSolved}
                  onClick={() => handleToggleRecallChip(chipId)}
                  className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isTargetSolved
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100"
                      : isPicked
                      ? "bg-blue-50 dark:bg-blue-950/35 border-blue-500 text-blue-900 dark:text-blue-100"
                      : "bg-slate-50/80 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 hover:border-slate-400 text-slate-800 dark:text-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <SifahIcon iconKey={def.iconKey} className="w-4 h-4 shrink-0" />
                    <div>
                      <div className="text-sm font-black">{def.label}</div>
                      <div className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                        {def.shortHint}
                      </div>
                    </div>
                  </div>
                  {(isPicked || isTargetSolved) && (
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        isTargetSolved ? "text-emerald-600" : "text-blue-600"
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {!recallSolved && (
            <div className="flex justify-center">
              <button
                type="button"
                disabled={pickedRecallIds.length === 0}
                onClick={handleCheckRecall}
                className="px-6 py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 disabled:opacity-40 text-xs sm:text-sm font-bold cursor-pointer transition-all active:scale-95"
              >
                Check Answer
              </button>
            </div>
          )}

          {stage4Feedback && (
            <GentleFeedbackBanner
              kind={stage4Feedback.kind}
              message={stage4Feedback.message}
            />
          )}

          {recallSolved && (
            <div className="animate-soft-pop rounded-2xl p-4 bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <div className="text-sm font-black text-emerald-900 dark:text-emerald-100">
                      Sifat Complete!
                    </div>
                    <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                      {recallPair.targetIds
                        .map((id) => {
                          const d = SIFAH_SENSORY_MAP[id];
                          return d ? `${d.label}: ${d.technicalEn}` : "";
                        })
                        .filter(Boolean)
                        .join(" • ")}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRestartCurrent}
                    className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer hover:bg-emerald-50"
                  >
                    Practice Again
                  </button>
                  {nextPreset && (
                    <button
                      type="button"
                      onClick={() => onSelectLetter(nextPreset.id)}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <span>Next: {nextPreset.letter}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
