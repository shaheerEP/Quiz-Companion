"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import { GraduationCap, Play, Sparkles, Volume2, BookOpen, Wind } from "lucide-react";
import Navbar from "@/components/Navbar";
import SifatPractice from "@/components/practice/SifatPractice";
import { playLetterAudio, stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import { flowTitle } from "@/components/tajweed/flowText";
import {
  LETTER_PRESETS,
  OPPOSITE_PAIRS,
  SIFAAT_DATA,
  findPresetByLetter,
  type SifahItem,
} from "@/data/tajweedData";
import { SIFAH_SENSORY_MAP } from "@/data/masteryData";
import { SifahIcon } from "@/components/learn/learnHelpers";
import { useTeacherMode } from "@/context/TeacherModeContext";

const FlowLesson = dynamic(() => import("@/components/tajweed/FlowLesson"));
type SifatViewMode = "learn" | "practice" | "flow";

export default function SifatPage() {
  const { teacherMode } = useTeacherMode();
  const [mode, setMode] = useState<SifatViewMode>("learn");
  const [practiceLetterId, setPracticeLetterId] = useState<string>(
    () => findPresetByLetter("ب")?.id ?? LETTER_PRESETS[0]?.id ?? ""
  );
  const [activeChipKey, setActiveChipKey] = useState<string | null>(null);
  const [flowLetter, setFlowLetter] = useState(() => findPresetByLetter("س")!);

  const nonOppositeSifaat = SIFAAT_DATA.filter(
    (s) => s.category === "non_opposite"
  );

  const resolveAudioAndPreset = (rawChar: string) => {
    const normalized =
      rawChar === "أ" ? "ء" : rawChar === "ة" ? "ت" : rawChar === "ى" ? "ي" : rawChar;
    return findPresetByLetter(normalized) ?? findPresetByLetter(rawChar);
  };

  const handleTapLetterChip = (chipId: string, rawChar: string) => {
    const preset = resolveAudioAndPreset(rawChar);
    const charToPlay = preset?.letter ?? rawChar;
    playLetterAudio(charToPlay);
    setActiveChipKey(`${chipId}-${rawChar}`);
    if (preset) {
      setPracticeLetterId(preset.id);
      setFlowLetter(preset);
    }
  };

  const handleJumpPracticeWithSifah = (sifah: SifahItem) => {
    const firstLetter = sifah.letters[0];
    const preset = firstLetter ? resolveAudioAndPreset(firstLetter) : undefined;
    if (preset) {
      setPracticeLetterId(preset.id);
      playLetterAudio(preset.letter);
    }
    setMode("practice");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        {/* Clean Sifat Header & Mode Switcher */}
        <div className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-3.5 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              <span>Sifat al-Huroof</span>
              <span className="arabic-font text-sm font-bold text-emerald-700 dark:text-emerald-300">
                صفات الحروف
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">
              How each Arabic letter sounds and feels — separate from Makhraj.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Learn vs Practice Toggle */}
            <div className="flex flex-wrap items-center p-1 bg-slate-100 dark:bg-gray-800 rounded-2xl border border-slate-200/80 dark:border-gray-700 text-xs font-bold">
              <button
                type="button"
                onClick={() => setMode("learn")}
                className={`px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "learn"
                    ? "bg-white dark:bg-gray-900 text-slate-900 dark:text-white shadow-xs"
                    : "text-slate-600 dark:text-gray-400 hover:text-slate-900"
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Learn Sifat</span>
              </button>
              <button
                type="button"
                onClick={() => { stopLetterAudio(); setMode("flow"); }}
                aria-pressed={mode === "flow"}
                className="px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer text-sky-700 dark:text-sky-300 aria-pressed:bg-sky-700 aria-pressed:text-white"
              >
                <Wind className="w-4 h-4" />
                {flowTitle.en}
              </button>
              <button
                type="button"
                onClick={() => setMode("practice")}
                className={`px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer ${
                  mode === "practice"
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-slate-600 dark:text-gray-400 hover:text-slate-900"
                }`}
              >
                <Play className="w-3.5 h-3.5" />
                <span>Practice Sifat</span>
              </button>
            </div>
          </div>
        </div>

        {/* Teacher Mode Quick-Jump Strip */}
        {teacherMode && (
          <div className="rounded-2xl px-3.5 py-2.5 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" />
              Teacher Mode: Jump to section
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMode("learn")}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-amber-200 dark:border-amber-800 font-bold text-amber-800 dark:text-amber-200 cursor-pointer hover:bg-amber-100/60"
              >
                Sifat Guide
              </button>
              <button
                type="button"
                onClick={() => setMode("practice")}
                className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer hover:bg-emerald-700"
              >
                4-Stage Sifat Practice
              </button>
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* LEARN SIFAT VIEW                                                 */}
        {/* ================================================================ */}
        {mode === "flow" ? (
          <FlowLesson letter={flowLetter} selectLetter={preset => {
            setFlowLetter(preset);
            setPracticeLetterId(preset.id);
          }} />
        ) : mode === "learn" ? (
          <div className="flex flex-col gap-6">
            {/* Group 1: Opposite Pairs */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Opposites (Pairs)</span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
                    Every letter picks one side from each pair
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
                {OPPOSITE_PAIRS.map((pair) => {
                  const items = pair.itemIds
                    .map((id) => SIFAAT_DATA.find((s) => s.id === id))
                    .filter((s): s is SifahItem => Boolean(s));

                  return (
                    <div
                      key={pair.id}
                      className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 shadow-xs flex flex-col gap-3"
                    >
                      <div className="flex flex-col gap-0.5 border-b border-slate-100 dark:border-gray-800 pb-2.5">
                        <h3 className="text-sm font-black text-slate-900 dark:text-white">
                          {pair.titleEn}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">
                          {pair.descEn}
                        </p>
                      </div>

                      <div className="grid grid-cols-1 gap-2.5">
                        {items.map((sifah) => {
                          const sensory = SIFAH_SENSORY_MAP[sifah.id];
                          return (
                            <div
                              key={sifah.id}
                              className="rounded-2xl p-3 bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/70 dark:border-gray-700/70 flex flex-col gap-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-center gap-2">
                                  {sensory && (
                                    <span
                                      className={`w-7 h-7 rounded-lg flex items-center justify-center border shrink-0 ${sifah.chipClass}`}
                                    >
                                      <SifahIcon
                                        iconKey={sensory.iconKey}
                                        className="w-3.5 h-3.5"
                                      />
                                    </span>
                                  )}
                                  <div>
                                    <div className="text-xs sm:text-sm font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                                      <span>{sifah.en}</span>
                                      <span className="arabic-font text-xs opacity-75">
                                        {sifah.ar}
                                      </span>
                                    </div>
                                    <p className="text-xs text-slate-600 dark:text-gray-300 font-medium">
                                      {sifah.technicalEn}
                                    </p>
                                  </div>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => handleJumpPracticeWithSifah(sifah)}
                                  className="shrink-0 px-2.5 py-1 rounded-lg bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 hover:border-emerald-400 text-[11px] font-bold text-slate-700 dark:text-gray-200 cursor-pointer transition-colors"
                                >
                                  Practice
                                </button>
                              </div>

                              <div dir="rtl" className="flex flex-wrap gap-1 pt-0.5">
                                {sifah.letters.map((ltr, idx) => {
                                  const key = `${sifah.id}-${ltr}`;
                                  const isHighlighted = activeChipKey === key;
                                  return (
                                    <button
                                      key={`${key}-${idx}`}
                                      type="button"
                                      onClick={() => handleTapLetterChip(sifah.id, ltr)}
                                      className={`arabic-font px-2 py-0.5 rounded-lg border text-sm font-bold transition-all cursor-pointer active:scale-95 ${
                                        isHighlighted
                                          ? "bg-emerald-600 text-white border-emerald-600"
                                          : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 text-slate-800 dark:text-gray-100 hover:border-emerald-400"
                                      }`}
                                    >
                                      {ltr}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Group 2: Special Sifat (No Opposite) */}
            <section className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Unique Qualities (No Opposite)</span>
                  <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
                    Tap any letter to hear its sound
                  </span>
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {nonOppositeSifaat.map((sifah) => {
                  const sensory = SIFAH_SENSORY_MAP[sifah.id];
                  return (
                    <div
                      key={sifah.id}
                      className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 shadow-xs flex flex-col justify-between gap-3"
                    >
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {sensory && (
                              <span
                                className={`w-8 h-8 rounded-xl flex items-center justify-center border shrink-0 ${sifah.chipClass}`}
                              >
                                <SifahIcon
                                  iconKey={sensory.iconKey}
                                  className="w-4 h-4"
                                />
                              </span>
                            )}
                            <div>
                              <h3 className="text-sm font-black text-slate-900 dark:text-white">
                                {sifah.en}
                              </h3>
                              <span className="text-[11px] font-semibold text-slate-500 dark:text-gray-400">
                                {sifah.literalEn}
                              </span>
                            </div>
                          </div>
                          <span className="arabic-font text-sm font-bold text-slate-600 dark:text-gray-300">
                            {sifah.ar}
                          </span>
                        </div>

                        <p className="text-xs text-slate-600 dark:text-gray-300 font-medium leading-relaxed">
                          {sifah.technicalEn}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-gray-800">
                        <div dir="rtl" className="flex flex-wrap gap-1">
                          {sifah.letters.map((ltr, idx) => {
                            const key = `${sifah.id}-${ltr}`;
                            const isHighlighted = activeChipKey === key;
                            return (
                              <button
                                key={`${key}-${idx}`}
                                type="button"
                                onClick={() => handleTapLetterChip(sifah.id, ltr)}
                                className={`arabic-font px-2.5 py-0.5 rounded-lg border text-base font-bold transition-all cursor-pointer active:scale-95 flex items-center gap-1 ${
                                  isHighlighted
                                    ? "bg-emerald-600 text-white border-emerald-600"
                                    : "bg-slate-50 dark:bg-gray-800 border-slate-200 dark:border-gray-700 text-slate-800 dark:text-gray-100 hover:border-emerald-400"
                                }`}
                              >
                                {ltr}
                              </button>
                            );
                          })}
                        </div>

                        <button
                          type="button"
                          onClick={() => handleJumpPracticeWithSifah(sifah)}
                          className="shrink-0 px-2.5 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 text-[11px] font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer flex items-center gap-1"
                        >
                          <Volume2 className="w-3 h-3" />
                          <span>Practice</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Bottom Callout to Sifat Practice */}
            <div className="rounded-3xl p-4 sm:p-5 bg-emerald-50/80 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
                <div>
                  <div className="text-sm font-black text-emerald-900 dark:text-emerald-100">
                    Ready to test your ear?
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                    Sort letters by sound, match sensory icons, and check Sifat in 4 quick steps.
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMode("practice")}
                className="px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-bold cursor-pointer shadow-xs"
              >
                Start Sifat Practice
              </button>
            </div>
          </div>
        ) : (
          /* ================================================================ */
          /* PRACTICE SIFAT VIEW                                              */
          /* ================================================================ */
          <SifatPractice initialLetterId={practiceLetterId} />
        )}
      </main>
    </div>
  );
}
