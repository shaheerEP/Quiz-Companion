"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles, Volume2 } from "lucide-react";
import {
  NOON_PRACTICE_ITEMS,
  type NoonRuleChoice,
} from "@/data/tajweedRulesData";
import {
  playLetterAudio,
  preloadLetterAudio,
  stopLetterAudio,
} from "@/components/tajweed/CleanLetterAudio";
import { GentleFeedbackBanner, playSoftFeedback } from "@/components/learn/learnHelpers";
import { useTeacherMode } from "@/context/TeacherModeContext";

const RULE_BUCKETS: {
  id: NoonRuleChoice;
  title: string;
  subtitle: string;
  cardClass: string;
  activeClass: string;
}[] = [
  {
    id: "izhar",
    title: "Izhar — Clear",
    subtitle: "Read 'N' clearly",
    cardClass:
      "bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-200 hover:bg-rose-100/80",
    activeClass: "bg-rose-600 text-white border-rose-600",
  },
  {
    id: "idgham",
    title: "Idgham — Merge",
    subtitle: "Merge 'N' into next letter",
    cardClass:
      "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/80",
    activeClass: "bg-emerald-600 text-white border-emerald-600",
  },
  {
    id: "iqlab",
    title: "Iqlab — Change",
    subtitle: "Turn 'N' into soft 'M'",
    cardClass:
      "bg-purple-50/80 dark:bg-purple-950/30 border-purple-200 dark:border-purple-800/70 text-purple-800 dark:text-purple-200 hover:bg-purple-100/80",
    activeClass: "bg-purple-600 text-white border-purple-600",
  },
  {
    id: "ikhfa",
    title: "Ikhfa — Hide",
    subtitle: "Hide 'N' with nasal hold",
    cardClass:
      "bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/70 text-blue-800 dark:text-blue-200 hover:bg-blue-100/80",
    activeClass: "bg-blue-600 text-white border-blue-600",
  },
];

