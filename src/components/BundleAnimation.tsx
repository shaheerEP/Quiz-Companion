"use client";

import { useEffect, useState } from "react";

export default function BundleAnimation({ itemName }: { itemName: string }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    let ctx: AudioContext | undefined;
    try {
      const AudioContextCtor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof window.AudioContext }).webkitAudioContext;
      if (AudioContextCtor) {
        ctx = new AudioContextCtor();
        const audioCtx = ctx;
        const playNote = (freq: number, startTime: number, duration: number) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.type = "square";
          osc.frequency.setValueAtTime(freq, startTime);
          gain.gain.setValueAtTime(0, startTime);
          gain.gain.linearRampToValueAtTime(0.15, startTime + 0.1);
          gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
          osc.start(startTime);
          osc.stop(startTime + duration);
        };
        const now = audioCtx.currentTime;
        playNote(440, now, 1); // A4
        playNote(554.37, now, 1); // C#5
        playNote(659.25, now, 1); // E5
        playNote(880, now + 0.2, 2); // A5
      }
    } catch {}

    const timer = setTimeout(() => setShow(false), 3500);
    return () => {
      clearTimeout(timer);
      ctx?.close().catch(() => {});
    };
  }, []);

  if (!show) return null;

  // Extract just the emoji if possible, or use the whole name
  const isEmoji = /\p{Emoji}/u.test(itemName);

  return (
    <div className="fixed inset-0 pointer-events-none z-[100] flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-purple-900/60 backdrop-blur-sm animate-[fadeIn_0.5s_ease-out]"></div>

      <div className="relative animate-[bounce_1s_infinite] flex flex-col items-center justify-center transform scale-125">
        <div className="text-[12rem] filter drop-shadow-[0_0_50px_rgba(255,255,255,0.8)] mb-8 animate-[pulse_0.5s_ease-in-out_infinite]">
          {isEmoji ? itemName.split(" ")[0] : "🎁"}
        </div>
        <h1 className="text-5xl md:text-7xl text-center font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-purple-300 drop-shadow-[0_5px_5px_rgba(0,0,0,0.5)]">
          {itemName.toUpperCase()} BUNDLE EARNED!
        </h1>
      </div>
    </div>
  );
}
