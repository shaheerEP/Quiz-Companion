"use client";

import React, { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import VocalTractViewer, {
  type MakhrajSpotId,
  type VocalTractViewerHandle,
} from "@/components/tajweed/VocalTractViewer";
import {
  playLetterAudio,
  preloadLetterAudio,
  stopLetterAudio,
} from "@/components/tajweed/CleanLetterAudio";
import { LETTER_PRESETS } from "@/data/tajweedData";
import {
  ZONE_THEMES,
  getLetterMasteryData,
  getServerMasteryStore,
  getSpotIdForPreset,
  loadMasteryStore,
  saveLetterStageProgress,
  subscribeMasteryStore,
  type LetterMasteryData,
  type SortItem,
} from "@/data/masteryData";
import PracticeStepper, { type StageNumber } from "@/components/learn/PracticeStepper";
import {
  GentleFeedbackBanner,
  SubStepHeader,
  playSoftFeedback,
} from "@/components/learn/learnHelpers";
import { useTeacherMode } from "@/context/TeacherModeContext";

interface MakhrajPracticeProps {
  letterId: string;
  onSelectLetter?: (id: string) => void;
}

export default function MakhrajPractice({
  letterId,
  onSelectLetter,
}: MakhrajPracticeProps) {
  const router = useRouter();
  const data =
    getLetterMasteryData(letterId) ??
    getLetterMasteryData(LETTER_PRESETS[0]?.id || "");

  if (!data) return null;

  const handleNavigateLetter = (nextId: string) => {
    stopLetterAudio();
    if (onSelectLetter) {
      onSelectLetter(nextId);
    } else {
      router.push(`/learn/${nextId}`);
    }
  };

  return (
    <MakhrajPracticeInner
      key={data.id}
      data={data}
      onNavigateLetter={handleNavigateLetter}
    />
  );
}

interface InnerProps {
  data: LetterMasteryData;
  onNavigateLetter: (id: string) => void;
}

function MakhrajPracticeInner({ data, onNavigateLetter }: InnerProps) {
  const { teacherMode } = useTeacherMode();
  const zoneTheme = ZONE_THEMES[data.zone];
  const targetSpotId = getSpotIdForPreset(data.preset);
  const viewerRef = useRef<VocalTractViewerHandle | null>(null);
  const simTimerRef = useRef<number | null>(null);

  const store = useSyncExternalStore(
    subscribeMasteryStore,
    loadMasteryStore,
    getServerMasteryStore
  );
  const completedStages = store.letters[data.id]?.completedStages ?? [];

  const [stage, setStage] = useState<StageNumber>(1);
  const [showAllLetters, setShowAllLetters] = useState(false);

  // Stage 1: Sort (Letter <-> Letter by mouth area across selectable sets)
  const sortSets = data.stage1.makhrajSortSets;
  const [makhrajSetIndex, setMakhrajSetIndex] = useState(0);
  const activeSortSet = sortSets[makhrajSetIndex] ?? data.stage1.makhrajSort;
  const sortItems = activeSortSet.items;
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

  // Stage 2: Match (Letter <-> 3D Spot)
  const [letterPrimed, setLetterPrimed] = useState(false);
  const [spotSolved, setSpotSolved] = useState(false);
  const [shakeSpotId, setShakeSpotId] = useState<MakhrajSpotId | null>(null);
  const [stage2Feedback, setStage2Feedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  // Stage 3: Identify (Spot in 2-word Quranic sets — 6 total words per letter)
  const allWordHuntWords = data.stage3.wordHunt.words;
  const totalWordSets = Math.max(1, Math.ceil(allWordHuntWords.length / 2));
  const [wordSetIndex, setWordSetIndex] = useState(0);
  const wordHuntWords = allWordHuntWords.slice(
    wordSetIndex * 2,
    wordSetIndex * 2 + 2
  );
  const totalTargetSegments = wordHuntWords.reduce(
    (sum, w) => sum + w.segments.filter((s) => s.isTarget).length,
    0
  );
  const [foundSegments, setFoundSegments] = useState<Record<string, boolean>>({});
  const [shakeSegmentKey, setShakeSegmentKey] = useState<string | null>(null);
  const [stage3Feedback, setStage3Feedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  // Stage 4: Name (1 Quick Recall check)
  const [recallChoiceId, setRecallChoiceId] = useState<string | null>(null);
  const [recallSolved, setRecallSolved] = useState(false);
  const [shakeRecallId, setShakeRecallId] = useState<string | null>(null);
  const [stage4Feedback, setStage4Feedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  useEffect(() => {
    preloadLetterAudio(data.letter);
    data.stage1.makhrajSortSets.forEach((set) => {
      set.items.forEach((item) => preloadLetterAudio(item.letter));
    });
    return () => {
      if (simTimerRef.current !== null) {
        window.clearTimeout(simTimerRef.current);
      }
      stopLetterAudio();
    };
  }, [data]);

  const remainingSortItems = sortItems.filter((item) => !sortedMap[item.presetId]);
  const allSorted = remainingSortItems.length === 0 && sortItems.length > 0;
  const foundTargetCount = Object.values(foundSegments).filter(Boolean).length;
  const allWordsFound = foundTargetCount >= Math.max(1, totalTargetSegments);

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
        saveLetterStageProgress(data.id, data.letter, 1, 1);
        setStage1Feedback({
          kind: "success",
          message: `All letters grouped! Next, find where ${data.letter} comes from in 3D.`,
        });
      } else {
        setStage1Feedback({
          kind: "success",
          message: `${item.letter} belongs in ${
            bucketId === "A"
              ? activeSortSet.bucketA.label
              : activeSortSet.bucketB.label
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
  const handlePrimeLetter = () => {
    playLetterAudio(data.letter);
    setLetterPrimed(true);
    if (!spotSolved) {
      setStage2Feedback(null);
    }
  };

  const handleSelect3DSpot = (spotId: MakhrajSpotId) => {
    if (spotSolved) {
      viewerRef.current?.triggerSimulation(true);
      return;
    }

    if (!letterPrimed && !teacherMode) {
      playSoftFeedback("hint");
      setStage2Feedback({
        kind: "hint",
        message: `First tap ${data.letter} on the left to hear its sound.`,
      });
      return;
    }

    if (spotId === targetSpotId) {
      setSpotSolved(true);
      playSoftFeedback("success");
      setStage2Feedback({
        kind: "success",
        message: data.makhrajDesc,
      });
      saveLetterStageProgress(data.id, data.letter, 2, 1);

      if (simTimerRef.current !== null) {
        window.clearTimeout(simTimerRef.current);
      }
      simTimerRef.current = window.setTimeout(() => {
        viewerRef.current?.triggerSimulation(true);
      }, 60);
    } else {
      playSoftFeedback("hint");
      setShakeSpotId(spotId);
      setStage2Feedback({
        kind: "hint",
        message: zoneTheme.helperDesc,
      });
      window.setTimeout(() => setShakeSpotId(null), 420);
    }
  };

  // ---- Stage 3 Handlers ----
  const handleTapWordSegment = (
    wordId: string,
    segIdx: number,
    baseLetter: string,
    isTarget: boolean
  ) => {
    playLetterAudio(baseLetter);
    const key = `${wordId}-${segIdx}`;

    if (isTarget) {
      if (foundSegments[key]) return;
      const nextFound = { ...foundSegments, [key]: true };
      setFoundSegments(nextFound);
      playSoftFeedback("success");

      const nextCount = Object.values(nextFound).filter(Boolean).length;
      if (nextCount >= totalTargetSegments) {
        saveLetterStageProgress(data.id, data.letter, 3, 1);
        setStage3Feedback({
          kind: "success",
          message: `You spotted every ${data.letter}!`,
        });
      } else {
        setStage3Feedback({
          kind: "success",
          message: `Found ${data.letter}! Tap it in the next word too.`,
        });
      }
    } else {
      playSoftFeedback("hint");
      setShakeSegmentKey(key);
      setStage3Feedback({
        kind: "hint",
        message: `That's ${baseLetter}. Look for ${data.nameEn} (${data.letter}).`,
      });
      window.setTimeout(() => setShakeSegmentKey(null), 420);
    }
  };

  // ---- Stage 4 Handlers ----
  const handleSelectRecall = (optId: string, isCorrect: boolean, hint: string) => {
    if (recallSolved) return;
    setRecallChoiceId(optId);
    if (isCorrect) {
      setRecallSolved(true);
      playSoftFeedback("success");
      saveLetterStageProgress(data.id, data.letter, 4, 1);
      setStage4Feedback({
        kind: "success",
        message: `${data.makhrajArabicTerm}: ${data.makhrajDesc}`,
      });
    } else {
      playSoftFeedback("hint");
      setShakeRecallId(optId);
      setStage4Feedback({ kind: "hint", message: hint });
      window.setTimeout(() => setShakeRecallId(null), 420);
    }
  };

  const handleRestartCurrent = () => {
    stopLetterAudio();
    setStage(1);
    setSortedMap({});
    setMakhrajSetIndex(0);
    setSelectedSortId(sortSets[0]?.items[0]?.presetId ?? null);
    setStage1Feedback(null);
    setLetterPrimed(false);
    setSpotSolved(false);
    setStage2Feedback(null);
    setWordSetIndex(0);
    setFoundSegments({});
    setStage3Feedback(null);
    setRecallChoiceId(null);
    setRecallSolved(false);
    setStage4Feedback(null);
  };

  const nextPreset =
    LETTER_PRESETS.find((p) => p.id === data.nextLetterId) ?? LETTER_PRESETS[0];

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Compact Letter Practice Header + Stepper */}
      <div className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-3.5 sm:p-4 shadow-xs flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => playLetterAudio(data.letter)}
              aria-label={`Play ${data.nameEn} audio`}
              className={`group flex items-center gap-2.5 px-3.5 py-2 rounded-2xl border transition-all cursor-pointer active:scale-95 ${zoneTheme.bgSoft} ${zoneTheme.border} ${zoneTheme.textStrong}`}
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

            <span
              className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-bold ${zoneTheme.badge}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${zoneTheme.dot}`} />
              {zoneTheme.shortLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAllLetters((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200/80 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <span>Switch Letter</span>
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
                    onNavigateLetter(preset.id);
                    setShowAllLetters(false);
                  }}
                  className={`arabic-font px-2.5 py-1 rounded-xl border text-base font-bold transition-all cursor-pointer ${
                    isActive
                      ? `${zoneTheme.bgSolid} border-transparent shadow-xs`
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
          zoneTheme={zoneTheme}
          onSelectStage={(s) => setStage(s)}
        />
      </div>

      {/* ==================================================================== */}
      {/* STAGE 1: SORT (Letter <-> Letter by Mouth Area)                      */}
      {/* ==================================================================== */}
      {stage === 1 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SubStepHeader
              badge="Stage 1 • Sort"
              title="Group letters by mouth area"
              instruction="Tap a letter to hear it, then tap the matching bucket."
            />

            {sortSets.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">
                  Examples:
                </span>
                {sortSets.map((set, sIdx) => (
                  <button
                    key={set.id}
                    type="button"
                    onClick={() => {
                      setMakhrajSetIndex(sIdx);
                      setSortedMap({});
                      setSelectedSortId(set.items[0]?.presetId ?? null);
                      setStage1Feedback(null);
                    }}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      makhrajSetIndex === sIdx
                        ? `${zoneTheme.bgSolid} border-transparent shadow-2xs`
                        : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:border-slate-400"
                    }`}
                  >
                    {set.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Letter Cards Pool */}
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
                        ? `${zoneTheme.bgSoft} ${zoneTheme.border} ring-2 ${zoneTheme.ring} scale-105 shadow-sm`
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

          {/* Two Mouth Area Buckets */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(["A", "B"] as const).map((bucketKey) => {
              const bucket =
                bucketKey === "A"
                  ? activeSortSet.bucketA
                  : activeSortSet.bucketB;
              const placed = sortItems.filter(
                (i) => sortedMap[i.presetId] === bucketKey
              );
              const bucketZone = bucket.zone ? ZONE_THEMES[bucket.zone] : null;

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
                    bucketZone
                      ? `${bucketZone.bgSoft} ${bucketZone.border} ${bucketZone.bgHover}`
                      : "bg-slate-50 dark:bg-gray-800/60 border-slate-300 dark:border-gray-700 hover:bg-slate-100/70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div>
                      <div
                        className={`text-sm font-black ${
                          bucketZone
                            ? bucketZone.textStrong
                            : "text-slate-800 dark:text-white"
                        }`}
                      >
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
                <span>Next: 2. Match 3D Spot</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* STAGE 2: MATCH (Letter <-> 3D Spot)                                  */}
      {/* ==================================================================== */}
      {stage === 2 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-4">
          <SubStepHeader
            badge="Stage 2 • Match"
            title="Tap the letter, then tap its spot in the 3D mouth"
            instruction="Watch the mouth animate when you pick the right articulation point."
          />

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Step 1: Letter Trigger */}
            <div className="lg:col-span-4 flex flex-col gap-3">
              <button
                type="button"
                onClick={handlePrimeLetter}
                className={`p-5 rounded-3xl border-2 flex flex-col items-center justify-center gap-2 transition-all cursor-pointer active:scale-95 ${
                  letterPrimed
                    ? `${zoneTheme.bgSoft} ${zoneTheme.border}`
                    : "bg-slate-50 dark:bg-gray-800/70 border-slate-300 dark:border-gray-700 hover:border-emerald-400"
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-gray-400 flex items-center gap-1">
                  {letterPrimed ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      1. Letter Heard
                    </>
                  ) : (
                    "1. Tap Letter First"
                  )}
                </span>
                <span className="arabic-font text-6xl font-bold text-slate-900 dark:text-white leading-none py-1">
                  {data.letter}
                </span>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-xs font-bold text-slate-700 dark:text-gray-200">
                  <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                  Play {data.nameEn}
                </span>
              </button>

              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700/70 text-xs text-slate-600 dark:text-gray-300 font-medium">
                {spotSolved ? (
                  <div className="flex flex-col gap-1">
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {data.makhrajArabicTerm}
                    </span>
                    <span>{data.makhrajDesc}</span>
                  </div>
                ) : (
                  <span>
                    2. Now tap one of the 5 mouth pins on the 3D diagram.
                  </span>
                )}
              </div>
            </div>

            {/* Step 2: Interactive 3D Vocal Tract */}
            <div className="lg:col-span-8 rounded-3xl overflow-hidden border border-slate-200/90 dark:border-gray-800 bg-slate-50 dark:bg-gray-950">
              <VocalTractViewer
                ref={viewerRef}
                letter={data.preset}
                neutralPreview={!spotSolved}
                showMakhrajColors={spotSolved}
                holdAfterSimulation
                interactiveSpots
                spotsEnabled={letterPrimed || teacherMode}
                solvedSpotId={spotSolved ? targetSpotId : null}
                shakeSpotId={shakeSpotId}
                onSelectSpot={handleSelect3DSpot}
                lang="en"
                className="w-full h-[270px] sm:h-[330px]"
              />
            </div>
          </div>

          {stage2Feedback && (
            <GentleFeedbackBanner
              kind={stage2Feedback.kind}
              message={stage2Feedback.message}
            />
          )}

          {spotSolved && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setStage(3)}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer transition-all active:scale-95"
              >
                <span>Next: 3. Spot in Word</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* STAGE 3: IDENTIFY (Spot Target Letter inside 2 Quranic Words)        */}
      {/* ==================================================================== */}
      {stage === 3 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <SubStepHeader
              badge="Stage 3 • Identify"
              title={`Spot ${data.letter} inside short words`}
              instruction="Tap any letter to hear it, and tap the target letter in both words."
            />

            {totalWordSets > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 mr-1">
                  Word Set:
                </span>
                {Array.from({ length: totalWordSets }, (_, sIdx) => (
                  <button
                    key={`word-set-${sIdx}`}
                    type="button"
                    onClick={() => {
                      setWordSetIndex(sIdx);
                      setFoundSegments({});
                      setStage3Feedback(null);
                    }}
                    className={`px-2.5 py-1 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                      wordSetIndex === sIdx
                        ? `${zoneTheme.bgSolid} border-transparent shadow-2xs`
                        : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:border-slate-400"
                    }`}
                  >
                    Words {sIdx * 2 + 1}–{Math.min(allWordHuntWords.length, sIdx * 2 + 2)}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {wordHuntWords.map((word) => (
              <div
                key={word.id}
                className="p-4 rounded-2xl bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700 flex flex-col items-center gap-3"
              >
                <div className="flex items-center justify-between w-full text-xs">
                  <span className="font-bold text-slate-700 dark:text-gray-200">
                    {word.transliteration}
                  </span>
                  <span className="text-slate-500 dark:text-gray-400">
                    {word.meaning}
                  </span>
                </div>

                <div
                  dir="rtl"
                  className="flex flex-wrap items-center justify-center gap-1.5 py-2"
                >
                  {word.segments.map((seg, idx) => {
                    const key = `${word.id}-${idx}`;
                    const isFound = Boolean(foundSegments[key]);
                    const isShaking = shakeSegmentKey === key;

                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() =>
                          handleTapWordSegment(
                            word.id,
                            idx,
                            seg.baseLetter,
                            seg.isTarget
                          )
                        }
                        className={`arabic-font px-3 py-2 rounded-2xl border-2 text-3xl sm:text-4xl font-bold leading-tight transition-all cursor-pointer select-none ${
                          isShaking ? "animate-gentle-shake" : ""
                        } ${
                          isFound
                            ? `${zoneTheme.bgSolid} border-transparent scale-105 shadow-sm`
                            : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 text-slate-900 dark:text-white hover:border-slate-400 active:scale-95"
                        }`}
                      >
                        {seg.text}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {stage3Feedback && (
            <GentleFeedbackBanner
              kind={stage3Feedback.kind}
              message={stage3Feedback.message}
            />
          )}

          {allWordsFound && (
            <div className="flex flex-wrap items-center justify-end gap-2">
              {wordSetIndex < totalWordSets - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    setWordSetIndex((i) => i + 1);
                    setFoundSegments({});
                    setStage3Feedback(null);
                  }}
                  className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-800 dark:text-white text-xs sm:text-sm font-bold cursor-pointer transition-all"
                >
                  Practice 2 More Words
                </button>
              )}
              <button
                type="button"
                onClick={() => setStage(4)}
                className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold flex items-center gap-2 shadow-sm cursor-pointer transition-all active:scale-95"
              >
                <span>Next: 4. Name Makhraj</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ==================================================================== */}
      {/* STAGE 4: NAME (1 Quick Makhraj Recall Check)                         */}
      {/* ==================================================================== */}
      {stage === 4 && (
        <section className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
          <SubStepHeader
            badge="Stage 4 • Name"
            title={`Where does ${data.letter} come from?`}
            instruction="Tap the correct Makhraj area name for this letter."
          />

          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => playLetterAudio(data.letter)}
              className={`px-7 py-4 rounded-3xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer active:scale-95 ${zoneTheme.bgSoft} ${zoneTheme.border} ${zoneTheme.textStrong}`}
            >
              <span className="arabic-font text-5xl sm:text-6xl font-bold leading-none">
                {data.letter}
              </span>
              <span className="text-xs font-bold flex items-center gap-1 opacity-85">
                <Volume2 className="w-3.5 h-3.5" />
                {data.nameEn}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {data.stage4.quickRecall.makhrajOptions.map((opt) => {
              const isSelected = recallChoiceId === opt.id;
              const isCorrectSolved = recallSolved && opt.isCorrect;
              const isShaking = shakeRecallId === opt.id;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    handleSelectRecall(opt.id, opt.isCorrect, opt.hint)
                  }
                  className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    isCorrectSolved
                      ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-900 dark:text-emerald-100"
                      : isSelected && !opt.isCorrect
                      ? "bg-amber-50 dark:bg-amber-950/30 border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-100"
                      : "bg-slate-50/80 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 hover:border-slate-400 text-slate-800 dark:text-white"
                  }`}
                >
                  <div>
                    <div className="text-sm font-black">{opt.label}</div>
                    <div className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                      {opt.sublabel}
                    </div>
                  </div>
                  {isCorrectSolved && (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {stage4Feedback && (
            <GentleFeedbackBanner
              kind={stage4Feedback.kind}
              message={stage4Feedback.message}
            />
          )}

          {recallSolved && (
            <div className="animate-soft-pop rounded-2xl p-4 bg-emerald-50/80 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="text-sm font-black text-emerald-900 dark:text-emerald-100">
                    Makhraj Complete!
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                    {data.makhrajArabicTerm} — {data.makhrajDesc}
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
                    onClick={() => onNavigateLetter(nextPreset.id)}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <span>Next: {nextPreset.letter}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