export default function NoonPractice() {
  const { teacherMode } = useTeacherMode();
  const [index, setIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [shakeChoice, setShakeChoice] = useState<NoonRuleChoice | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  const item = NOON_PRACTICE_ITEMS[index];
  const isSolved = solvedIds.includes(item.id);
  const allDone = solvedIds.length === NOON_PRACTICE_ITEMS.length;

  useEffect(() => {
    preloadLetterAudio("ن");
    NOON_PRACTICE_ITEMS.forEach((it) => preloadLetterAudio(it.nextLetter));
    return () => {
      stopLetterAudio();
    };
  }, []);

  const handleSelectBucket = (choice: NoonRuleChoice) => {
    if (isSolved) return;
    if (choice === item.answer) {
      playSoftFeedback("success");
      setSolvedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      setFeedback({ kind: "success", message: item.feedback });
    } else {
      playSoftFeedback("hint");
      setShakeChoice(choice);
      setFeedback({
        kind: "hint",
        message: `Not quite — look closely at ${item.nextLetter} (${item.nextLetterName}) right after نْ.`,
      });
      window.setTimeout(() => setShakeChoice(null), 420);
    }
  };

  const handleJump = (nextIdx: number) => {
    setIndex(nextIdx);
    setFeedback(null);
  };

  const handleReset = () => {
    stopLetterAudio();
    setIndex(0);
    setSolvedIds([]);
    setFeedback(null);
  };

  return (
    <div className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Practice • Next-Letter Detector
          </span>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            Which rule does this letter trigger?
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {NOON_PRACTICE_ITEMS.map((it, i) => {
            const done = solvedIds.includes(it.id);
            const active = i === index;
            const clickable = teacherMode || done || i <= solvedIds.length;
            return (
              <button
                key={it.id}
                type="button"
                disabled={!clickable}
                onClick={() => handleJump(i)}
                className={`w-7 h-7 rounded-full text-xs font-bold border transition-all ${
                  active
                    ? "bg-blue-600 text-white border-blue-600"
                    : done
                    ? "bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 border-emerald-300 cursor-pointer"
                    : "bg-slate-100 dark:bg-gray-800 text-slate-500 dark:text-gray-400 border-slate-200 dark:border-gray-700"
                } ${clickable ? "cursor-pointer" : "opacity-60 cursor-not-allowed"}`}
              >
                {i + 1}
              </button>
            );
          })}
          <button
            type="button"
            onClick={handleReset}
            title="Restart practice"
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 hover:bg-slate-200 cursor-pointer ml-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Prompt Card: Noon Sakinah + Next Letter */}
      <div className="p-5 rounded-3xl bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700 flex flex-col items-center gap-3">
        <div className="flex items-center gap-3 sm:gap-4" dir="rtl">
          <button
            type="button"
            onClick={() => playLetterAudio("ن")}
            className="px-4 py-2.5 rounded-2xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 flex flex-col items-center gap-0.5 cursor-pointer hover:border-blue-400 active:scale-95 transition-all"
          >
            <span className="arabic-font text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-none">
              نْ
            </span>
            <span className="text-[10px] font-bold text-slate-500">Quiet Noon</span>
          </button>

          <span className="text-xl font-black text-slate-400">+</span>

          <button
            type="button"
            onClick={() => playLetterAudio(item.nextLetter)}
            className="px-4 py-2.5 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border-2 border-blue-300 dark:border-blue-700 flex flex-col items-center gap-0.5 cursor-pointer hover:scale-105 active:scale-95 transition-all"
          >
            <span className="arabic-font text-4xl sm:text-5xl font-bold text-blue-700 dark:text-blue-200 leading-none">
              {item.nextLetter}
            </span>
            <span className="text-[10px] font-bold text-blue-600 dark:text-blue-300 flex items-center gap-1">
              <Volume2 className="w-3 h-3" />
              {item.nextLetterName}
            </span>
          </button>
        </div>

        <div className="text-xs text-slate-500 dark:text-gray-400 font-semibold flex items-center gap-2">
          <span>Example:</span>
          <span className="arabic-font text-xl font-bold text-slate-800 dark:text-white">
            {item.exampleWord}
          </span>
        </div>
      </div>

      {/* 4 Colour-Coded Rule Buckets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {RULE_BUCKETS.map((bucket) => {
          const isChosenCorrect = isSolved && item.answer === bucket.id;
          const isShaking = shakeChoice === bucket.id;

          return (
            <button
              key={bucket.id}
              type="button"
              onClick={() => handleSelectBucket(bucket.id)}
              className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                isShaking ? "animate-gentle-shake" : ""
              } ${isChosenCorrect ? bucket.activeClass : bucket.cardClass}`}
            >
              <div>
                <div className="text-sm font-black">{bucket.title}</div>
                <div
                  className={`text-xs font-medium ${
                    isChosenCorrect ? "text-white/90" : "opacity-80"
                  }`}
                >
                  {bucket.subtitle}
                </div>
              </div>
              {isChosenCorrect && <CheckCircle2 className="w-5 h-5 shrink-0" />}
            </button>
          );
        })}
      </div>

      {feedback && (
        <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />
      )}

      {isSolved && !allDone && index < NOON_PRACTICE_ITEMS.length - 1 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleJump(index + 1)}
            className="px-5 py-2 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <span>Next Item</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {allDone && (
        <div className="animate-soft-pop rounded-2xl p-4 bg-emerald-50/90 dark:bg-emerald-950/35 border border-emerald-200 dark:border-emerald-800/70 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="text-sm font-black text-emerald-900 dark:text-emerald-100">
                All 5 Noon Sakinah rules spotted!
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                You practiced Clear, Merge, Change, and Hide.
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-xl bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
          >
            Practice Again
          </button>
        </div>
      )}
    </div>
  );
}
