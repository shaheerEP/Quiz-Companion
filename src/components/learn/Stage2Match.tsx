"use client";

import React, { useMemo, useRef, useState, useEffect } from "react";
import { Play, Volume2, Loader2, Check, ArrowRight, Sparkles } from "lucide-react";
import VocalTractViewer, { type VocalTractViewerHandle } from "@/components/tajweed/VocalTractViewer";
import { playLetterAudio, stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import {
  SIFAH_SENSORY_MAP,
  ZONE_THEMES,
  type LetterMasteryData,
  type MakhrajMatchOption,
} from "@/data/masteryData";
import {
  GentleFeedbackBanner,
  SifahIcon,
  SubStepHeader,
  playSoftFeedback,
} from "@/components/learn/learnHelpers";

interface Stage2MatchProps {
  data: LetterMasteryData;
  teacherMode: boolean;
  onComplete: (attempts: number) => void;
}

function rotateArray<T>(items: T[], offset: number): T[] {
  if (items.length <= 1) return items;
  const shift = ((offset % items.length) + items.length) % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

export default function Stage2Match({
  data,
  teacherMode,
  onComplete,
}: Stage2MatchProps) {
  const [subStep, setSubStep] = useState<"A" | "B">("A");
  const [makhrajSolved, setMakhrajSolved] = useState(false);
  const [shakeOptionId, setShakeOptionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "hint" | "success"; message: string } | null>(
    null
  );
  const [simState, setSimState] = useState({
    isPlaying: false,
    isAudioLoading: false,
    hasPlayedOnce: false,
  });

  const [foundSifahIds, setFoundSifahIds] = useState<string[]>([]);
  const [shakeChipId, setShakeChipId] = useState<string | null>(null);
  const [playingLetter, setPlayingLetter] = useState(false);
  const [attempts, setAttempts] = useState(1);

  const viewerRef = useRef<VocalTractViewerHandle | null>(null);
  const zoneTheme = ZONE_THEMES[data.zone];

  useEffect(() => {
    return () => {
      stopLetterAudio();
    };
  }, []);

  const orderedMakhrajOptions = useMemo(() => {
    const seed = data.id.charCodeAt(0) + data.id.length;
    return rotateArray(data.stage2.makhrajMatch.options, seed);
  }, [data.id, data.stage2.makhrajMatch.options]);

  const orderedSifahChipIds = useMemo(() => {
    const seed = data.id.charCodeAt(0) + 2;
    return rotateArray(data.stage2.sifatMatch.chipIds, seed);
  }, [data.id, data.stage2.sifatMatch.chipIds]);

  const targetSifahIds = data.stage2.sifatMatch.targetSifahIds;
  const allSifatMatched =
    targetSifahIds.length > 0 && targetSifahIds.every((id) => foundSifahIds.includes(id));

  const handleSelectMakhraj = (opt: MakhrajMatchOption) => {
    if (makhrajSolved) return;
    if (opt.isCorrect) {
      playSoftFeedback("success");
      setMakhrajSolved(true);
      setFeedback({
        kind: "success",
        message: opt.hint,
      });
      // Trigger the 3D articulation animation + audio smoothly
      viewerRef.current?.triggerSimulation(true);
    } else {
      setAttempts((prev) => prev + 1);
      playSoftFeedback("hint");
      setShakeOptionId(opt.id);
      setFeedback({
        kind: "hint",
        message: opt.hint,
      });
      window.setTimeout(() => setShakeOptionId(null), 450);
    }
  };

  const handleTapSifahChip = (chipId: string) => {
    if (allSifatMatched) return;
    const isTarget = targetSifahIds.includes(chipId);
    const chipDef = SIFAH_SENSORY_MAP[chipId];

    if (isTarget) {
      if (!foundSifahIds.includes(chipId)) {
        playSoftFeedback("success");
        setFoundSifahIds((prev) => [...prev, chipId]);
        setFeedback({
          kind: "success",
          message: `Yes! ${chipDef?.label || chipId} — ${chipDef?.shortHint || ""}`,
        });
      }
    } else {
      setAttempts((prev) => prev + 1);
      playSoftFeedback("hint");
      setShakeChipId(chipId);
      setFeedback({
        kind: "hint",
        message: `Not quite! Listen to ${data.preset.phoneticSound} again — ${data.letter} doesn't have ${
          chipDef?.label || chipId
        }.`,
      });
      window.setTimeout(() => setShakeChipId(null), 450);
    }
  };

  const playTargetClip = () => {
    setPlayingLetter(true);
    playLetterAudio(data.letter, () => setPlayingLetter(false));
  };

  const switchSubStep = (next: "A" | "B") => {
    stopLetterAudio();
    setSubStep(next);
    setFeedback(null);
  };

  return (
    <section className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SubStepHeader
          badge={subStep === "A" ? "Stage 2A • 3D Anatomy Match" : "Stage 2B • Sensory Clues"}
          title={
            subStep === "A"
              ? data.stage2.makhrajMatch.prompt
              : data.stage2.sifatMatch.prompt
          }
          instruction={
            subStep === "A"
              ? "Explore the 3D mouth & throat, then pick the matching articulation point to see it animate."
              : `Found ${foundSifahIds.length} of ${targetSifahIds.length} clues that describe ${data.letter}.`
          }
        />

        {teacherMode && (
          <div className="flex items-center p-1 bg-slate-100 dark:bg-gray-800 rounded-xl border border-slate-200 dark:border-gray-700 text-xs font-bold shrink-0">
            <button
              type="button"
              onClick={() => switchSubStep("A")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                subStep === "A"
                  ? "bg-white dark:bg-gray-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 dark:text-gray-400"
              }`}
            >
              2A. 3D Spot
            </button>
            <button
              type="button"
              onClick={() => switchSubStep("B")}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                subStep === "B"
                  ? "bg-white dark:bg-gray-900 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 dark:text-gray-400"
              }`}
            >
              2B. Sifat
            </button>
          </div>
        )}
      </div>

      {/* Activity 2A: 3D Vocal Tract + 3 Articulation Cards */}
      {subStep === "A" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
          {/* 3D Vocal Tract Viewer */}
          <div className="lg:col-span-7 flex flex-col gap-2">
            <div className="relative h-[280px] sm:h-[340px] lg:h-[390px] w-full rounded-3xl border border-slate-200/80 dark:border-gray-800 bg-slate-100 dark:bg-gray-950 overflow-hidden shadow-inner">
              <VocalTractViewer
                ref={viewerRef}
                letter={data.preset}
                neutralPreview={!makhrajSolved}
                showMakhrajColors={makhrajSolved}
                holdAfterSimulation={true}
                showControls={true}
                className="w-full h-full"
                onSimStateChange={setSimState}
              />

              {/* Subtle status badge */}
              <div className="absolute top-3 left-3 z-10 pointer-events-none">
                {makhrajSolved ? (
                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-bold shadow-xs backdrop-blur-sm ${zoneTheme.badge}`}
                  >
                    <span className={`w-2 h-2 rounded-full ${zoneTheme.dot}`} />
                    <span>{zoneTheme.nameEn}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200/80 dark:border-gray-700 bg-white/85 dark:bg-gray-900/85 text-slate-700 dark:text-gray-200 text-xs font-bold shadow-xs backdrop-blur-sm">
                    <span>Drag to rotate • Pick the right spot</span>
                  </span>
                )}
              </div>

              {/* Replay button after solved */}
              {makhrajSolved && (
                <button
                  type="button"
                  onClick={() => viewerRef.current?.triggerSimulation(true)}
                  disabled={simState.isPlaying || simState.isAudioLoading}
                  className="absolute top-3 right-3 z-20 px-3 py-1.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-80 text-white text-xs font-bold shadow-md flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  {simState.isPlaying ? (
                    <Volume2 className="w-3.5 h-3.5 animate-pulse" />
                  ) : simState.isAudioLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                  <span>Replay 3D</span>
                </button>
              )}
            </div>
          </div>

          {/* 3 Clickable Articulation Point Cards */}
          <div className="lg:col-span-5 flex flex-col gap-3">
            {orderedMakhrajOptions.map((opt) => {
              const optZone = ZONE_THEMES[opt.zone];
              const isShaking = shakeOptionId === opt.id;
              const showSolvedStyle = makhrajSolved && opt.isCorrect;

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelectMakhraj(opt)}
                  disabled={makhrajSolved}
                  className={`w-full text-start p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    showSolvedStyle
                      ? `${optZone.bgSoft} ${optZone.border} ${optZone.textStrong} ring-2 ${optZone.ring} shadow-sm`
                      : makhrajSolved
                      ? "bg-slate-50/60 dark:bg-gray-900/40 border-slate-200/60 dark:border-gray-800 opacity-55 cursor-default"
                      : "bg-white dark:bg-gray-900 border-slate-200/90 dark:border-gray-700 hover:border-slate-300 dark:hover:border-gray-600 hover:bg-slate-50/70 dark:hover:bg-gray-800/60 active:scale-[0.99] shadow-xs"
                  }`}
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm sm:text-base font-black leading-snug">
                      {opt.title}
                    </span>
                    <span className="text-xs opacity-80 font-medium">{opt.subtitle}</span>
                  </div>

                  {showSolvedStyle && (
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 ${optZone.bgSolid}`}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}

            {feedback && (
              <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />
            )}

            {makhrajSolved && (
              <button
                type="button"
                onClick={() => switchSubStep("B")}
                className="animate-soft-pop w-full py-3 px-5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
              >
                <span>Next: Match Sensory Clues</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Activity 2B: Sensory Sifat Chips */}
      {subStep === "B" && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50/90 dark:bg-gray-800/50 rounded-2xl px-4 py-3 border border-slate-200/70 dark:border-gray-800">
            <div className="flex items-center gap-3">
              <span
                className={`arabic-font text-3xl font-bold w-12 h-12 rounded-2xl border flex items-center justify-center ${zoneTheme.bgSoft} ${zoneTheme.border} ${zoneTheme.textStrong}`}
              >
                {data.letter}
              </span>
              <div className="flex flex-col">
                <span className="text-xs font-bold text-slate-800 dark:text-white">
                  {data.nameEn} ({data.preset.phoneticSound})
                </span>
                <span className="text-[11px] font-medium text-slate-500 dark:text-gray-400">
                  Found {foundSifahIds.length} of {targetSifahIds.length} clues
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={playTargetClip}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 hover:bg-slate-100 dark:hover:bg-gray-800 text-xs font-bold text-slate-700 dark:text-gray-200 flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
            >
              <Volume2
                className={`w-4 h-4 text-emerald-600 ${playingLetter ? "animate-pulse" : ""}`}
              />
              <span>Hear {data.letter}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {orderedSifahChipIds.map((chipId) => {
              const def = SIFAH_SENSORY_MAP[chipId];
              if (!def) return null;
              const isFound = foundSifahIds.includes(chipId);
              const isShaking = shakeChipId === chipId;

              return (
                <button
                  key={chipId}
                  type="button"
                  onClick={() => handleTapSifahChip(chipId)}
                  className={`p-4 rounded-2xl border-2 text-start transition-all flex items-start justify-between gap-3 cursor-pointer active:scale-[0.98] ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    isFound
                      ? `${def.colorClass} ring-2 ring-emerald-400/40 shadow-sm`
                      : "bg-white dark:bg-gray-900 border-slate-200/90 dark:border-gray-700 hover:border-slate-300 dark:hover:border-gray-600 shadow-xs"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${def.colorClass}`}
                    >
                      <SifahIcon iconKey={def.iconKey} className="w-5 h-5" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          {def.label}
                        </span>
                      </div>
                      <span className="text-xs text-slate-600 dark:text-gray-400 leading-snug">
                        {def.shortHint}
                      </span>
                    </div>
                  </div>

                  {isFound && (
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {feedback && !allSifatMatched && (
            <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />
          )}

          {allSifatMatched && (
            <div className="animate-soft-pop rounded-3xl p-4 sm:p-5 bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-center sm:text-start">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm sm:text-base font-black text-emerald-900 dark:text-emerald-100">
                    Awesome! You matched where {data.letter} lives and how it feels.
                  </span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Ready to spot {data.letter} by ear and inside Quranic words?
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onComplete(attempts)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                <span>Continue to Stage 3: Identify</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
