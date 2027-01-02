"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import {
  ArrowUpDown,
  Check,
  Clock,
  CopyPlus,
  Disc3,
  Lock,
  Palette,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  SPINNER_PALETTE,
  SpinnerEntry,
  SpinnerSlice,
  assignDistinctColors,
  buildWheelSlices,
  createDefaultSpinnerEntries,
  normalizeSpinnerSettings,
  pickDistinctColor,
  sanitizeSpinnerColor,
} from "@/lib/spinner";

interface SpinnerWheelModalProps {
  isOpen: boolean;
  onClose: () => void;
  storageKey: string;
  settings?: import("@/lib/dashboard-types").Settings | null;
  mode: "teacher" | "student";
  studentNames?: string[];
}

interface StoredSpinnerState {
  entries: SpinnerEntry[];
  durationOverride?: number;
  repeatCountOverride?: number;
  isMuted?: boolean;
}

interface LoadedSpinnerState {
  entries: SpinnerEntry[];
  durationOverride: number | null;
  repeatCountOverride: number | null;
  isMuted: boolean;
}

const TAU = Math.PI * 2;

function loadStoredSpinnerState(storageKey: string): LoadedSpinnerState {
  const fallback: LoadedSpinnerState = {
    entries: createDefaultSpinnerEntries(),
    durationOverride: null,
    repeatCountOverride: null,
    isMuted: false,
  };
  if (typeof window === "undefined" || !storageKey) return fallback;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return fallback;
    const parsed: StoredSpinnerState = JSON.parse(raw);
    const entries =
      Array.isArray(parsed.entries) && parsed.entries.length > 0
        ? parsed.entries.map((entry, idx) => ({
            id: typeof entry.id === "string" && entry.id ? entry.id : `entry-${Date.now()}-${idx}`,
            label: typeof entry.label === "string" ? entry.label : "",
            color: sanitizeSpinnerColor(entry.color, idx).hex,
          }))
        : createDefaultSpinnerEntries();
    return {
      entries,
      durationOverride:
        typeof parsed.durationOverride === "number" && Number.isFinite(parsed.durationOverride)
          ? parsed.durationOverride
          : null,
      repeatCountOverride:
        typeof parsed.repeatCountOverride === "number" && Number.isFinite(parsed.repeatCountOverride)
          ? parsed.repeatCountOverride
          : null,
      isMuted: typeof parsed.isMuted === "boolean" ? parsed.isMuted : false,
    };
  } catch {
    return fallback;
  }
}

export default function SpinnerWheelModal(props: SpinnerWheelModalProps) {
  if (!props.isOpen) return null;
  return <SpinnerWheelModalContent key={props.storageKey} {...props} />;
}

