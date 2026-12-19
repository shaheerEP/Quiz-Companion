"use client";

import React, { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Volume2,
  GraduationCap,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import {
  playLetterAudio,
  preloadLetterAudio,
  stopLetterAudio,
} from "@/components/tajweed/CleanLetterAudio";
import {
  MAKHRAJ_ZONES,
  ZONE_THEMES,
  getLetterMasteryData,
  getServerMasteryStore,
  loadMasteryStore,
  saveLetterStageProgress,
  subscribeMasteryStore,
  type LetterMasteryData,
} from "@/data/masteryData";
import PracticeStepper, { type StageNumber } from "@/components/learn/PracticeStepper";
import Stage1Sort from "@/components/learn/Stage1Sort";
import Stage2Match from "@/components/learn/Stage2Match";
import Stage3Identify from "@/components/learn/Stage3Identify";
import Stage4Name from "@/components/learn/Stage4Name";

interface LearnLetterClientProps {
  data: LetterMasteryData;
}

export default function LearnLetterClient({ data }: LearnLetterClientProps) {
  const [currentStage, setCurrentStage] = useState<StageNumber>(1);
  const [teacherMode, setTeacherMode] = useState(false);
  const [isPlayingHeaderAudio, setIsPlayingHeaderAudio] = useState(false);
  const [sessionResetKey, setSessionResetKey] = useState(0);

  const masteryStore = useSyncExternalStore(
    subscribeMasteryStore,
    loadMasteryStore,
    getServerMasteryStore
  );
  const completedStages = masteryStore.letters[data.id]?.completedStages || [];

  const zoneTheme = ZONE_THEMES[data.zone];
  const prevLetter = getLetterMasteryData(data.prevLetterId);
  const nextLetter = getLetterMasteryData(data.nextLetterId);

  useEffect(() => {
    // Preload primary and confusable letter audio cleanly
    preloadLetterAudio(data.letter).catch(() => {});
    preloadLetterAudio(data.stage3.earTraining.confusableLetter).catch(() => {});

    return () => {
      stopLetterAudio();
    };
  }, [data.id, data.letter, data.stage3.earTraining.confusableLetter]);

  const handlePlayHeaderAudio = () => {
    setIsPlayingHeaderAudio(true);
    playLetterAudio(data.letter, () => setIsPlayingHeaderAudio(false));
  };

  const handleSelectStage = (stage: StageNumber) => {
    stopLetterAudio();
    setIsPlayingHeaderAudio(false);
    setCurrentStage(stage);
  };

  const handleStageComplete = (stage: StageNumber, attempts: number, voiceRecorded?: boolean) => {
    saveLetterStageProgress(
      data.id,
      data.letter,
      stage,
      attempts,
      voiceRecorded
    );
    stopLetterAudio();
    setIsPlayingHeaderAudio(false);

    if (stage < 4) {
      setCurrentStage((stage + 1) as StageNumber);
    }
  };

  const handlePracticeAgain = () => {
    stopLetterAudio();
    setIsPlayingHeaderAudio(false);
    setCurrentStage(1);
    setSessionResetKey((k) => k + 1);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 text-slate-800 dark:text-gray-100 flex flex-col relative selection:bg-emerald-500 selection:text-white">
      <Navbar />

      {/* Subtle ambient glow matching main studio */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-96 h-96 bg-emerald-200/35 dark:bg-emerald-950/20 rounded-full blur-[120px]" />
        <div className="absolute top-1/3 -right-40 w-96 h-96 bg-sky-200/25 dark:bg-sky-950/20 rounded-full blur-[140px]" />
      </div>

      <main className="flex-1 max-w-4xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-6 flex flex-col gap-4 relative z-10">
        {/* Top Bar: Back Button, Letter Badge + Audio, Teacher Mode Toggle, 4-Step Stepper */}
        <header className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-3.5 sm:p-5 shadow-sm flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left: Back to Main Grid */}
            <Link
              href="/"
              className="px-3 py-2 rounded-2xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>All Letters</span>
            </Link>

            {/* Center: Current Letter Badge + Play Audio */}
            <div className="flex items-center gap-3">
              <div
                className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border-2 flex items-center justify-center shadow-xs select-none ${zoneTheme.bgSoft} ${zoneTheme.border}`}
              >
                <span
                  className={`arabic-font text-4xl sm:text-5xl font-bold leading-none ${zoneTheme.textStrong}`}
                >
                  {data.letter}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white leading-tight">
                    {data.nameEn}
                  </h1>
                  {currentStage !== 4 && (
                    <span
                      className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[11px] font-bold ${zoneTheme.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${zoneTheme.dot}`} />
                      <span>{zoneTheme.shortLabel}</span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handlePlayHeaderAudio}
                  className={`self-start px-3 py-1 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer ${
                    isPlayingHeaderAudio
                      ? "bg-emerald-600 text-white border-emerald-500"
                      : "bg-slate-100 dark:bg-gray-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-slate-700 dark:text-gray-200 border-slate-200 dark:border-gray-700"
                  }`}
                >
                  <Volume2
                    className={`w-3.5 h-3.5 ${isPlayingHeaderAudio ? "animate-pulse" : ""}`}
                  />
                  <span>Play Audio</span>
                </button>
              </div>
            </div>

            {/* Right: Teacher Mode Toggle */}
            <button
              type="button"
              role="switch"
              aria-checked={teacherMode}
              onClick={() => setTeacherMode((v) => !v)}
              title="Teacher Mode lets you jump freely to any stage during live lessons"
              className={`px-3 py-2 rounded-2xl border text-xs font-bold flex items-center gap-2 transition-all cursor-pointer select-none shrink-0 ${
                teacherMode
                  ? "bg-indigo-50 dark:bg-indigo-950/50 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300 shadow-xs"
                  : "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 text-slate-600 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800"
              }`}
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span className="hidden sm:inline">Teacher Mode</span>
              <span
                className={`w-7 h-4 rounded-full p-0.5 transition-colors flex items-center ${
                  teacherMode ? "bg-indigo-600 justify-end" : "bg-slate-300 dark:bg-gray-600 justify-start"
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-white shadow-xs" />
              </span>
            </button>
          </div>

          {/* 4-Step Progress Stepper */}
          <PracticeStepper
            currentStage={currentStage}
            completedStages={completedStages}
            teacherMode={teacherMode}
            zoneTheme={zoneTheme}
            onSelectStage={handleSelectStage}
          />
        </header>

        {/* Active Stage Micro-Task */}
        <div key={`${data.id}_${sessionResetKey}_${currentStage}`}>
          {currentStage === 1 && (
            <Stage1Sort
              data={data}
              teacherMode={teacherMode}
              onComplete={(attempts) => handleStageComplete(1, attempts)}
            />
          )}

          {currentStage === 2 && (
            <Stage2Match
              data={data}
              teacherMode={teacherMode}
              onComplete={(attempts) => handleStageComplete(2, attempts)}
            />
          )}

          {currentStage === 3 && (
            <Stage3Identify
              data={data}
              teacherMode={teacherMode}
              onComplete={(attempts) => handleStageComplete(3, attempts)}
            />
          )}

          {currentStage === 4 && (
            <Stage4Name
              data={data}
              teacherMode={teacherMode}
              alreadyMastered={completedStages.includes(4)}
              onComplete={(attempts, voiceRecorded) =>
                handleStageComplete(4, attempts, voiceRecorded)
              }
              onPracticeAgain={handlePracticeAgain}
            />
          )}
        </div>

        {/* Calm Footer: Consistent Zone Colour Legend + Next/Prev Letter */}
        <footer className="bg-white/80 dark:bg-gray-900/80 border border-slate-200/70 dark:border-gray-800 rounded-2xl px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            {MAKHRAJ_ZONES.map((z) => (
              <span
                key={z.id}
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold ${z.badge}`}
              >
                <span className={`w-2 h-2 rounded-full ${z.dot}`} />
                <span>{z.nameEn.split(" ")[0]}</span>
              </span>
            ))}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {prevLetter && (
              <Link
                href={`/learn/${prevLetter.id}`}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 font-bold flex items-center gap-1 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span className="arabic-font text-base leading-none">{prevLetter.letter}</span>
              </Link>
            )}
            {nextLetter && (
              <Link
                href={`/learn/${nextLetter.id}`}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 font-bold flex items-center gap-1 transition-colors"
              >
                <span className="arabic-font text-base leading-none">{nextLetter.letter}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </footer>
      </main>
    </div>
  );
}
