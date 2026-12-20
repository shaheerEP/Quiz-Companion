"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Feather,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  RA_LAM_PRACTICE_ITEMS,
  type WeightChoice,
} from "@/data/tajweedRulesData";
import { GentleFeedbackBanner, playSoftFeedback } from "@/components/learn/learnHelpers";
import { useTeacherMode } from "@/context/TeacherModeContext";

const RA_LAM_SETS: { id: "core" | "extra"; label: string }[] = [
  { id: "core", label: "Set 1: Starter (5)" },
  { id: "extra", label: "Set 2: More Cases (5)" },
];

export default function RaLamPractice() {
  const { teacherMode } = useTeacherMode();
  const [activeGroup, setActiveGroup] = useState<"core" | "extra">("core");
  const [index, setIndex] = useState(0);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const [shakeChoice, setShakeChoice] = useState<WeightChoice | null>(null);
  const [feedback, setFeedback] = useState<{
    kind: "hint" | "success";
    message: string;
  } | null>(null);

  const items = RA_LAM_PRACTICE_ITEMS.filter((it) => it.setGroup === activeGroup);
  const item = items[index] ?? items[0];
  const isSolved = solvedIds.includes(item.id);
  const solvedCountInSet = items.filter((it) => solvedIds.includes(it.id)).length;
  const allDone = solvedCountInSet === items.length;

  const handleSelectWeight = (choice: WeightChoice) => {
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
        message:
          item.targetType === "ra"
            ? "Check the vowel on Ra (ر) or on the letter right before it."
            : item.targetType === "lam"
            ? "Remember: any Lam outside the Name of Allah is always Light."
            : "Check the vowel on the letter right before الله.",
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
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Practice • Heavy or Light Toggle
          </span>
          <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
            Is the highlighted letter Heavy or Light?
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
                    ? "bg-rose-600 text-white border-rose-600"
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
        {RA_LAM_SETS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => handleSelectGroup(s.id)}
            className={`px-3 py-1 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              activeGroup === s.id
                ? "bg-rose-600 text-white border-rose-600 shadow-2xs"
                : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:border-rose-400"
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {/* Word Display with Highlighted Target */}
      <div className="p-6 rounded-3xl bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700 flex flex-col items-center gap-2">
        <div
          dir="rtl"
          className="arabic-font text-5xl sm:text-6xl font-bold leading-relaxed flex flex-wrap items-center justify-center"
        >
          {item.beforeTarget && (
            <span className="text-slate-900 dark:text-white whitespace-pre">
              {item.beforeTarget}
            </span>
          )}
          <span className="px-2.5 py-0.5 mx-0.5 rounded-2xl bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-200 border border-amber-300 dark:border-amber-700">
            {item.targetPart}
          </span>
          {item.afterTarget && (
            <span className="text-slate-900 dark:text-white">
              {item.afterTarget}
            </span>
          )}
        </div>

        <p className="text-xs font-semibold text-slate-500 dark:text-gray-400">
          Focus on the highlighted{" "}
          {item.targetType === "ra"
            ? "Ra (ر)"
            : item.targetType === "lam"
            ? "regular Lam (ل)"
            : "word Allah (الله)"}.
        </p>
      </div>

      {/* Heavy vs Light Toggle Buttons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => handleSelectWeight("heavy")}
          className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all cursor-pointer ${
            shakeChoice === "heavy" ? "animate-gentle-shake" : ""
          } ${
            isSolved && item.answer === "heavy"
              ? "bg-amber-600 text-white border-amber-600"
              : "bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-800/70 text-amber-900 dark:text-amber-200 hover:bg-amber-100/80"
          }`}
        >
          <div className="flex items-center gap-3">
            <Dumbbell className="w-5 h-5 shrink-0" />
            <div className="text-left">
              <div className="text-sm font-black">Heavy (Tafkheem)</div>
              <div
                className={`text-xs font-medium ${
                  isSolved && item.answer === "heavy"
                    ? "text-white/90"
                    : "opacity-80"
                }`}
              >
                Full, deep mouth sound
              </div>
            </div>
          </div>
          {isSolved && item.answer === "heavy" && (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          )}
        </button>

        <button
          type="button"
          onClick={() => handleSelectWeight("light")}
          className={`p-4 rounded-2xl border-2 flex items-center justify-between gap-3 transition-all cursor-pointer ${
            shakeChoice === "light" ? "animate-gentle-shake" : ""
          } ${
            isSolved && item.answer === "light"
              ? "bg-blue-600 text-white border-blue-600"
              : "bg-blue-50/80 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800/70 text-blue-900 dark:text-blue-200 hover:bg-blue-100/80"
          }`}
        >
          <div className="flex items-center gap-3">
            <Feather className="w-5 h-5 shrink-0" />
            <div className="text-left">
              <div className="text-sm font-black">Light (Tarqeeq)</div>
              <div
                className={`text-xs font-medium ${
                  isSolved && item.answer === "light"
                    ? "text-white/90"
                    : "opacity-80"
                }`}
              >
                Flat, light mouth sound
              </div>
            </div>
          </div>
          {isSolved && item.answer === "light" && (
            <CheckCircle2 className="w-5 h-5 shrink-0" />
          )}
        </button>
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
                Heavy & Light Set Complete! ({solvedCountInSet}/{items.length})
              </div>
              <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                You practiced Ra (ر) and Lam (ل) across this set.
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
                <span>Try More Cases</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
