"use client";

import React, { useState } from "react";
import { ArrowRight, CheckCircle2, RotateCcw, Sparkles } from "lucide-react";
import {
  HAMZATUL_WASL_PRACTICE_ITEMS,
  type WaslVowelChoice,
} from "@/data/tajweedRulesData";
import { GentleFeedbackBanner, playSoftFeedback } from "@/components/learn/learnHelpers";
import { useTeacherMode } from "@/context/TeacherModeContext";

const VOWEL_BUTTONS: {
  id: WaslVowelChoice;
  label: string;
  mark: string;
  sublabel: string;
}[] = [
  { id: "a", label: "a", mark: "َ", sublabel: "Fathah (Al- nouns)" },
  { id: "i", label: "i", mark: "ِ", sublabel: "Kasrah (3rd is a / i)" },
  { id: "u", label: "u", mark: "ُ", sublabel: "Dammah (3rd is u)" },
];

const WASL_SETS: { id: "core" | "extra"; label: string }[] = [
  { id: "core", label: "Set 1: Core Words (4)" },
  { id: "extra", label: "Set 2: More Words (4)" },
];

export default function HamzatulWaslPractice() {
  const { teacherMode } = useTeacherMode();
  const [activeGroup, setActiveGroup] = useState<"core" | "extra">("core");
  const [index, setIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [shakeChoice, setShakeChoice] = useState<WaslVowelChoice | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  const items = HAMZATUL_WASL_PRACTICE_ITEMS.filter(
    (it) => it.setGroup === activeGroup
  );
  const item = items[index] ?? items[0];
  const isSolved = solvedIds.includes(item.id);
  const solvedCountInSet = items.filter((it) => solvedIds.includes(it.id)).length;
  const allDone = solvedCountInSet === items.length;

  const handleSelectVowel = (choice: WaslVowelChoice) => {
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
        message: item.isAlNoun
          ? "Notice it begins with ال (Al-) — how do all ال words start?"
          : "Look at the vowel mark on the blue 3rd letter.",
      });
      window.setTimeout(() => setShakeChoice(null), 420);
    }
  };

  const handleJump = (nextIdx: number) => {
    setIndex(nextIdx);
    setFeedback(null);
  };

  const handleSelectGroup = (group: "core" | "extra") => {
    setActiveGroup(group);
    setIndex(0);
    setFeedback(null);
  };

  const handleReset = () => {
    setIndex(0);
    setSolvedIds((prev) => prev.filter((id) => !items.some((it) => it.id === id)));
    setFeedback(null);
  };

  return (
    <div className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-xs flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Practice • Start-Sound Picker
          </span>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            How do we start this word?
          </h3>
        </div>

        <div className="flex items-center gap-1.5">
          {items.map((it, i) => {
            const done = solvedIds.includes(it.id);
            const active = i === index;
            const clickable = teacherMode || done || i <= solvedCountInSet;
            return (
              <button
                key={it.id}
                type="button"
                disabled={!clickable}
                onClick={() => handleJump(i)}
                className={`w-7 h-7 rounded-full text-xs font-bold border transition-all ${
                  active
                    ? "bg-amber-600 text-white border-amber-600"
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
            title="Restart set"
            className="p-1.5 rounded-xl bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 hover:bg-slate-200 cursor-pointer ml-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Example Set Switcher */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-bold text-slate-400 mr-1">
          Example Set:
        </span>
        {WASL_SETS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => handleSelectGroup(s.id)}
            className={`px-3 py-1 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              activeGroup === s.id
                ? "bg-amber-600 text-white border-amber-600 shadow-2xs"
                : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:border-amber-400"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Word Display with Soft Blue 3rd Letter Highlight */}
      <div className="p-6 rounded-3xl bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700 flex flex-col items-center gap-2">
        <div
          dir="rtl"
          className="arabic-font text-5xl sm:text-6xl font-bold leading-relaxed flex items-center justify-center"
        >
          <span className="text-slate-900 dark:text-white">{item.prefixPart}</span>
          <span className="px-2 py-0.5 mx-0.5 rounded-2xl bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-200 border border-blue-300 dark:border-blue-700">
            {item.highlightedPart}
          </span>
          <span className="text-slate-900 dark:text-white">{item.restPart}</span>
        </div>

        <p className="text-xs font-semibold text-slate-500 dark:text-gray-400">
          Look at the soft blue clue inside the word.
        </p>
      </div>

      {/* 3 Vowel Buttons */}
      <div className="grid grid-cols-3 gap-2.5">
        {VOWEL_BUTTONS.map((btn) => {
          const isChosenCorrect = isSolved && item.answer === btn.id;
          const isShaking = shakeChoice === btn.id;

          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => handleSelectVowel(btn.id)}
              className={`p-3.5 rounded-2xl border-2 flex flex-col items-center gap-1 transition-all cursor-pointer ${
                isShaking ? "animate-gentle-shake" : ""
              } ${
                isChosenCorrect
                  ? "bg-emerald-600 text-white border-emerald-600"
                  : "bg-slate-50/90 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 hover:border-blue-400 text-slate-900 dark:text-white"
              }`}
            >
              <span className="text-xl sm:text-2xl font-black flex items-center gap-1">
                <span>{btn.label}</span>
                <span className="arabic-font text-2xl opacity-85">({btn.mark})</span>
              </span>
              <span
                className={`text-[11px] font-medium text-center ${
                  isChosenCorrect
                    ? "text-white/90"
                    : "text-slate-500 dark:text-gray-400"
                }`}
              >
                {btn.sublabel}
              </span>
              {isChosenCorrect && <CheckCircle2 className="w-4 h-4 mt-0.5" />}
            </button>
          );
        })}
      </div>

      {feedback && (
        <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />
      )}

      {isSolved && !allDone && index < items.length - 1 && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => handleJump(index + 1)}
            className="px-5 py-2 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            <span>Next Word</span>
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
                Hamzatul Wasl Set Complete! ({solvedCountInSet}/{items.length})
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                You know how to start with a, i, and u.
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-gray-900 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer"
            >
              Repeat Set
            </button>
            {activeGroup === "core" && (
              <button
                type="button"
                onClick={() => handleSelectGroup("extra")}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>Try More Words</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
