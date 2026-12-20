"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import {
  MEEM_PRACTICE_ITEMS,
  type MeemRuleChoice,
} from "@/data/tajweedRulesData";
import {
  playLetterAudio,
  preloadLetterAudio,
  stopLetterAudio,
} from "@/components/tajweed/CleanLetterAudio";
import { GentleFeedbackBanner, playSoftFeedback } from "@/components/learn/learnHelpers";
import { useTeacherMode } from "@/context/TeacherModeContext";

const MEEM_CHOICES: {
  id: MeemRuleChoice;
  title: string;
  subtitle: string;
  cardClass: string;
  activeClass: string;
}[] = [
  {
    id: "hide",
    title: "Hide",
    subtitle: "Ikhfa Shafawi (before ب)",
    cardClass:
      "bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/70 text-blue-800 dark:text-blue-200 hover:bg-blue-100/80",
    activeClass: "bg-blue-600 text-white border-blue-600",
  },
  {
    id: "merge",
    title: "Merge",
    subtitle: "Idgham Shafawi (before م)",
    cardClass:
      "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100/80",
    activeClass: "bg-emerald-600 text-white border-emerald-600",
  },
  {
    id: "clear",
    title: "Read Clear",
    subtitle: "Izhar Shafawi (other letters)",
    cardClass:
      "bg-rose-50/80 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-200 hover:bg-rose-100/80",
    activeClass: "bg-rose-600 text-white border-rose-600",
  },
];

export default function MeemPractice() {
  const { teacherMode } = useTeacherMode();
  const [index, setIndex] = useState(0);
  const [highlightedMap, setHighlightedMap] = useState<Record<string, boolean>>({});
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [shakeChoice, setShakeChoice] = useState<MeemRuleChoice | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  const item = MEEM_PRACTICE_ITEMS[index];
  const isMeemTapped = Boolean(highlightedMap[item.id]) || teacherMode;
  const isSolved = solvedIds.includes(item.id);
  const allDone = solvedIds.length === MEEM_PRACTICE_ITEMS.length;

  useEffect(() => {
    preloadLetterAudio("م");
    MEEM_PRACTICE_ITEMS.forEach((it) => preloadLetterAudio(it.afterMeemBaseLetter));
    return () => {
      stopLetterAudio();
    };
  }, []);

  const handleTapMeem = () => {
    playLetterAudio("م");
    setHighlightedMap((prev) => ({ ...prev, [item.id]: true }));
    setFeedback(null);
  };

  const handleSelectRule = (choice: MeemRuleChoice) => {
    if (isSolved) return;
    if (!isMeemTapped) {
      playSoftFeedback("hint");
      setFeedback({
        kind: "hint",
        message: "First tap مْ inside the phrase to highlight the letter right after it.",
      });
      return;
    }

    if (choice === item.answer) {
      playSoftFeedback("success");
      setSolvedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
      setFeedback({ kind: "success", message: item.feedback });
    } else {
      playSoftFeedback("hint");
      setShakeChoice(choice);
      setFeedback({
        kind: "hint",
        message: `Look at the letter right after مْ (${item.afterMeemBaseLetter}). Does it hide, merge, or read clear?`,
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
    setHighlightedMap({});
    setSolvedIds([]);
    setFeedback(null);
  };

  return (
    <div className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Practice • Highlight the Meem
          </span>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            Tap مْ and pick the lip rule
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {MEEM_PRACTICE_ITEMS.map((it, i) => {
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
                    ? "bg-emerald-600 text-white border-emerald-600"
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

      {/* Phrase Highlight Card */}
      <div className="p-5 sm:p-6 rounded-3xl bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700 flex flex-col items-center gap-3">
        <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
          {isMeemTapped
            ? `Spotted مْ before ${item.afterMeemBaseLetter}! Choose the rule below.`
            : "Step 1: Tap the quiet Meem (مْ) inside this phrase"}
        </span>

        <div
          dir="rtl"
          className="arabic-font text-4xl sm:text-5xl font-bold leading-relaxed flex flex-wrap items-center justify-center gap-0.5 select-none"
        >
          <span className="text-slate-800 dark:text-gray-100">{item.beforeMeem}</span>
          <button
            type="button"
            onClick={handleTapMeem}
            className={`px-2 py-0.5 rounded-xl border-2 transition-all cursor-pointer active:scale-95 ${
              highlightedMap[item.id]
                ? "bg-emerald-600 text-white border-emerald-500 shadow-xs"
                : "bg-white dark:bg-gray-900 text-emerald-700 dark:text-emerald-300 border-emerald-400 animate-pulse"
            }`}
          >
            {item.meemText}
          </button>
          <button
            type="button"
            onClick={() => playLetterAudio(item.afterMeemBaseLetter)}
            title="Tap to hear next letter"
            className={`px-2 py-0.5 rounded-xl border transition-all cursor-pointer ${
              isMeemTapped
                ? "bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-200 border-amber-300 dark:border-amber-700"
                : "border-transparent text-slate-800 dark:text-gray-100"
            }`}
          >
            {item.afterMeemHighlight}
          </button>
          <span className="text-slate-800 dark:text-gray-100">
            {item.restOfPhrase}
          </span>
        </div>
      </div>

      {/* 3 Rule Choices */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {MEEM_CHOICES.map((choice) => {
          const isChosenCorrect = isSolved && item.answer === choice.id;
          const isShaking = shakeChoice === choice.id;

          return (
            <button
              key={choice.id}
              type="button"
              onClick={() => handleSelectRule(choice.id)}
              className={`p-3.5 rounded-2xl border-2 text-left flex items-center justify-between gap-2 transition-all cursor-pointer ${
                isShaking ? "animate-gentle-shake" : ""
              } ${isChosenCorrect ? choice.activeClass : choice.cardClass}`}
            >
              <div>
                <div className="text-sm font-black">{choice.title}</div>
                <div
                  className={`text-xs font-medium ${
                    isChosenCorrect ? "text-white/90" : "opacity-80"
                  }`}
                >
                  {choice.subtitle}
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

      {isSolved && !allDone && index < MEEM_PRACTICE_ITEMS.length - 1 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleJump(index + 1)}
            className="px-5 py-2 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <span>Next Phrase</span>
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
                Meem Sakinah Mastered!
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                You spotted Hide, Merge, and Read Clear across all 4 phrases.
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
