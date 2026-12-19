"use client";

import React from "react";
import {
  Wind,
  Volume2,
  OctagonAlert,
  Scale,
  Waves,
  Dumbbell,
  Feather,
  Layers,
  Maximize2,
  CircleDot,
  AudioLines,
  Sparkles,
  MoveHorizontal,
  CornerUpRight,
  Repeat,
  Cloud,
  Lightbulb,
  CheckCircle2,
} from "lucide-react";
import { playLetterAudio, stopLetterAudio } from "@/components/tajweed/CleanLetterAudio";
import type { SifahIconKey } from "@/data/masteryData";

// ============================================================================
// SOFT AUDIO FEEDBACK & ARABIC WORD PLAYBACK HELPERS
// ============================================================================

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctor();
  }
  if (sharedAudioCtx.state === "suspended") {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a gentle, encouraging Web Audio tone (never harsh).
 */
export function playSoftFeedback(kind: "success" | "hint"): void {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const scheduleTone = (freq: number, startOffset: number, dur: number, peakGain: number) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + dur + 0.02);
    };

    if (kind === "success") {
      scheduleTone(523.25, 0, 0.14, 0.05); // C5
      scheduleTone(659.25, 0.09, 0.22, 0.055); // E5
    } else {
      scheduleTone(349.23, 0, 0.12, 0.035); // F4 soft nudge
      scheduleTone(311.13, 0.08, 0.16, 0.03); // Eb4 gentle release
    }
  } catch {
    // Fail silently if audio context is unavailable
  }
}

/**
 * Speaks a vowelled Arabic word if an Arabic SpeechSynthesis voice is available,
 * falling back seamlessly to the authentic Huroof MP3 clip for the target letter.
 */
export function speakArabicWord(wordArabic: string, fallbackLetter: string): void {
  if (typeof window === "undefined") return;
  stopLetterAudio();

  try {
    if ("speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined") {
      const voices = window.speechSynthesis.getVoices();
      const arabicVoice = voices.find((v) => v.lang.toLowerCase().startsWith("ar"));
      if (arabicVoice) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(wordArabic);
        utterance.voice = arabicVoice;
        utterance.lang = arabicVoice.lang || "ar-SA";
        utterance.rate = 0.76;
        utterance.onerror = () => {
          playLetterAudio(fallbackLetter);
        };
        window.speechSynthesis.speak(utterance);
        return;
      }
    }
  } catch {
    // Fall back to authentic letter MP3 below
  }

  playLetterAudio(fallbackLetter);
}

// ============================================================================
// SENSORY ICON MAPPING FOR SIFAAT
// ============================================================================

const ICON_COMPONENTS: Record<SifahIconKey, React.ComponentType<{ className?: string }>> = {
  wind: Wind,
  voice: Volume2,
  stop: OctagonAlert,
  balance: Scale,
  waves: Waves,
  weight: Dumbbell,
  feather: Feather,
  enclosed: Layers,
  open: Maximize2,
  bounce: CircleDot,
  whistle: AudioLines,
  spread: Sparkles,
  stretch: MoveHorizontal,
  drift: CornerUpRight,
  trill: Repeat,
  soft: Cloud,
};

export function SifahIcon({
  iconKey,
  className = "w-4 h-4",
}: {
  iconKey: SifahIconKey;
  className?: string;
}) {
  const Icon = ICON_COMPONENTS[iconKey] || Sparkles;
  return <Icon className={className} />;
}

// ============================================================================
// SHARED UI BUILDING BLOCKS
// ============================================================================

export function GentleFeedbackBanner({
  kind,
  message,
}: {
  kind: "hint" | "success";
  message: string;
}) {
  if (!message) return null;

  const isSuccess = kind === "success";
  return (
    <div
      role="status"
      aria-live="polite"
      className={`animate-soft-pop rounded-2xl px-4 py-3 border flex items-center gap-2.5 text-xs sm:text-sm font-semibold ${
        isSuccess
          ? "bg-emerald-50/90 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/70 text-emerald-800 dark:text-emerald-200"
          : "bg-amber-50/90 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800/70 text-amber-800 dark:text-amber-200"
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Lightbulb className="w-4 h-4 shrink-0 text-amber-600 dark:text-amber-400" />
      )}
      <span>{message}</span>
    </div>
  );
}

export function SubStepHeader({
  badge,
  title,
  instruction,
}: {
  badge: string;
  title: string;
  instruction: string;
}) {
  return (
    <div className="flex flex-col gap-1.5 text-center sm:text-start">
      <span className="inline-flex self-center sm:self-start items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-300 border border-slate-200/80 dark:border-gray-700">
        {badge}
      </span>
      <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
        {title}
      </h2>
      <p className="text-xs sm:text-sm text-slate-600 dark:text-gray-300 font-medium leading-relaxed">
        {instruction}
      </p>
    </div>
  );
}
