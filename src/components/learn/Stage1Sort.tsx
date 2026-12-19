"use client";

import React, { useMemo, useState, useEffect } from "react";
import { Volume2, Sparkles, ArrowRight, Check, Hand } from "lucide-react";
import { playLetterAudio, stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import {
  ZONE_THEMES,
  type LetterMasteryData,
  type SortBucket,
  type SortItem,
} from "@/data/masteryData";
import {
  GentleFeedbackBanner,
  SubStepHeader,
  playSoftFeedback,
} from "@/components/learn/learnHelpers";

interface Stage1SortProps {
  data: LetterMasteryData;
  teacherMode: boolean;
  onComplete: (attempts: number) => void;
}

function interleaveItems(items: SortItem[], seedOffset: number): SortItem[] {
  const bucketA = items.filter((i) => i.bucket === "A");
  const bucketB = items.filter((i) => i.bucket === "B");
  const result: SortItem[] = [];
  const startWithB = seedOffset % 2 === 1;
  const maxLen = Math.max(bucketA.length, bucketB.length);

  for (let i = 0; i < maxLen; i++) {
    if (startWithB) {
      if (bucketB[i]) result.push(bucketB[i]);
      if (bucketA[i]) result.push(bucketA[i]);
    } else {
      if (bucketA[i]) result.push(bucketA[i]);
      if (bucketB[i]) result.push(bucketB[i]);
    }
  }
  return result;
}

export default function Stage1Sort({
  data,
  teacherMode,
  onComplete,
}: Stage1SortProps) {
  const [subStep, setSubStep] = useState<"A" | "B">("A");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [playingLetter, setPlayingLetter] = useState<string | null>(null);
  const [placedA, setPlacedA] = useState<Record<string, "A" | "B">>({});
  const [placedB, setPlacedB] = useState<Record<string, "A" | "B">>({});
  const [shakeBucket, setShakeBucket] = useState<"A" | "B" | null>(null);
  const [shakeCardId, setShakeCardId] = useState<string | null>(null);
  const [dragOverBucket, setDragOverBucket] = useState<"A" | "B" | null>(null);
  const [feedback, setFeedback] = useState<{ kind: "hint" | "success"; message: string } | null>(
    null
  );
  const [attempts, setAttempts] = useState(1);

  useEffect(() => {
    return () => {
      stopLetterAudio();
    };
  }, []);

  const currentActivity = subStep === "A" ? data.stage1.makhrajSort : data.stage1.sifatSort;
  const placedMap = subStep === "A" ? placedA : placedB;
  const setPlacedMap = subStep === "A" ? setPlacedA : setPlacedB;

  const orderedItems = useMemo(() => {
    const offset = data.id.charCodeAt(0) + (subStep === "B" ? 1 : 0);
    return interleaveItems(currentActivity.items, offset);
  }, [currentActivity.items, data.id, subStep]);

  const unplacedItems = orderedItems.filter((item) => !placedMap[item.presetId]);
  const allPlaced = orderedItems.length > 0 && unplacedItems.length === 0;

  const triggerPlayLetter = (letterChar: string) => {
    setPlayingLetter(letterChar);
    playLetterAudio(letterChar, () => {
      setPlayingLetter((prev) => (prev === letterChar ? null : prev));
    });
  };

  const handleCardTap = (item: SortItem) => {
    triggerPlayLetter(item.letter);
    if (!placedMap[item.presetId]) {
      setSelectedId(item.presetId);
      setFeedback(null);
    }
  };

  const placeItemInBucket = (item: SortItem, bucketId: "A" | "B") => {
    if (placedMap[item.presetId]) return;

    if (item.bucket === bucketId) {
      playSoftFeedback("success");
      const nextPlaced = { ...placedMap, [item.presetId]: bucketId };
      setPlacedMap(nextPlaced);
      setSelectedId(null);
      setFeedback({
        kind: "success",
        message: `${item.letter} (${item.label}) fits right into ${
          bucketId === "A" ? currentActivity.bucketA.label : currentActivity.bucketB.label
        }!`,
      });
    } else {
      setAttempts((prev) => prev + 1);
      playSoftFeedback("hint");
      triggerPlayLetter(item.letter);
      setShakeBucket(bucketId);
      setShakeCardId(item.presetId);
      setFeedback({
        kind: "hint",
        message: item.hint,
      });
      window.setTimeout(() => {
        setShakeBucket(null);
        setShakeCardId(null);
      }, 460);
    }
  };

  const handleBucketTap = (bucketId: "A" | "B") => {
    if (allPlaced) return;
    if (!selectedId) {
      setFeedback({
        kind: "hint",
        message: "Tap any letter card first to hear it, then tap a box below!",
      });
      return;
    }
    const item = orderedItems.find((i) => i.presetId === selectedId);
    if (item) {
      placeItemInBucket(item, bucketId);
    }
  };

  const switchSubStep = (next: "A" | "B") => {
    stopLetterAudio();
    setSubStep(next);
    setSelectedId(null);
    setFeedback(null);
  };

  const renderBucket = (bucket: SortBucket) => {
    const itemsInBucket = orderedItems.filter((i) => placedMap[i.presetId] === bucket.id);
    const isTargetHighlight = Boolean(selectedId) && !allPlaced;
    const isShaking = shakeBucket === bucket.id;
    const isDragOver = dragOverBucket === bucket.id;
    const zoneDot = bucket.zone ? ZONE_THEMES[bucket.zone].dot : "bg-slate-400";

    return (
      <div
        key={bucket.id}
        role="button"
        tabIndex={0}
        onClick={() => handleBucketTap(bucket.id)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleBucketTap(bucket.id);
          }
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOverBucket(bucket.id);
        }}
        onDragLeave={() => setDragOverBucket(null)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOverBucket(null);
          const droppedId = e.dataTransfer.getData("text/plain") || selectedId;
          const droppedItem = orderedItems.find((i) => i.presetId === droppedId);
          if (droppedItem) {
            placeItemInBucket(droppedItem, bucket.id);
          }
        }}
        className={`rounded-3xl border-2 p-4 sm:p-5 transition-all flex flex-col gap-3 min-h-[175px] select-none cursor-pointer ${
          bucket.colorClass
        } ${isShaking ? "animate-gentle-shake" : ""} ${
          isDragOver
            ? "scale-[1.02] ring-4 ring-emerald-300/60"
            : isTargetHighlight
            ? "border-dashed hover:scale-[1.01] shadow-sm"
            : "shadow-xs"
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${zoneDot}`} />
              <h3 className="text-base sm:text-lg font-black leading-tight">{bucket.label}</h3>
            </div>
            <span className="text-xs opacity-80 font-semibold">{bucket.sublabel}</span>
          </div>
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-white/75 dark:bg-gray-900/60 border border-black/5 dark:border-white/10">
            {itemsInBucket.length}
          </span>
        </div>

        <div className="flex-1 flex flex-wrap items-center justify-center gap-2.5 py-2">
          {itemsInBucket.length === 0 ? (
            <span className="text-xs font-semibold opacity-70 flex items-center gap-1.5 text-center">
              <Hand className="w-3.5 h-3.5 shrink-0" />
              <span>{selectedId ? "Tap here to drop letter" : "Letters sorted here appear below"}</span>
            </span>
          ) : (
            itemsInBucket.map((item) => (
              <button
                key={item.presetId}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  triggerPlayLetter(item.letter);
                }}
                className="animate-soft-pop px-3.5 py-2 rounded-2xl bg-white/95 dark:bg-gray-900/90 border border-black/10 dark:border-white/10 shadow-xs flex items-center gap-2 hover:scale-105 transition-transform"
                title={`Hear ${item.label}`}
              >
                <span className="arabic-font text-3xl font-bold leading-none text-slate-900 dark:text-white">
                  {item.letter}
                </span>
                <Volume2
                  className={`w-3.5 h-3.5 ${
                    playingLetter === item.letter ? "text-emerald-600 animate-pulse" : "text-slate-400"
                  }`}
                />
              </button>
            ))
          )}
        </div>
      </div>
    );
  };

  return (
    <section className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SubStepHeader
          badge={subStep === "A" ? "Stage 1A • Sound & Place" : "Stage 1B • Sound & Feel"}
          title={
            subStep === "A"
              ? `Sort by Where the Sound Lives`
              : `Sort by How ${data.letter} Sounds`
          }
          instruction={currentActivity.prompt}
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
              1A. Place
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
              1B. Feel
            </button>
          </div>
        )}
      </div>

      {/* Unplaced Tappable & Draggable Letter Tray */}
      {!allPlaced && (
        <div className="bg-slate-50/90 dark:bg-gray-800/50 border border-slate-200/70 dark:border-gray-800 rounded-3xl p-4 flex flex-col items-center gap-3">
          <div className="text-xs font-bold text-slate-500 dark:text-gray-400 flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              {selectedId
                ? "Selected! Now tap the matching box below"
                : "Tap a card to hear it, then tap a box (or drag on desktop)"}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3.5">
            {unplacedItems.map((item) => {
              const isSelected = selectedId === item.presetId;
              const isPlaying = playingLetter === item.letter;
              const isShaking = shakeCardId === item.presetId;
              const isTarget = item.presetId === data.id;

              return (
                <button
                  key={item.presetId}
                  type="button"
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.setData("text/plain", item.presetId);
                    setSelectedId(item.presetId);
                    triggerPlayLetter(item.letter);
                  }}
                  onClick={() => handleCardTap(item)}
                  className={`group relative min-w-[5.25rem] sm:min-w-[6rem] px-4 py-3 rounded-2xl border-2 transition-all flex flex-col items-center gap-1 select-none cursor-pointer active:scale-95 ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    isSelected
                      ? "bg-white dark:bg-gray-900 border-emerald-500 ring-4 ring-emerald-400/30 shadow-md -translate-y-0.5"
                      : "bg-white dark:bg-gray-900 border-slate-200/90 dark:border-gray-700 hover:border-slate-300 dark:hover:border-gray-600 shadow-xs hover:shadow-sm"
                  }`}
                >
                  {isTarget && (
                    <span className="absolute -top-2 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider bg-slate-800 dark:bg-slate-200 text-white dark:text-slate-900">
                      Target
                    </span>
                  )}
                  <span className="arabic-font text-4xl sm:text-5xl font-bold leading-none text-slate-900 dark:text-white pt-1">
                    {item.letter}
                  </span>
                  <div className="flex items-center gap-1 text-[11px] font-bold text-slate-500 dark:text-gray-400">
                    <span>{item.label}</span>
                    <Volume2
                      className={`w-3 h-3 ${
                        isPlaying ? "text-emerald-600 animate-pulse" : "text-slate-400"
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2 Large Colour-Coded Buckets */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {renderBucket(currentActivity.bucketA)}
        {renderBucket(currentActivity.bucketB)}
      </div>

      {/* Encouraging 1-line feedback */}
      {feedback && !allPlaced && (
        <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />
      )}

      {/* Activity or Stage Completion Card */}
      {allPlaced && (
        <div className="animate-soft-pop rounded-3xl p-4 sm:p-5 bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-center sm:text-start">
            <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
              {subStep === "A" ? (
                <Check className="w-5 h-5 stroke-[3]" />
              ) : (
                <Sparkles className="w-5 h-5" />
              )}
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-sm sm:text-base font-black text-emerald-900 dark:text-emerald-100">
                {subStep === "A"
                  ? "Nice sorting! All letters found their home."
                  : data.stage1.celebrationLine}
              </span>
              <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                {subStep === "A"
                  ? "Next, let's listen for how the sound feels."
                  : "Tap any letter inside the boxes anytime to hear it again."}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              if (subStep === "A") {
                switchSubStep("B");
              } else {
                onComplete(attempts);
              }
            }}
            className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 shrink-0 cursor-pointer"
          >
            <span>{subStep === "A" ? "Next: Sound & Feel" : "Continue to Stage 2: Match"}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </section>
  );
}