function SpinnerWheelModalContent({
  onClose,
  storageKey,
  settings,
  mode,
  studentNames = [],
}: SpinnerWheelModalProps) {
  const limits = useMemo(() => normalizeSpinnerSettings(settings), [settings]);

  const [initialState] = useState<LoadedSpinnerState>(() => loadStoredSpinnerState(storageKey));
  const [entries, setEntries] = useState<SpinnerEntry[]>(initialState.entries);
  const [durationOverride, setDurationOverride] = useState<number | null>(initialState.durationOverride);
  const [repeatCountOverride, setRepeatCountOverride] = useState<number | null>(initialState.repeatCountOverride);
  const [isMuted, setIsMuted] = useState<boolean>(initialState.isMuted);

  const [newOptionText, setNewOptionText] = useState("");
  const [openColorPickerId, setOpenColorPickerId] = useState<string | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState<SpinnerSlice | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wheelContainerRef = useRef<HTMLDivElement | null>(null);
  const rotationRef = useRef<number>(-Math.PI / 6);
  const pointerFlickRef = useRef<number>(0);
  const animFrameRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastTickTimeRef = useRef<number>(0);
  const lastPegIndexRef = useRef<number | null>(null);
  const isMutedRef = useRef<boolean>(initialState.isMuted);

  useEffect(() => {
    isMutedRef.current = isMuted;
  }, [isMuted]);

  // Persist to browser localStorage
  useEffect(() => {
    if (typeof window === "undefined" || !storageKey) return;
    try {
      const payload: StoredSpinnerState = {
        entries,
        ...(durationOverride !== null ? { durationOverride } : {}),
        ...(repeatCountOverride !== null ? { repeatCountOverride } : {}),
        isMuted,
      };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [entries, durationOverride, repeatCountOverride, isMuted, storageKey]);

  // Enforce teacher limits dynamically whenever settings change
  const effectiveDuration = useMemo(() => {
    if (!limits.allowDurationEdit) return limits.defaultDuration;
    const rawDuration = durationOverride ?? limits.defaultDuration;
    return Math.max(1, Math.min(limits.maxDuration, Math.round(rawDuration)));
  }, [durationOverride, limits.allowDurationEdit, limits.defaultDuration, limits.maxDuration]);

  const effectiveRepeatCount = useMemo(() => {
    if (!limits.allowRepeatEdit) return limits.defaultRepeatCount;
    const rawRepeat = repeatCountOverride ?? limits.defaultRepeatCount;
    return Math.max(1, Math.min(limits.maxRepeatCount, Math.round(rawRepeat)));
  }, [repeatCountOverride, limits.allowRepeatEdit, limits.defaultRepeatCount, limits.maxRepeatCount]);

  // Enforce maximum entries limit
  const activeEntries = useMemo(
    () => entries.slice(0, limits.maxEntries),
    [entries, limits.maxEntries]
  );
  const trimmedByLimitCount = Math.max(0, entries.length - limits.maxEntries);

  const slices = useMemo(
    () => buildWheelSlices(activeEntries, effectiveRepeatCount),
    [activeEntries, effectiveRepeatCount]
  );

  const slicesRef = useRef<SpinnerSlice[]>(slices);
  useEffect(() => {
    slicesRef.current = slices;
  }, [slices]);

  // Close color popover on outside click
  useEffect(() => {
    if (!openColorPickerId) return;
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest("[data-color-picker]")) {
        setOpenColorPickerId(null);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [openColorPickerId]);

  // Cleanup animation and AudioContext on unmount
  useEffect(() => {
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, []);

  const ensureAudioContext = useCallback(() => {
    if (typeof window === "undefined") return null;
    if (!audioCtxRef.current) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        audioCtxRef.current = new AudioCtx();
      }
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "suspended") {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const playTickSound = useCallback(() => {
    if (isMutedRef.current) return;
    const nowMs = performance.now();
    if (nowMs - lastTickTimeRef.current < 22) return;
    lastTickTimeRef.current = nowMs;

    try {
      const ctx = audioCtxRef.current;
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.025);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.03);
    } catch {
      // Ignore audio failures
    }
  }, []);

  const playWinSound = useCallback(() => {
    if (isMutedRef.current) return;
    try {
      const ctx = ensureAudioContext();
      if (!ctx) return;
      const notes = [523.25, 659.25, 783.99, 1046.5];
      const now = ctx.currentTime;
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const start = now + idx * 0.09;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.18, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
        osc.connect(gain).connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.48);
      });
    } catch {
      // Ignore audio failures
    }
  }, [ensureAudioContext]);

  // Draw the wheel on canvas
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = typeof window !== "undefined" ? Math.min(window.devicePixelRatio || 1, 2.5) : 1;
    const cssSize = canvas.clientWidth || 420;
    const pixelSize = Math.round(cssSize * dpr);
    if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
      canvas.width = pixelSize;
      canvas.height = pixelSize;
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssSize, cssSize);

    const cx = cssSize / 2;
    const cy = cssSize / 2;
    const outerRadius = cssSize / 2 - 18;
    const currentSlices = slicesRef.current;

    // Subtle outer shadow ring
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius + 4, 0, TAU);
    ctx.fillStyle = "rgba(15, 23, 42, 0.14)";
    ctx.fill();
    ctx.restore();

    if (currentSlices.length === 0) {
      ctx.beginPath();
      ctx.arc(cx, cy, outerRadius, 0, TAU);
      ctx.fillStyle = "#e2e8f0";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#cbd5e1";
      ctx.stroke();

      ctx.fillStyle = "#64748b";
      ctx.font = "700 16px system-ui, -apple-system, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Add options to spin", cx, cy);
      ctx.restore();
      return;
    }

    const sliceCount = currentSlices.length;
    const sliceAngle = TAU / sliceCount;
    const rot = rotationRef.current;

    // Draw slices
    for (let i = 0; i < sliceCount; i++) {
      const slice = currentSlices[i];
      const startAngle = rot + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, outerRadius, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = slice.color;
      ctx.fill();

      // Divider line
      if (sliceCount > 1) {
        ctx.lineWidth = sliceCount > 24 ? 1.2 : 2.2;
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.stroke();
      }

      // Label text along radial midpoint
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + sliceAngle / 2);

      const innerPadding = outerRadius * 0.24;
      const outerPadding = outerRadius * 0.88;
      const maxTextWidth = Math.max(40, outerPadding - innerPadding);

      const baseFontSize =
        sliceCount <= 4
          ? 20
          : sliceCount <= 8
          ? 17
          : sliceCount <= 14
          ? 14
          : sliceCount <= 22
          ? 11.5
          : 9.5;
      const scaledFont = Math.max(9, Math.min(baseFontSize, (outerRadius / 180) * baseFontSize));

      ctx.font = `800 ${scaledFont}px system-ui, -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.fillStyle = slice.textColor;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";

      if (slice.textColor === "#FFFFFF") {
        ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
        ctx.shadowBlur = 3;
      }

      let label = slice.label;
      if (ctx.measureText(label).width > maxTextWidth) {
        while (label.length > 1 && ctx.measureText(`${label}…`).width > maxTextWidth) {
          label = label.slice(0, -1);
        }
        label = `${label}…`;
      }

      ctx.fillText(label, outerPadding, 0);
      ctx.restore();
    }

    // Outer metallic rim
    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius, 0, TAU);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, outerRadius + 3, 0, TAU);
    ctx.lineWidth = 2;
    ctx.strokeStyle = "rgba(15, 23, 42, 0.18)";
    ctx.stroke();

    // Rim pegs at each divider
    if (sliceCount > 1) {
      for (let i = 0; i < sliceCount; i++) {
        const pegAngle = rot + i * sliceAngle;
        const px = cx + Math.cos(pegAngle) * outerRadius;
        const py = cy + Math.sin(pegAngle) * outerRadius;
        ctx.beginPath();
        ctx.arc(px, py, sliceCount > 24 ? 2.5 : 3.8, 0, TAU);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "#334155";
        ctx.stroke();
      }
    }

    // Pointer / flapper on the right edge (3 o'clock, angle = 0)
    const tipX = cx + outerRadius - 8;
    const tipY = cy;
    ctx.save();
    ctx.translate(cx + outerRadius + 14, tipY);
    ctx.rotate(pointerFlickRef.current);

    ctx.beginPath();
    ctx.moveTo(-26, 0); // Pointer tip pointing left into the wheel
    ctx.lineTo(4, -13);
    ctx.lineTo(4, 13);
    ctx.closePath();

    ctx.shadowColor = "rgba(15, 23, 42, 0.35)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;
    ctx.fillStyle = "#f43f5e";
    ctx.fill();

    ctx.shadowColor = "transparent";
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#ffffff";
    ctx.stroke();

    // Pointer pivot pin
    ctx.beginPath();
    ctx.arc(1, 0, 4, 0, TAU);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    // Keep unused tipX reference clean
    void tipX;

    ctx.restore();
  }, []);

  // Re-draw when slices change or container resizes
  useEffect(() => {
    drawWheel();
    const el = wheelContainerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      drawWheel();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [slices, drawWheel]);

  const handleSpin = useCallback(() => {
    if (isSpinning || slices.length === 0) return;

    ensureAudioContext();
    setWinner(null);
    setOpenColorPickerId(null);
    setIsSpinning(true);

    const sliceCount = slices.length;
    const sliceAngle = TAU / sliceCount;
    const startRotation = rotationRef.current;
    const durationMs = effectiveDuration * 1000;

    // High-speed launch with proportional revolutions for natural fast start
    const minTurns = Math.max(5, Math.round(effectiveDuration * 2.2));
    const maxTurns = Math.max(minTurns + 3, Math.round(effectiveDuration * 3.0));
    const turns = minTurns + Math.random() * (maxTurns - minTurns);

    let targetRotation = startRotation + turns * TAU + Math.random() * TAU;

    // Nudge away from slice dividers so the pointer always lands clearly inside a slice
    if (sliceCount > 1) {
      const localAngle = ((-targetRotation % TAU) + TAU) % TAU;
      const posInSlice = (localAngle % sliceAngle) / sliceAngle;
      if (posInSlice < 0.06) {
        targetRotation -= 0.1 * sliceAngle;
      } else if (posInSlice > 0.94) {
        targetRotation += 0.1 * sliceAngle;
      }
    }

    const startTime = performance.now();
    lastPegIndexRef.current = Math.floor(startRotation / sliceAngle);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      // Quintic ease-out: very fast initial burst, dramatic gradual coast to stop
      const eased = 1 - Math.pow(1 - t, 5);
      const currentRot = startRotation + (targetRotation - startRotation) * eased;
      rotationRef.current = currentRot;

      // Detect peg crossing at 3 o'clock pointer
      if (sliceCount > 1) {
        const pegIndex = Math.floor(currentRot / sliceAngle);
        if (lastPegIndexRef.current !== null && pegIndex !== lastPegIndexRef.current) {
          lastPegIndexRef.current = pegIndex;
          pointerFlickRef.current = -0.34;
          playTickSound();
        }
      }

      // Decay pointer flick back to neutral
      pointerFlickRef.current *= 0.82;
      if (Math.abs(pointerFlickRef.current) < 0.01) {
        pointerFlickRef.current = 0;
      }

      drawWheel();

      if (t < 1) {
        animFrameRef.current = requestAnimationFrame(step);
      } else {
        animFrameRef.current = null;
        rotationRef.current = targetRotation;
        pointerFlickRef.current = 0;
        drawWheel();
        setIsSpinning(false);

        const localAngle = ((-targetRotation % TAU) + TAU) % TAU;
        const winIdx = Math.floor(localAngle / sliceAngle) % sliceCount;
        const winningSlice = slicesRef.current[winIdx];

        if (winningSlice) {
          setWinner(winningSlice);
          playWinSound();
          try {
            confetti({
              particleCount: 95,
              spread: 75,
              origin: { y: 0.55 },
              colors: SPINNER_PALETTE.slice(0, 7).map((c) => c.hex),
            });
          } catch {
            // Ignore confetti errors
          }
        }
      }
    };

    animFrameRef.current = requestAnimationFrame(step);
  }, [drawWheel, effectiveDuration, ensureAudioContext, isSpinning, playTickSound, playWinSound, slices.length]);

  const addOptionsFromText = (rawText: string) => {
    const lines = rawText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (lines.length === 0) return;

    setEntries((prev) => {
      const base = prev.slice(0, limits.maxEntries);
      const remaining = limits.maxEntries - base.length;
      if (remaining <= 0) return base;

      const toAdd = lines.slice(0, remaining);
      const next = [...base];
      for (const label of toAdd) {
        const prevColor = next.length > 0 ? next[next.length - 1].color : undefined;
        const firstColor = next.length > 1 ? next[0].color : undefined;
        const color = pickDistinctColor([prevColor, firstColor], next.length);
        next.push({
          id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          label,
          color,
        });
      }
      return next;
    });
    setNewOptionText("");
  };

  const handleAddOption = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSpinning || !newOptionText.trim()) return;
    addOptionsFromText(newOptionText);
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text");
    if (pasted.includes("\n")) {
      e.preventDefault();
      if (!isSpinning) addOptionsFromText(pasted);
    }
  };

  const handleUpdateLabel = (id: string, label: string) => {
    setEntries((prev) => prev.map((item) => (item.id === id ? { ...item, label } : item)));
  };

  const handleUpdateColor = (id: string, hex: string) => {
    const safeColor = sanitizeSpinnerColor(hex).hex;
    setEntries((prev) => prev.map((item) => (item.id === id ? { ...item, color: safeColor } : item)));
    setOpenColorPickerId(null);
  };

  const handleRemoveEntry = (id: string) => {
    if (isSpinning) return;
    setEntries((prev) => prev.filter((item) => item.id !== id));
    if (openColorPickerId === id) setOpenColorPickerId(null);
  };

  const handleShuffle = () => {
    if (isSpinning || activeEntries.length < 2) return;
    setEntries((prev) => {
      const copy = [...prev.slice(0, limits.maxEntries)];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return assignDistinctColors(copy);
    });
  };

  const handleSort = () => {
    if (isSpinning || activeEntries.length < 2) return;
    setEntries((prev) => {
      const sorted = [...prev.slice(0, limits.maxEntries)].sort((a, b) =>
        a.label.localeCompare(b.label, undefined, { sensitivity: "base" })
      );
      return assignDistinctColors(sorted);
    });
  };

  const handleAutoRecolor = () => {
    if (isSpinning || activeEntries.length === 0) return;
    setEntries((prev) => assignDistinctColors(prev.slice(0, limits.maxEntries)));
  };

  const handleLoadStudents = () => {
    if (isSpinning || studentNames.length === 0) return;
    const loaded: SpinnerEntry[] = studentNames
      .filter((name) => name.trim().length > 0)
      .slice(0, limits.maxEntries)
      .map((name, idx) => ({
        id: `student-opt-${idx}-${Date.now()}`,
        label: name.trim(),
        color: SPINNER_PALETTE[idx % SPINNER_PALETTE.length].hex,
      }));
    setEntries(assignDistinctColors(loaded));
    setWinner(null);
  };

  const handleResetDefaults = () => {
    if (isSpinning) return;
    setEntries(createDefaultSpinnerEntries().slice(0, limits.maxEntries));
    setWinner(null);
  };

  const handleRemoveWinnerOption = () => {
    if (!winner) return;
    setEntries((prev) => prev.filter((item) => item.id !== winner.entryId));
    setWinner(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSpinning) onClose();
      }}
    >
      <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-3xl shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col overflow-hidden relative animate-in fade-in zoom-in-95 duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-gray-800 bg-slate-50/80 dark:bg-gray-900/95 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-rose-500 via-amber-500 to-indigo-500 text-white flex items-center justify-center shadow-sm shrink-0">
              <Disc3 className={`w-5 h-5 ${isSpinning ? "animate-spin" : ""}`} />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-black text-slate-800 dark:text-white tracking-tight truncate">
                Spinner Wheel
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-gray-400 truncate">
                {mode === "teacher" ? "Classroom Wheel" : "My Wheel"} · {activeEntries.length} option
                {activeEntries.length === 1 ? "" : "s"} · {slices.length} slice
                {slices.length === 1 ? "" : "s"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              title={isMuted ? "Unmute sound" : "Mute sound"}
              aria-label={isMuted ? "Unmute sound" : "Mute sound"}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-all active:scale-95 ${
                isMuted
                  ? "bg-slate-100 dark:bg-gray-800 text-slate-400 border-slate-200 dark:border-gray-700"
                  : "bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800"
              }`}
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!isSpinning) onClose();
              }}
              disabled={isSpinning}
              title={isSpinning ? "Wait for spin to finish" : "Close"}
              aria-label="Close Spinner Wheel"
              className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 border border-slate-200 dark:border-gray-700 flex items-center justify-center transition-all disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Main Body: Left Wheel Stage + Right Entries & Controls */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6">
          {/* Left Stage: Canvas Wheel */}
          <div className="lg:col-span-7 flex flex-col items-center justify-center gap-4 bg-slate-50/70 dark:bg-gray-950/50 rounded-3xl border border-slate-200/70 dark:border-gray-800 p-4 sm:p-6 relative">
            <div
              ref={wheelContainerRef}
              className="relative w-full max-w-[380px] sm:max-w-[430px] aspect-square flex items-center justify-center select-none"
            >
              <canvas
                ref={canvasRef}
                onClick={handleSpin}
                className={`w-full h-full block ${
                  isSpinning || slices.length === 0 ? "cursor-default" : "cursor-pointer"
                }`}
              />

              {/* Center Spin Hub */}
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning || slices.length === 0}
                aria-label="Spin the wheel"
                className={`absolute w-16 h-16 sm:w-20 sm:h-20 rounded-full border-4 border-white shadow-[0_6px_24px_rgba(15,23,42,0.35)] flex flex-col items-center justify-center transition-all ${
                  isSpinning
                    ? "bg-slate-800 text-amber-300 scale-95 cursor-wait"
                    : slices.length === 0
                    ? "bg-slate-400 text-white opacity-60 cursor-not-allowed"
                    : "bg-gradient-to-br from-slate-900 to-slate-700 hover:from-indigo-600 hover:to-violet-600 text-white hover:scale-105 active:scale-95 cursor-pointer"
                }`}
              >
                <span className="text-xs sm:text-sm font-black tracking-wider uppercase">
                  {isSpinning ? "•••" : "SPIN"}
                </span>
              </button>
            </div>

            {/* Big Spin CTA below wheel */}
            <div className="flex flex-wrap items-center justify-center gap-3 w-full">
              <button
                type="button"
                onClick={handleSpin}
                disabled={isSpinning || slices.length === 0}
                className="px-7 py-3 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-rose-500 hover:brightness-110 disabled:opacity-45 disabled:cursor-not-allowed text-white font-black text-sm shadow-lg shadow-indigo-500/25 flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSpinning ? `Spinning (${effectiveDuration}s)…` : "Spin the Wheel"}</span>
              </button>
            </div>
          </div>

          {/* Right Panel: Limits, Controls & Options List */}
          <div className="lg:col-span-5 flex flex-col gap-4 min-h-0">
            {/* Teacher Limits / Controls Card */}
            <div className="bg-slate-50 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700 rounded-2xl p-3.5 flex flex-col gap-3">
              {/* Spin Time Control */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-gray-200 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-indigo-500" />
                    Spin Time
                  </span>
                  <div className="flex items-center gap-1.5">
                    {!limits.allowDurationEdit && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                        <Lock className="w-2.5 h-2.5" /> Fixed
                      </span>
                    )}
                    <span className="font-black text-indigo-600 dark:text-indigo-400 tabular-nums">
                      {effectiveDuration}s
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      (max {limits.maxDuration}s)
                    </span>
                  </div>
                </div>
                <input
                  type="range"
                  min={1}
                  max={limits.maxDuration}
                  value={effectiveDuration}
                  disabled={!limits.allowDurationEdit || isSpinning}
                  onChange={(e) => setDurationOverride(Number(e.target.value))}
                  aria-label="Spin Duration Seconds"
                  className="w-full accent-indigo-600 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                />
              </div>

              {/* Repeat Multiplier Control */}
              <div className="flex flex-col gap-1.5 pt-2 border-t border-slate-200/70 dark:border-gray-700">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-700 dark:text-gray-200 flex items-center gap-1.5">
                    <CopyPlus className="w-3.5 h-3.5 text-fuchsia-500" />
                    Slices per Option
                  </span>
                  <div className="flex items-center gap-1.5">
                    {!limits.allowRepeatEdit && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 text-[10px] font-bold">
                        <Lock className="w-2.5 h-2.5" /> Fixed
                      </span>
                    )}
                    <span className="font-black text-fuchsia-600 dark:text-fuchsia-400 tabular-nums">
                      {effectiveRepeatCount}x
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400">
                      ({activeEntries.length} → {slices.length} slices)
                    </span>
                  </div>
                </div>

                {limits.allowRepeatEdit && limits.maxRepeatCount > 1 && (
                  <div className="flex flex-wrap gap-1.5">
                    {Array.from({ length: limits.maxRepeatCount }, (_, i) => i + 1).map((mult) => (
                      <button
                        key={mult}
                        type="button"
                        disabled={isSpinning}
                        onClick={() => setRepeatCountOverride(mult)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                          effectiveRepeatCount === mult
                            ? "bg-fuchsia-600 text-white border-fuchsia-600 shadow-sm"
                            : "bg-white dark:bg-gray-900 text-slate-600 dark:text-gray-300 border-slate-200 dark:border-gray-700 hover:border-fuchsia-400"
                        } disabled:opacity-50`}
                      >
                        {mult}x
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Entries Editor */}
            <div className="flex-1 flex flex-col bg-slate-50 dark:bg-gray-800/60 border border-slate-200/80 dark:border-gray-700 rounded-2xl p-3.5 gap-3 min-h-[260px]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-black text-slate-700 dark:text-gray-200 uppercase tracking-wider">
                  Options ({activeEntries.length}/{limits.maxEntries})
                </span>

                {/* Toolbar */}
                <div className="flex flex-wrap items-center gap-1">
                  {mode === "teacher" && studentNames.length > 0 && (
                    <button
                      type="button"
                      disabled={isSpinning}
                      onClick={handleLoadStudents}
                      title="Load Students"
                      className="px-2 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 text-indigo-600 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-bold flex items-center gap-1 transition-all disabled:opacity-40"
                    >
                      <Users className="w-3 h-3" />
                      <span>Students</span>
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSpinning || activeEntries.length < 2}
                    onClick={handleShuffle}
                    title="Shuffle options"
                    className="p-1.5 rounded-lg bg-white dark:bg-gray-900 hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 border border-slate-200 dark:border-gray-700 transition-all disabled:opacity-40"
                  >
                    <Shuffle className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isSpinning || activeEntries.length < 2}
                    onClick={handleSort}
                    title="Sort A-Z"
                    className="p-1.5 rounded-lg bg-white dark:bg-gray-900 hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 border border-slate-200 dark:border-gray-700 transition-all disabled:opacity-40"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isSpinning || activeEntries.length === 0}
                    onClick={handleAutoRecolor}
                    title="Auto-assign distinct colors"
                    className="p-1.5 rounded-lg bg-white dark:bg-gray-900 hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 border border-slate-200 dark:border-gray-700 transition-all disabled:opacity-40"
                  >
                    <Palette className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={isSpinning}
                    onClick={handleResetDefaults}
                    title="Reset options"
                    className="p-1.5 rounded-lg bg-white dark:bg-gray-900 hover:bg-slate-100 dark:hover:bg-gray-700 text-slate-600 dark:text-gray-300 border border-slate-200 dark:border-gray-700 transition-all disabled:opacity-40"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {trimmedByLimitCount > 0 && (
                <div className="px-2.5 py-1.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-[11px] font-semibold">
                  Showing first {limits.maxEntries} options (teacher limit).
                </div>
              )}

              {/* Add option input */}
              <form onSubmit={handleAddOption} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newOptionText}
                  onChange={(e) => setNewOptionText(e.target.value)}
                  onPaste={handlePaste}
                  disabled={isSpinning || activeEntries.length >= limits.maxEntries}
                  placeholder={
                    activeEntries.length >= limits.maxEntries
                      ? `Limit reached (${limits.maxEntries} max)`
                      : "Add option (or paste multiple lines)..."
                  }
                  className="flex-1 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isSpinning || !newOptionText.trim() || activeEntries.length >= limits.maxEntries}
                  title="Add Option"
                  aria-label="Add Option"
                  className="w-9 h-9 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white flex items-center justify-center shrink-0 transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </form>

              {/* Entries List with Limited Selectable Color Swatches */}
              <div className="flex-1 max-h-[270px] overflow-y-auto flex flex-col gap-1.5 pr-1">
                {activeEntries.length === 0 ? (
                  <p className="text-xs text-slate-400 italic text-center py-8">
                    No options yet. Add at least one option above!
                  </p>
                ) : (
                  activeEntries.map((entry, idx) => {
                    const colorMeta = sanitizeSpinnerColor(entry.color, idx);
                    const isPickerOpen = openColorPickerId === entry.id;

                    return (
                      <div
                        key={entry.id}
                        className="flex items-center gap-2 bg-white dark:bg-gray-900 border border-slate-200/80 dark:border-gray-700 rounded-xl px-2.5 py-1.5 relative"
                      >
                        {/* Curated Color Swatch Picker */}
                        <div className="relative shrink-0" data-color-picker>
                          <button
                            type="button"
                            disabled={isSpinning}
                            onClick={() =>
                              setOpenColorPickerId(isPickerOpen ? null : entry.id)
                            }
                            title={`Color: ${colorMeta.name} (click to choose from allowed colors)`}
                            aria-label={`Choose color for ${entry.label || "option"}`}
                            className="w-6 h-6 rounded-lg border-2 border-white dark:border-gray-700 shadow-sm hover:scale-110 transition-transform disabled:opacity-50 cursor-pointer"
                            style={{ backgroundColor: colorMeta.hex }}
                          />

                          {isPickerOpen && (
                            <div className="absolute left-0 top-8 z-30 bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-2xl shadow-xl p-2.5 w-44">
                              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 px-0.5">
                                Selectable Colors
                              </p>
                              <div className="grid grid-cols-5 gap-1.5">
                                {SPINNER_PALETTE.map((swatch) => {
                                  const isSelected =
                                    swatch.hex.toUpperCase() === colorMeta.hex.toUpperCase();
                                  return (
                                    <button
                                      key={swatch.id}
                                      type="button"
                                      onClick={() => handleUpdateColor(entry.id, swatch.hex)}
                                      title={swatch.name}
                                      aria-label={swatch.name}
                                      className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-transform hover:scale-110 cursor-pointer ${
                                        isSelected
                                          ? "ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-gray-900 border-white"
                                          : "border-black/10"
                                      }`}
                                      style={{ backgroundColor: swatch.hex }}
                                    >
                                      {isSelected && (
                                        <Check
                                          className="w-3.5 h-3.5 stroke-[3]"
                                          style={{ color: swatch.textColor }}
                                        />
                                      )}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        <input
                          type="text"
                          value={entry.label}
                          disabled={isSpinning}
                          onChange={(e) => handleUpdateLabel(entry.id, e.target.value)}
                          placeholder="Option name"
                          className="flex-1 min-w-0 bg-transparent text-xs font-bold text-slate-800 dark:text-white outline-none disabled:opacity-60"
                        />

                        <button
                          type="button"
                          disabled={isSpinning}
                          onClick={() => handleRemoveEntry(entry.id)}
                          title="Remove option"
                          aria-label={`Remove ${entry.label}`}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors disabled:opacity-40"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Winner Celebration Overlay */}
        {winner && (
          <div className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-700 rounded-3xl max-w-sm w-full p-6 shadow-2xl text-center flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-200">
              <div
                className="px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-sm"
                style={{ backgroundColor: winner.color, color: winner.textColor }}
              >
                🎉 We Have a Winner!
              </div>

              <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white break-words max-w-full px-2">
                {winner.label}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2.5 w-full pt-2">
                <button
                  type="button"
                  onClick={handleRemoveWinnerOption}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/50 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 text-xs font-bold transition-all active:scale-95"
                >
                  Remove Option
                </button>
                <button
                  type="button"
                  onClick={() => setWinner(null)}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 dark:bg-gray-800 hover:bg-slate-200 dark:hover:bg-gray-700 text-slate-700 dark:text-gray-200 text-xs font-bold transition-all active:scale-95"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSpin}
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black shadow-md shadow-indigo-500/25 transition-all active:scale-95"
                >
                  Spin Again
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
