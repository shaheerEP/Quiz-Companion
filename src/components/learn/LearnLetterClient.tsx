"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, GraduationCap } from "lucide-react";
import Navbar from "@/components/Navbar";
import MakhrajPractice from "@/components/practice/MakhrajPractice";
import { ZONE_THEMES, type LetterMasteryData } from "@/data/masteryData";
import { useTeacherMode } from "@/context/TeacherModeContext";

interface LearnLetterClientProps {
  data: LetterMasteryData;
}

export default function LearnLetterClient({ data }: LearnLetterClientProps) {
  const { teacherMode } = useTeacherMode();
  const zoneTheme = ZONE_THEMES[data.zone];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 w-full max-w-5xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        {/* Clean Back Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-gray-900 border border-slate-200/80 dark:border-gray-800 text-xs font-bold text-slate-700 dark:text-gray-200 hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors shadow-2xs"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Makhraj Studio</span>
          </Link>

          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full border text-[11px] font-bold ${zoneTheme.badge}`}
            >
              Makhraj Practice Only
            </span>
            {teacherMode && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-800 text-[11px] font-bold">
                <GraduationCap className="w-3 h-3" />
                Teacher Mode
              </span>
            )}
          </div>
        </div>

        <MakhrajPractice letterId={data.id} />
      </main>
    </div>
  );
}
