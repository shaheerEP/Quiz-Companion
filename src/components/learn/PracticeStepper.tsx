"use client";

import React from "react";
import { Check, Lock } from "lucide-react";
import type { ZoneTheme } from "@/data/masteryData";

export type StageNumber = 1 | 2 | 3 | 4;

interface StepDef {
  stage: StageNumber;
  label: string;
  shortLabel: string;
}

const STEPS: StepDef[] = [
  { stage: 1, label: "1. Sort", shortLabel: "Sort" },
  { stage: 2, label: "2. Match", shortLabel: "Match" },
  { stage: 3, label: "3. Identify", shortLabel: "Identify" },
  { stage: 4, label: "4. Name", shortLabel: "Name" },
];

interface PracticeStepperProps {
  currentStage: StageNumber;
  completedStages: number[];
  teacherMode: boolean;
  zoneTheme: ZoneTheme;
  onSelectStage: (stage: StageNumber) => void;
}

export default function PracticeStepper({
  currentStage,
  completedStages,
  teacherMode,
  zoneTheme,
  onSelectStage,
}: PracticeStepperProps) {
  const highestCompleted = completedStages.length > 0 ? Math.max(...completedStages) : 0;
  const maxUnlocked = Math.min(4, highestCompleted + 1);

  return (
    <nav aria-label="4-stage learning progress" className="w-full">
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-2.5">
        {STEPS.map((step) => {
          const isCurrent = currentStage === step.stage;
          const isCompleted = completedStages.includes(step.stage);
          const isUnlocked = teacherMode || step.stage <= maxUnlocked || isCompleted;

          return (
            <li key={step.stage} className="min-w-0">
              <button
                type="button"
                disabled={!isUnlocked}
                onClick={() => isUnlocked && onSelectStage(step.stage)}
                aria-current={isCurrent ? "step" : undefined}
                className={`w-full px-1.5 sm:px-3 py-2 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-1 sm:gap-1.5 select-none ${
                  isCurrent
                    ? `${zoneTheme.bgSoft} ${zoneTheme.border} ${zoneTheme.textStrong} ring-2 ${zoneTheme.ring} shadow-xs`
                    : isCompleted
                    ? "bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/70 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100/70 dark:hover:bg-emerald-900/40 cursor-pointer"
                    : isUnlocked
                    ? "bg-white dark:bg-gray-900 border-slate-200/80 dark:border-gray-700 text-slate-700 dark:text-gray-200 hover:bg-slate-50 dark:hover:bg-gray-800 cursor-pointer"
                    : "bg-slate-100/70 dark:bg-gray-900/40 border-slate-200/60 dark:border-gray-800 text-slate-400 dark:text-gray-600 cursor-not-allowed opacity-75"
                }`}
              >
                <span
                  className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full text-[10px] sm:text-[11px] font-black flex items-center justify-center shrink-0 ${
                    isCompleted && !isCurrent
                      ? "bg-emerald-600 text-white"
                      : isCurrent
                      ? zoneTheme.bgSolid
                      : "bg-slate-200/80 dark:bg-gray-800 text-slate-600 dark:text-gray-400"
                  }`}
                >
                  {isCompleted && !isCurrent ? (
                    <Check className="w-3 h-3 stroke-[3]" />
                  ) : !isUnlocked ? (
                    <Lock className="w-2.5 h-2.5" />
                  ) : (
                    step.stage
                  )}
                </span>
                <span className="truncate hidden sm:inline">{step.shortLabel}</span>
                <span className="truncate sm:hidden text-[11px]">{step.shortLabel}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
