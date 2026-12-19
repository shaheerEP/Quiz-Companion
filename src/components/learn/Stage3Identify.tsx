"use client";

import React, { useEffect, useState } from "react";
import { Volume2, Check, ArrowRight, Sparkles, Ear } from "lucide-react";
import { playLetterAudio, stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import { ZONE_THEMES, type LetterMasteryData, type WordHuntItem } from "@/data/masteryData";
import {
  GentleFeedbackBanner,
  SubStepHeader,
  playSoftFeedback,
  speakArabicWord,
} from "@/components/learn/learnHelpers";

interface Stage3IdentifyProps {
  data: LetterMasteryData;
  teacherMode: boolean;
  onComplete: (attempts: number) => void;
}

export default function Stage3Identify({
  data,
  teacherMode,
  onComplete,
}: Stage3IdentifyProps) {
  const [subStep, setSubStep] = useState<"A" | "B">("A");
  const [targetSlot] = useState<"A" | "B">(() =>
    (data.id.charCodeAt(0) + data.id.length) % 2 === 0 ? "A" : "B"
  );
  const [playingSlot, setPlayingSlot] = useState<"A" | "B" | null>(null);
  const [earSolved, setEarSolved] = useState(false);
  const [shakeSlot, setShakeSlot] = useState<"A" | "B" | null>(null);

  const [foundWords, setFoundWords] = useState<Record<string, boolean>>({});
  const [shakeTileKey, setShakeTileKey] = useState<string | null>(null);
  const [playingWordId, setPlayingWordId] = useState<string | null>(null);

  const [feedback, setFeedback] = useState<{ kind: "hint" | "success"; message: string } | null>(
    null
  );
  const [attempts, setAttempts] = useState(1);

  const zoneTheme = ZONE_THEMES[data.zone];

  useEffect(() => {
    return () => {
      stopLetterAudio();
    };
  }, []);

  const slotLetter = (slot: "A" | "B") =>
    slot === targetSlot ? data.letter : data.stage3.earTraining.confusableLetter;

  const handlePlaySound = (slot: "A" | "B") => {
    const ltr = slotLetter(slot);
    setPlayingSlot(slot);
    playLetterAudio(ltr, () => {
      setPlayingSlot((prev) => (prev === slot ? null : prev));
    });
  };

  const handleChooseSound = (slot: "A" | "B") => {
    if (earSolved) return;
    if (slot === targetSlot) {
      playSoftFeedback("success");
      setEarSolved(true);
      setFeedback({
        kind: "success",
        message: `Sharp ears! Sound ${slot} was ${data.letter} (${data.nameEn}), and Sound ${
          slot === "A" ? "B" : "A"
        } was ${data.stage3.earTraining.confusableName}.`,
      });
    } else {
      setAttempts((prev) => prev + 1);
      playSoftFeedback("hint");
      setShakeSlot(slot);
      setFeedback({
        kind: "hint",
        message: data.stage3.earTraining.hint,
      });
      window.setTimeout(() => setShakeSlot(null), 450);
    }
  };

  const handleWordPlay = (word: WordHuntItem) => {
    setPlayingWordId(word.id);
    speakArabicWord(word.arabic, data.letter);
    window.setTimeout(() => {
      setPlayingWordId((prev) => (prev === word.id ? null : prev));
    }, 900);
  };

  const handleTileTap = (
    word: WordHuntItem,
    segIdx: number,
    baseLetter: string,
    isTarget: boolean
  ) => {
    playLetterAudio(baseLetter);
    if (foundWords[word.id]) return;

    if (isTarget) {
      playSoftFeedback("success");
      setFoundWords((prev) => ({ ...prev, [word.id]: true }));
      setFeedback({
        kind: "success",
        message: `Spotted ${data.letter} in "${word.arabic}" (${word.transliteration})!`,
      });
    } else {
      setAttempts((prev) => prev + 1);
      playSoftFeedback("hint");
      const tileKey = `${word.id}_${segIdx}`;
      setShakeTileKey(tileKey);
      setFeedback({
        kind: "hint",
        message: `That letter is ${baseLetter} — keep looking for ${data.letter} (${data.nameEn})!`,
      });
      window.setTimeout(() => setShakeTileKey(null), 450);
    }
  };

  const words = data.stage3.wordHunt.words;
  const foundCount = words.filter((w) => foundWords[w.id]).length;
  const allWordsFound = words.length > 0 && foundCount === words.length;

  const switchSubStep = (next: "A" | "B") => {
    stopLetterAudio();
    setSubStep(next);
    setFeedback(null);
  };

  return (
    <section className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <SubStepHeader
          badge={subStep === "A" ? "Stage 3A • Ear Training" : "Stage 3B • Quranic Word Hunt"}
          title={
            subStep === "A"
              ? data.stage3.earTraining.prompt
              : data.stage3.wordHunt.prompt
          }
          instruction={
            subStep === "A"
              ? "Tap Sound A and Sound B to listen as many times as you like, then choose the real letter."
              : `Tap each word to hear it, then tap ${data.letter} inside the letters below (${foundCount}/${words.length} found).`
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
              3A. Ear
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
              3B. Words
            </button>
          </div>
        )}
      </div>

      {/* Activity 3A: Sound A vs Sound B */}
      {subStep === "A" && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {(["A", "B"] as const).map((slot) => {
              const isPlaying = playingSlot === slot;
              const isTarget = slot === targetSlot;
              const isShaking = shakeSlot === slot;
              const revealTarget = earSolved && isTarget;
              const revealOther = earSolved && !isTarget;

              return (
                <div
                  key={slot}
                  className={`rounded-3xl border-2 p-5 transition-all flex flex-col items-center gap-4 ${
                    isShaking ? "animate-gentle-shake" : ""
                  } ${
                    revealTarget
                      ? `${zoneTheme.bgSoft} ${zoneTheme.border} ring-2 ${zoneTheme.ring}`
                      : revealOther
                      ? "bg-slate-50/70 dark:bg-gray-800/40 border-slate-200/70 dark:border-gray-800 opacity-80"
                      : "bg-slate-50/80 dark:bg-gray-800/50 border-slate-200/80 dark:border-gray-700"
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-gray-400">
                    <Ear className="w-4 h-4" />
                    <span>Sound {slot}</span>
                  </div>

                  {/* Big Listen Button */}
                  <button
                    type="button"
                    onClick={() => handlePlaySound(slot)}
                    className={`w-24 h-24 rounded-3xl border-2 flex flex-col items-center justify-center gap-1.5 transition-all active:scale-95 shadow-sm cursor-pointer ${
                      isPlaying
                        ? "bg-emerald-600 text-white border-emerald-500 ring-4 ring-emerald-400/30"
                        : "bg-white dark:bg-gray-900 text-slate-800 dark:text-white border-slate-200 dark:border-gray-700 hover:border-emerald-400"
                    }`}
                  >
                    <Volume2 className={`w-8 h-8 ${isPlaying ? "animate-pulse" : ""}`} />
                    <span className="text-[11px] font-bold">
                      {isPlaying ? "Playing..." : "Listen"}
                    </span>
                  </button>

                  {/* Revealed letter badge or Choose button */}
                  {earSolved ? (
                    <div className="flex items-center gap-2">
                      <span
                        className={`arabic-font text-3xl font-bold px-3 py-1 rounded-xl border ${
                          isTarget
                            ? `${zoneTheme.bgSoft} ${zoneTheme.border} ${zoneTheme.textStrong}`
                            : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 text-slate-700 dark:text-gray-300"
                        }`}
                      >
                        {slotLetter(slot)}
                      </span>
                      <span className="text-xs font-bold text-slate-600 dark:text-gray-300">
                        {isTarget ? data.nameEn : data.stage3.earTraining.confusableName}
                      </span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleChooseSound(slot)}
                      className="w-full py-2.5 px-4 rounded-2xl bg-white dark:bg-gray-900 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 text-slate-800 dark:text-white border border-slate-200 dark:border-gray-700 font-bold text-sm transition-all active:scale-95 shadow-xs cursor-pointer"
                    >
                      It&apos;s Sound {slot} ({data.letter})
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {feedback && <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />}

          {earSolved && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => switchSubStep("B")}
                className="animate-soft-pop w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <span>Next: Word Hunt</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Activity 3B: Word Hunt */}
      {subStep === "B" && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {words.map((word) => {
              const isFound = Boolean(foundWords[word.id]);
              const isWordPlaying = playingWordId === word.id;

              return (
                <div
                  key={word.id}
                  className={`rounded-3xl border-2 p-4 transition-all flex flex-col justify-between gap-4 ${
                    isFound
                      ? `${zoneTheme.bgSoft} ${zoneTheme.border} shadow-sm`
                      : "bg-slate-50/80 dark:bg-gray-800/45 border-slate-200/80 dark:border-gray-700/80"
                  }`}
                >
                  {/* Word Header + Audio Button */}
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleWordPlay(word)}
                      className="text-start group cursor-pointer"
                      title="Tap to hear word"
                    >
                      <div
                        dir="rtl"
                        className="arabic-font text-4xl sm:text-5xl font-bold leading-snug text-slate-900 dark:text-white"
                      >
                        {word.segments.map((seg, idx) => (
                          <span
                            key={idx}
                            className={
                              isFound && seg.isTarget ? zoneTheme.textStrong : undefined
                            }
                          >
                            {seg.text}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-gray-400 mt-1">
                        <span>{word.transliteration}</span>
                        <span>•</span>
                        <span>{word.meaning}</span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleWordPlay(word)}
                      aria-label={`Play ${word.transliteration}`}
                      className={`w-10 h-10 rounded-2xl border flex items-center justify-center shrink-0 transition-all active:scale-95 cursor-pointer ${
                        isWordPlaying
                          ? "bg-emerald-600 text-white border-emerald-500"
                          : "bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-200 border-slate-200 dark:border-gray-700 hover:border-emerald-400"
                      }`}
                    >
                      <Volume2 className={`w-4 h-4 ${isWordPlaying ? "animate-pulse" : ""}`} />
                    </button>
                  </div>

                  {/* Interactive Letter Tiles in RTL order */}
                  <div className="flex flex-col gap-1.5">
                    <span className="text-[11px] font-bold text-slate-500 dark:text-gray-400">
                      {isFound ? (
                        <span className={`inline-flex items-center gap-1 ${zoneTheme.textStrong}`}>
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                          Found {data.letter}!
                        </span>
                      ) : (
                        `Tap ${data.letter} below:`
                      )}
                    </span>

                    <div dir="rtl" className="flex flex-wrap items-center gap-2">
                      {word.segments.map((seg, segIdx) => {
                        const tileKey = `${word.id}_${segIdx}`;
                        const isShaking = shakeTileKey === tileKey;
                        const isHighlighted = isFound && seg.isTarget;

                        return (
                          <button
                            key={tileKey}
                            type="button"
                            onClick={() =>
                              handleTileTap(word, segIdx, seg.baseLetter, seg.isTarget)
                            }
                            className={`arabic-font text-2xl sm:text-3xl font-bold min-w-[3.1rem] h-13 px-2.5 rounded-2xl border-2 flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                              isShaking ? "animate-gentle-shake" : ""
                            } ${
                              isHighlighted
                                ? `${zoneTheme.bgSolid} border-transparent shadow-md scale-105`
                                : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 text-slate-900 dark:text-white hover:border-slate-300 dark:hover:border-gray-600 shadow-xs"
                            }`}
                          >
                            {seg.text}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {feedback && !allWordsFound && (
            <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />
          )}

          {allWordsFound && (
            <div className="animate-soft-pop rounded-3xl p-4 sm:p-5 bg-emerald-50/90 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 text-center sm:text-start">
                <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm sm:text-base font-black text-emerald-900 dark:text-emerald-100">
                    Brilliant spotting! You found {data.letter} in every Quranic word.
                  </span>
                  <span className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    Final step: recall the Makhraj & Sifat on your own and test your voice!
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onComplete(attempts)}
                className="w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 shrink-0 cursor-pointer"
              >
                <span>Continue to Stage 4: Name</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
