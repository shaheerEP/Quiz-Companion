"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Volume2,
  Mic,
  Square,
  Play,
  Check,
  ArrowRight,
  Award,
  RotateCcw,
  Home,
} from "lucide-react";
import { playLetterAudio, stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import {
  SIFAH_SENSORY_MAP,
  ZONE_THEMES,
  type LetterMasteryData,
  type RecallMakhrajOption,
} from "@/data/masteryData";
import {
  GentleFeedbackBanner,
  SifahIcon,
  SubStepHeader,
  playSoftFeedback,
} from "@/components/learn/learnHelpers";

interface Stage4NameProps {
  data: LetterMasteryData;
  teacherMode: boolean;
  alreadyMastered: boolean;
  onComplete: (attempts: number, voiceRecorded: boolean) => void;
  onPracticeAgain: () => void;
}

function rotateArray<T>(items: T[], offset: number): T[] {
  if (items.length <= 1) return items;
  const shift = ((offset % items.length) + items.length) % items.length;
  return [...items.slice(shift), ...items.slice(0, shift)];
}

export default function Stage4Name({
  data,
  teacherMode,
  alreadyMastered,
  onComplete,
  onPracticeAgain,
}: Stage4NameProps) {
  const [subStep, setSubStep] = useState<"A" | "B" | "complete">("A");
  const [makhrajSolved, setMakhrajSolved] = useState(false);
  const [shakeMakhrajId, setShakeMakhrajId] = useState<string | null>(null);
  const [selectedSifat, setSelectedSifat] = useState<string[]>([]);
  const [sifatSolved, setSifatSolved] = useState(false);
  const [shakeSifatCard, setShakeSifatCard] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [isPlayingRefAudio, setIsPlayingRefAudio] = useState(false);
  const [isPlayingMine, setIsPlayingMine] = useState(false);

  const [feedback, setFeedback] = useState<{ kind: "hint" | "success"; message: string } | null>(
    null
  );
  const [attempts, setAttempts] = useState(1);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const autoStopRef = useRef<number | null>(null);
  const userAudioRef = useRef<HTMLAudioElement | null>(null);
  const recordedUrlRef = useRef<string | null>(null);

  const zoneTheme = ZONE_THEMES[data.zone];

  const stopRecordingResources = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoStopRef.current !== null) {
      window.clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      try {
        mediaRecorderRef.current.stop();
      } catch {}
    }
    mediaRecorderRef.current = null;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsRecording(false);
  };

  useEffect(() => {
    const audioEl = userAudioRef;
    const urlRef = recordedUrlRef;
    return () => {
      stopLetterAudio();
      stopRecordingResources();
      if (audioEl.current) {
        audioEl.current.pause();
        audioEl.current = null;
      }
      if (urlRef.current) {
        URL.revokeObjectURL(urlRef.current);
        urlRef.current = null;
      }
    };
  }, []);

  const orderedMakhrajChoices = useMemo(() => {
    const seed = data.id.charCodeAt(0) + 1;
    return rotateArray(data.stage4.quickRecall.makhrajOptions, seed);
  }, [data.id, data.stage4.quickRecall.makhrajOptions]);

  const orderedSifahChoices = useMemo(() => {
    const seed = data.id.charCodeAt(0) + 3;
    return rotateArray(data.stage4.quickRecall.sifahChoiceIds, seed);
  }, [data.id, data.stage4.quickRecall.sifahChoiceIds]);

  const targetSifahIds = data.stage4.quickRecall.targetSifahIds;

  const handlePickMakhraj = (opt: RecallMakhrajOption) => {
    if (makhrajSolved) return;
    if (opt.isCorrect) {
      playSoftFeedback("success");
      setMakhrajSolved(true);
      setFeedback({
        kind: "success",
        message: opt.hint,
      });
    } else {
      setAttempts((prev) => prev + 1);
      playSoftFeedback("hint");
      setShakeMakhrajId(opt.id);
      setFeedback({
        kind: "hint",
        message: opt.hint,
      });
      window.setTimeout(() => setShakeMakhrajId(null), 450);
    }
  };

  const toggleSifahChip = (id: string) => {
    if (sifatSolved) return;
    setSelectedSifat((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCheckSifat = () => {
    if (sifatSolved) return;
    const isExact =
      selectedSifat.length === targetSifahIds.length &&
      targetSifahIds.every((id) => selectedSifat.includes(id));

    if (isExact) {
      playSoftFeedback("success");
      setSifatSolved(true);
      setFeedback({
        kind: "success",
        message: `${data.makhrajDesc}`,
      });
    } else {
      setAttempts((prev) => prev + 1);
      playSoftFeedback("hint");
      setShakeSifatCard(true);
      const rightCount = selectedSifat.filter((id) => targetSifahIds.includes(id)).length;
      const extraCount = selectedSifat.filter((id) => !targetSifahIds.includes(id)).length;
      setFeedback({
        kind: "hint",
        message:
          extraCount > 0
            ? `${rightCount}/${targetSifahIds.length} matched — remove the extra trait.`
            : `${rightCount}/${targetSifahIds.length} matched — pick ${targetSifahIds.length} traits.`,
      });
      window.setTimeout(() => setShakeSifatCard(false), 450);
    }
  };

  const startRecording = async () => {
    setMicError(null);
    stopLetterAudio();
    if (userAudioRef.current) {
      userAudioRef.current.pause();
      setIsPlayingMine(false);
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setMicError(
        "Voice recording unavailable here — use reference audio to practice aloud."
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        if (recordedUrlRef.current) {
          URL.revokeObjectURL(recordedUrlRef.current);
          recordedUrlRef.current = null;
        }
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        if (blob.size > 0) {
          const nextUrl = URL.createObjectURL(blob);
          recordedUrlRef.current = nextUrl;
          setRecordedUrl(nextUrl);
        }
        if (streamRef.current) {
          streamRef.current.getTracks().forEach((t) => t.stop());
          streamRef.current = null;
        }
        if (timerRef.current !== null) {
          window.clearInterval(timerRef.current);
          timerRef.current = null;
        }
        if (autoStopRef.current !== null) {
          window.clearTimeout(autoStopRef.current);
          autoStopRef.current = null;
        }
        setIsRecording(false);
      };

      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);

      timerRef.current = window.setInterval(() => {
        setRecordSeconds((prev) => prev + 1);
      }, 1000);

      autoStopRef.current = window.setTimeout(() => {
        stopRecordingResources();
      }, 6000);
    } catch {
      stopRecordingResources();
      setMicError(
        "Microphone permission denied — use reference audio to practice aloud."
      );
    }
  };

  const playReferenceAudio = () => {
    if (userAudioRef.current) {
      userAudioRef.current.pause();
      setIsPlayingMine(false);
    }
    setIsPlayingRefAudio(true);
    playLetterAudio(data.letter, () => setIsPlayingRefAudio(false));
  };

  const playUserRecording = () => {
    if (!recordedUrl) return;
    stopLetterAudio();
    setIsPlayingRefAudio(false);

    if (!userAudioRef.current || userAudioRef.current.src !== recordedUrl) {
      if (userAudioRef.current) {
        userAudioRef.current.pause();
      }
      userAudioRef.current = new Audio(recordedUrl);
    }

    const el = userAudioRef.current;
    el.onended = () => setIsPlayingMine(false);
    el.onerror = () => setIsPlayingMine(false);
    el.currentTime = 0;
    setIsPlayingMine(true);
    el.play().catch(() => setIsPlayingMine(false));
  };

  const finishLesson = () => {
    stopLetterAudio();
    stopRecordingResources();
    playSoftFeedback("success");
    onComplete(attempts, Boolean(recordedUrl));
    setSubStep("complete");
  };

  const switchSubStep = (next: "A" | "B" | "complete") => {
    stopLetterAudio();
    stopRecordingResources();
    setSubStep(next);
    setFeedback(null);
  };

  return (
    <section className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border border-slate-200/80 dark:border-gray-800 rounded-3xl p-4 sm:p-6 shadow-sm flex flex-col gap-5">
      {subStep !== "complete" && (
        <div className="flex flex-wrap items-start justify-between gap-3">
          <SubStepHeader
            badge={
              subStep === "A"
                ? "4A • Quick Recall"
                : "4B • Voice Check"
            }
            title={
              subStep === "A"
                ? `Recall ${data.letter} (${data.nameEn})`
                : `Voice Check: ${data.letter}`
            }
            instruction={
              subStep === "A"
                ? "Select Makhraj & Sifat without colour clues."
                : "Record and compare with reference audio."
            }
          />

          <div className="flex flex-wrap items-center gap-2">
            {alreadyMastered && (
              <span className="px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1">
                <Check className="w-3 h-3 stroke-[3]" />
                <span>Mastered</span>
              </span>
            )}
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
                  4A. Recall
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
                  4B. Voice
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Activity 4A: Quick Recall */}
      {subStep === "A" && (
        <div className="flex flex-col gap-5">
          {/* Neutral Letter Card (no zone colour leak until solved) */}
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={playReferenceAudio}
              className={`group px-8 py-4 rounded-3xl border-2 transition-all flex items-center gap-4 shadow-xs active:scale-95 cursor-pointer ${
                makhrajSolved
                  ? `${zoneTheme.bgSoft} ${zoneTheme.border}`
                  : "bg-slate-50 dark:bg-gray-800/70 border-slate-200 dark:border-gray-700 hover:border-slate-300"
              }`}
            >
              <span
                className={`arabic-font text-5xl sm:text-6xl font-bold leading-none ${
                  makhrajSolved ? zoneTheme.textStrong : "text-slate-900 dark:text-white"
                }`}
              >
                {data.letter}
              </span>
              <div className="flex flex-col items-start gap-0.5">
                <span className="text-base font-black text-slate-900 dark:text-white">
                  {data.nameEn}
                </span>
                <span className="text-xs font-bold text-slate-500 dark:text-gray-400 flex items-center gap-1">
                  <Volume2
                    className={`w-3.5 h-3.5 ${
                      isPlayingRefAudio ? "text-emerald-600 animate-pulse" : ""
                    }`}
                  />
                  Tap to hear
                </span>
              </div>
            </button>
          </div>

          {/* Question 1: Makhraj */}
          <div className="flex flex-col gap-2.5">
            <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
              1. {data.stage4.quickRecall.makhrajQuestion}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {orderedMakhrajChoices.map((opt) => {
                const isShaking = shakeMakhrajId === opt.id;
                const isRevealedCorrect = makhrajSolved && opt.isCorrect;

                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={makhrajSolved}
                    onClick={() => handlePickMakhraj(opt)}
                    className={`p-3.5 rounded-2xl border-2 text-start transition-all flex items-center justify-between gap-2.5 cursor-pointer ${
                      isShaking ? "animate-gentle-shake" : ""
                    } ${
                      isRevealedCorrect
                        ? `${zoneTheme.bgSoft} ${zoneTheme.border} ${zoneTheme.textStrong} ring-2 ${zoneTheme.ring}`
                        : makhrajSolved
                        ? "bg-slate-50/60 dark:bg-gray-900/40 border-slate-200/60 dark:border-gray-800 opacity-50 cursor-default"
                        : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 hover:border-slate-300 dark:hover:border-gray-600 active:scale-[0.99]"
                    }`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs sm:text-sm font-bold leading-snug">
                        {opt.label}
                      </span>
                      <span className="text-[11px] opacity-75 font-medium">{opt.sublabel}</span>
                    </div>
                    {isRevealedCorrect && (
                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${zoneTheme.bgSolid}`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 2: Multi-Select Sifat (shown once Q1 solved or in Teacher Mode) */}
          {(makhrajSolved || teacherMode) && (
            <div
              className={`animate-soft-pop flex flex-col gap-3 pt-3 border-t border-slate-200/70 dark:border-gray-800 ${
                shakeSifatCard ? "animate-gentle-shake" : ""
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-black text-slate-900 dark:text-white">
                  2. {data.stage4.quickRecall.sifatQuestion}
                </h3>
                <span className="text-xs font-bold text-slate-500 dark:text-gray-400">
                  Pick {targetSifahIds.length}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {orderedSifahChoices.map((sifahId) => {
                  const def = SIFAH_SENSORY_MAP[sifahId];
                  if (!def) return null;
                  const isPicked = selectedSifat.includes(sifahId);
                  const showConfirmed = sifatSolved && targetSifahIds.includes(sifahId);

                  return (
                    <button
                      key={sifahId}
                      type="button"
                      disabled={sifatSolved}
                      onClick={() => toggleSifahChip(sifahId)}
                      className={`px-3.5 py-2.5 rounded-2xl border-2 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all active:scale-95 cursor-pointer ${
                        showConfirmed
                          ? "bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200 ring-2 ring-emerald-400/30"
                          : isPicked
                          ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-sm"
                          : "bg-white dark:bg-gray-900 text-slate-700 dark:text-gray-200 border-slate-200 dark:border-gray-700 hover:border-slate-300"
                      }`}
                    >
                      <SifahIcon iconKey={def.iconKey} className="w-4 h-4 shrink-0" />
                      <span>{def.label}</span>
                      <span className="arabic-font text-base leading-none opacity-90">{def.ar}</span>
                      {showConfirmed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </button>
                  );
                })}
              </div>

              {!sifatSolved && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleCheckSifat}
                    disabled={selectedSifat.length === 0}
                    className="px-5 py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90 disabled:opacity-40 font-bold text-sm transition-all active:scale-95 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Check Answers
                  </button>
                </div>
              )}
            </div>
          )}

          {feedback && <GentleFeedbackBanner kind={feedback.kind} message={feedback.message} />}

          {makhrajSolved && sifatSolved && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => switchSubStep("B")}
                className="animate-soft-pop w-full sm:w-auto px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <span>Next: Voice Check</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Activity 4B: Voice Self-Check */}
      {subStep === "B" && (
        <div className="flex flex-col gap-5">
          <div className="rounded-3xl bg-slate-50/90 dark:bg-gray-800/50 border border-slate-200/80 dark:border-gray-700 p-5 flex flex-col items-center text-center gap-3">
            <span className="arabic-font text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-wide" dir="rtl">
              {data.stage4.voiceSelfCheck.practicePrompt}
            </span>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300 font-medium max-w-lg">
              {data.stage4.voiceSelfCheck.tip}
            </p>

            {/* Record / Stop Button */}
            <div className="pt-2">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startRecording}
                  className="px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-sm shadow-md flex items-center gap-2.5 transition-all active:scale-95 cursor-pointer"
                >
                  <Mic className="w-5 h-5" />
                  <span>{recordedUrl ? "Record Again" : "Record Yourself"}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopRecordingResources}
                  className="px-6 py-3.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-sm shadow-md flex items-center gap-2.5 ring-4 ring-rose-400/40 animate-pulse cursor-pointer"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>Stop Recording ({recordSeconds}s)</span>
                </button>
              )}
            </div>

            {micError && (
              <p className="text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl px-3.5 py-2 max-w-md">
                {micError}
              </p>
            )}
          </div>

          {/* Side-by-Side Audio Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={playReferenceAudio}
              className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] ${
                isPlayingRefAudio
                  ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 text-emerald-800 dark:text-emerald-200"
                  : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 hover:border-emerald-400"
              }`}
            >
              <div className="flex items-center gap-3 text-start">
                <div className="w-11 h-11 rounded-2xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <Volume2 className={`w-5 h-5 ${isPlayingRefAudio ? "animate-pulse" : ""}`} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-black text-slate-900 dark:text-white">
                    Reference
                  </span>
                  <span className="text-xs text-slate-500 dark:text-gray-400">
                    {data.tag}
                  </span>
                </div>
              </div>
              <Play className="w-4 h-4 text-emerald-600 shrink-0" />
            </button>

            <button
              type="button"
              disabled={!recordedUrl}
              onClick={playUserRecording}
              className={`p-4 rounded-2xl border-2 transition-all flex items-center justify-between gap-3 ${
                !recordedUrl
                  ? "bg-slate-50/70 dark:bg-gray-900/40 border-slate-200/70 dark:border-gray-800 opacity-60 cursor-not-allowed"
                  : isPlayingMine
                  ? `${zoneTheme.bgSoft} ${zoneTheme.border} ${zoneTheme.textStrong} cursor-pointer`
                  : "bg-white dark:bg-gray-900 border-slate-200 dark:border-gray-700 hover:border-slate-300 cursor-pointer active:scale-[0.99]"
              }`}
            >
              <div className="flex items-center gap-3 text-start">
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                    recordedUrl
                      ? `${zoneTheme.bgSoft} ${zoneTheme.textStrong}`
                      : "bg-slate-200/70 dark:bg-gray-800 text-slate-400"
                  }`}
                >
                  <Mic className={`w-5 h-5 ${isPlayingMine ? "animate-pulse" : ""}`} />
                </div>
                <div className="flex flex-col">
                  <span className="text-sm font-black text-slate-900 dark:text-white">
                    Your Voice
                  </span>
                  <span className="text-xs text-slate-500 dark:text-gray-400">
                    {recordedUrl ? "Tap to play" : "Record above"}
                  </span>
                </div>
              </div>
              {recordedUrl && <Play className="w-4 h-4 text-slate-600 dark:text-gray-300 shrink-0" />}
            </button>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={finishLesson}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>Complete Lesson</span>
            </button>
          </div>
        </div>
      )}

      {/* Completion Card */}
      {subStep === "complete" && (
        <div className="animate-soft-pop flex flex-col gap-5 py-2">
          <div className="flex flex-col items-center text-center gap-3">
            <div className="w-14 h-14 rounded-3xl bg-emerald-600 text-white flex items-center justify-center shadow-md">
              <Award className="w-8 h-8" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                Complete
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                {data.preset.en.title}
              </h2>
            </div>
          </div>

          {/* Clean Summary Card (Exact Makhraj & Sifat from Home Page) */}
          <div className={`rounded-3xl border-2 p-5 flex flex-col gap-4 ${zoneTheme.bgSoft} ${zoneTheme.border}`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <span
                  className={`arabic-font text-5xl font-bold w-16 h-16 rounded-2xl flex items-center justify-center shadow-xs ${zoneTheme.bgSolid}`}
                >
                  {data.letter}
                </span>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider opacity-80">
                    {zoneTheme.nameEn}
                  </span>
                  <span className="text-base font-black text-slate-900 dark:text-white">
                    {data.makhrajDesc}
                  </span>
                  <span className="arabic-font text-sm font-bold text-slate-600 dark:text-gray-300">
                    {data.makhrajArabicTerm}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={playReferenceAudio}
                className="px-3.5 py-2 rounded-xl bg-white/90 dark:bg-gray-900/90 border border-black/10 dark:border-white/10 text-xs font-bold text-slate-800 dark:text-white flex items-center gap-1.5 shadow-xs hover:scale-105 transition-transform cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-emerald-600" />
                <span>Play Audio</span>
              </button>
            </div>

            <div className="pt-3 border-t border-black/10 dark:border-white/10 flex flex-col gap-2.5">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-gray-300">
                Sifaat ({data.allSifahIds.length})
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {data.allSifahIds.map((id) => {
                  const def = SIFAH_SENSORY_MAP[id];
                  if (!def) return null;
                  return (
                    <div
                      key={id}
                      className={`rounded-xl border px-3 py-2 flex flex-col gap-0.5 ${def.colorClass}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-black">
                          <SifahIcon iconKey={def.iconKey} className="w-3.5 h-3.5" />
                          <span>{def.label}</span>
                          <span className="arabic-font text-sm">{def.ar}</span>
                        </span>
                        <span className="text-[11px] font-bold opacity-85">
                          {def.literalEn}
                        </span>
                      </div>
                      <span className="text-[11px] opacity-90 leading-snug">
                        {def.technicalEn}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 w-full sm:w-auto">
              <Link
                href="/"
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all"
              >
                <Home className="w-4 h-4" />
                <span>All Letters</span>
              </Link>
              <button
                type="button"
                onClick={onPracticeAgain}
                className="flex-1 sm:flex-initial px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Practice Again</span>
              </button>
            </div>

            <Link
              href={`/learn/${data.nextLetterId}`}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-sm flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <span>Next Letter</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
