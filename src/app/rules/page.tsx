"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  GraduationCap,
  Play,
  Volume2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import NoonPractice from "@/components/rules/NoonPractice";
import MeemPractice from "@/components/rules/MeemPractice";
import HamzatulWaslPractice from "@/components/rules/HamzatulWaslPractice";
import RaLamPractice from "@/components/rules/RaLamPractice";
import {
  RULE_COLOR_STYLES,
  TAJWEED_RULE_MODULES,
  type TajweedRuleModuleId,
} from "@/data/tajweedRulesData";
import { playLetterAudio, stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import { useTeacherMode } from "@/context/TeacherModeContext";

function splitPlayableArabicLetters(str?: string): string[] | null {
  if (!str) return null;
  if (/[a-zA-Z0-9]/.test(str)) return null;
  const tokens = str
    .split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  return tokens.length > 0 ? tokens : null;
}

function playRuleLetterToken(token: string) {
  const normalized = token === "هـ" ? "ه" : token;
  playLetterAudio(normalized);
}

export default function TajweedRulesPage() {
  const { teacherMode } = useTeacherMode();
  const [selectedModuleId, setSelectedModuleId] =
    useState<TajweedRuleModuleId | null>(null);
  const [lessonFocus, setLessonFocus] = useState<"all" | "practice">("all");

  const activeModule = selectedModuleId
    ? TAJWEED_RULE_MODULES.find((m) => m.id === selectedModuleId) ?? null
    : null;

  const openModule = (
    id: TajweedRuleModuleId,
    focus: "all" | "practice" = "all"
  ) => {
    stopLetterAudio();
    setSelectedModuleId(id);
    setLessonFocus(focus);
  };

  const renderPracticeWidget = (id: TajweedRuleModuleId) => {
    switch (id) {
      case "noon-sakinah":
        return <NoonPractice />;
      case "meem-sakinah":
        return <MeemPractice />;
      case "hamzatul-wasl":
        return <HamzatulWaslPractice />;
      case "heavy-light-ra-lam":
        return <RaLamPractice />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-gray-950 text-slate-900 dark:text-slate-100">
      <Navbar />

      <main className="flex-1 w-full max-w-6xl mx-auto px-3 sm:px-6 py-4 sm:py-6 flex flex-col gap-4">
        {/* Clean Header */}
        <div className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-3.5 sm:p-4 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <span>Tajweed Rules</span>
              <span className="arabic-font text-sm font-bold text-blue-700 dark:text-blue-300">
                أحكام التجويد
              </span>
            </h1>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">
              4 core rules with short cards and custom practice for each topic.
            </p>
          </div>

          {activeModule && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  stopLetterAudio();
                  setSelectedModuleId(null);
                }}
                className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 text-slate-700 dark:text-gray-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Rules</span>
              </button>

              <div className="flex items-center p-1 bg-slate-100 dark:bg-gray-800 rounded-2xl border border-slate-200/80 dark:border-gray-700 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setLessonFocus("all")}
                  className={`px-3 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-all ${
                    lessonFocus === "all"
                      ? "bg-white dark:bg-gray-900 text-slate-900 dark:text-white shadow-xs"
                      : "text-slate-600 dark:text-gray-400"
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Rule + Practice</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLessonFocus("practice")}
                  className={`px-3 py-1 rounded-xl flex items-center gap-1 cursor-pointer transition-all ${
                    lessonFocus === "practice"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-slate-600 dark:text-gray-400"
                  }`}
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>Practice Only</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Teacher Mode Quick-Jump Toolbar */}
        {teacherMode && (
          <div className="rounded-2xl px-3.5 py-2.5 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-amber-800 dark:text-amber-200 flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4" />
              Teacher Quick-Jump:
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {TAJWEED_RULE_MODULES.map((mod) => {
                const isSelected = mod.id === selectedModuleId;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    onClick={() => openModule(mod.id, "all")}
                    className={`px-2.5 py-1 rounded-lg border font-bold cursor-pointer transition-colors ${
                      isSelected
                        ? "bg-amber-600 text-white border-amber-600"
                        : "bg-white dark:bg-gray-900 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-200 hover:bg-amber-100/60"
                    }`}
                  >
                    {mod.title}
                  </button>
                );
              })}
              {activeModule && (
                <button
                  type="button"
                  onClick={() =>
                    setLessonFocus((f) => (f === "practice" ? "all" : "practice"))
                  }
                  className="px-2.5 py-1 rounded-lg bg-emerald-600 text-white font-bold cursor-pointer hover:bg-emerald-700"
                >
                  {lessonFocus === "practice"
                    ? "Show Rules"
                    : "Jump to Practice"}
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================================================================ */}
        {/* DEFAULT OVERVIEW: 4-CARD MODULE GRID                             */}
        {/* ================================================================ */}
        {!activeModule ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TAJWEED_RULE_MODULES.map((mod) => {
              const style = RULE_COLOR_STYLES[mod.color];
              return (
                <div
                  key={mod.id}
                  onClick={() => openModule(mod.id, "all")}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      openModule(mod.id, "all");
                    }
                  }}
                  className="group bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 hover:border-slate-300 dark:hover:border-gray-700 rounded-3xl p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4 cursor-pointer text-left"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between gap-3">
                      <span
                        dir="rtl"
                        className={`arabic-font px-3.5 py-2 rounded-2xl border text-2xl sm:text-3xl font-bold leading-none ${style.badge}`}
                      >
                        {mod.arabicSymbol}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300">
                        {mod.cards.length} Rule Cards
                      </span>
                    </div>

                    <div>
                      <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">
                        {mod.title}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300 font-medium mt-1">
                        {mod.shortDesc}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-gray-800">
                    <span className="text-xs font-bold text-slate-500 dark:text-gray-400">
                      Practice: {mod.practiceTitle}
                    </span>

                    <div className="flex items-center gap-2">
                      {teacherMode && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openModule(mod.id, "practice");
                          }}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs font-bold cursor-pointer hover:bg-emerald-100"
                        >
                          Practice
                        </button>
                      )}
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-800 dark:text-gray-200 group-hover:translate-x-0.5 transition-transform">
                        <span>Open</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ================================================================ */
          /* MODULE LESSON VIEW: EXACT RULE CARDS + CUSTOM PRACTICE           */
          /* ================================================================ */
          <div className="flex flex-col gap-5">
            {/* Module Title & Intro Banner */}
            <div
              className={`rounded-3xl p-4 sm:p-5 border flex flex-wrap items-center justify-between gap-3 ${
                RULE_COLOR_STYLES[activeModule.color].bgSoft
              } ${RULE_COLOR_STYLES[activeModule.color].border}`}
            >
              <div className="flex items-center gap-3.5">
                <span
                  dir="rtl"
                  className={`arabic-font px-4 py-2.5 rounded-2xl border text-3xl sm:text-4xl font-bold leading-none bg-white/90 dark:bg-gray-900/90 ${
                    RULE_COLOR_STYLES[activeModule.color].border
                  } ${RULE_COLOR_STYLES[activeModule.color].textStrong}`}
                >
                  {activeModule.arabicSymbol}
                </span>
                <div>
                  <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                    {activeModule.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-gray-200 font-medium mt-0.5">
                    {activeModule.introText}
                  </p>
                </div>
              </div>
            </div>

            {/* Concise Rule Cards */}
            {lessonFocus === "all" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {activeModule.cards.map((card) => {
                  const style = RULE_COLOR_STYLES[card.color];
                  const playableLetters = splitPlayableArabicLetters(card.letters);

                  return (
                    <div
                      key={card.id}
                      className="bg-white/95 dark:bg-gray-900/95 border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3"
                    >
                      <div className="flex flex-col gap-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white flex items-center gap-2">
                            <span
                              className={`w-2.5 h-2.5 rounded-full shrink-0 ${style.dot}`}
                            />
                            <span>{card.title}</span>
                          </h3>
                        </div>

                        {card.ruleText && (
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-gray-200 font-medium leading-relaxed">
                            {card.ruleText}
                          </p>
                        )}

                        {card.letters && (
                          <div className="flex flex-wrap items-center gap-2 pt-0.5">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Letters:
                            </span>
                            {playableLetters ? (
                              <div
                                dir="rtl"
                                className="flex flex-wrap items-center gap-1.5"
                              >
                                {playableLetters.map((ltr, i) => (
                                  <button
                                    key={`${card.id}-ltr-${i}`}
                                    type="button"
                                    onClick={() => playRuleLetterToken(ltr)}
                                    title={`Hear ${ltr}`}
                                    className={`arabic-font px-2.5 py-0.5 rounded-xl border text-lg font-bold flex items-center gap-1 cursor-pointer transition-all hover:scale-105 active:scale-95 ${style.badge}`}
                                  >
                                    <span>{ltr}</span>
                                    <Volume2 className="w-3 h-3 opacity-70" />
                                  </button>
                                ))}
                              </div>
                            ) : (
                              <span
                                className={`text-xs font-bold px-2.5 py-1 rounded-xl border ${style.badge}`}
                              >
                                {card.letters}
                              </span>
                            )}
                            {card.lettersNote && (
                              <span className="text-xs font-semibold text-slate-500 dark:text-gray-400">
                                ({card.lettersNote})
                              </span>
                            )}
                          </div>
                        )}

                        {card.subPoints && (
                          <div className="flex flex-col gap-2 pt-1">
                            {card.subPoints.map((sp, idx) => {
                              const subLetters = splitPlayableArabicLetters(
                                sp.arabicLetters
                              );
                              return (
                                <div
                                  key={`${card.id}-sp-${idx}`}
                                  className="rounded-2xl p-3 bg-slate-50/90 dark:bg-gray-800/60 border border-slate-200/70 dark:border-gray-700/70 flex flex-col gap-1.5"
                                >
                                  <div className="text-xs font-semibold text-slate-700 dark:text-gray-200">
                                    {sp.label && (
                                      <span className="font-black text-slate-900 dark:text-white mr-1">
                                        {sp.label}:
                                      </span>
                                    )}
                                    <span>{sp.text}</span>
                                  </div>

                                  {subLetters && (
                                    <div
                                      dir="rtl"
                                      className="flex flex-wrap items-center gap-1.5"
                                    >
                                      {subLetters.map((ltr, li) => (
                                        <button
                                          key={`${card.id}-sub-${idx}-${li}`}
                                          type="button"
                                          onClick={() => playRuleLetterToken(ltr)}
                                          className={`arabic-font px-2 py-0.5 rounded-lg border text-base font-bold cursor-pointer hover:scale-105 active:scale-95 transition-all ${style.badge}`}
                                        >
                                          {ltr}
                                        </button>
                                      ))}
                                    </div>
                                  )}

                                  {sp.examples.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                                      <span className="text-[11px] font-bold text-slate-400">
                                        Example:
                                      </span>
                                      {sp.examples.map((ex, ei) => (
                                        <span
                                          key={`${card.id}-ex-${idx}-${ei}`}
                                          dir={/[a-zA-Z]/.test(ex) ? "ltr" : "rtl"}
                                          className="arabic-font px-2.5 py-0.5 rounded-xl bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 text-sm sm:text-base font-bold text-slate-900 dark:text-white"
                                        >
                                          {ex}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {card.example && (
                        <div className="pt-2.5 border-t border-slate-100 dark:border-gray-800 flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Example
                          </span>
                          <span
                            dir={/[a-zA-Z]/.test(card.example) ? "ltr" : "rtl"}
                            className="arabic-font px-3 py-1 rounded-xl bg-slate-50 dark:bg-gray-800 border border-slate-200/80 dark:border-gray-700 text-base sm:text-lg font-bold text-slate-900 dark:text-white"
                          >
                            {card.example}
                          </span>
                        </div>
                      )}

                      {card.note && (
                        <div className="pt-2 border-t border-slate-100 dark:border-gray-800 text-xs font-semibold text-slate-600 dark:text-gray-300">
                          Note: {card.note}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Custom Rule-Specific Practice Widget */}
            {renderPracticeWidget(activeModule.id)}
          </div>
        )}
      </main>
    </div>
  );
}
