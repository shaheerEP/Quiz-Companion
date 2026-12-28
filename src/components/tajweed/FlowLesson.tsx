"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, AudioLines, MoveHorizontal, Pause, Play, RotateCcw, Wind } from "lucide-react";
import { findPresetByLetter, type LetterPreset } from "@/data/tajweedData";
import { preloadLetterAudio, stopLetterAudio } from "./CleanLetterAudio";
import { makeFlowScene, type Landmark, type Layers } from "./flowScene";
import { flowTitle, labels, placeTip, type FlowLanguage } from "./flowText";
import { flowFrame, sukoonProfile, type Profile } from "./sukoon";

interface LessonProps {
  letter: LetterPreset;
  selectLetter: (letter: LetterPreset) => void;
  lang?: FlowLanguage;
}

const tracks = [
  { id: "air", Icon: Wind, color: "#58e5ff" },
  { id: "sound", Icon: AudioLines, color: "#ffce55" },
  { id: "folds", Icon: Activity, color: "#c4a2ff" },
] as const;

// Relative ordering from the lesson. Bar lengths are illustrative.
const lengths = [
  { id: "shiddah", length: "shortest", example: "ب", width: "42%" },
  { id: "tawassut", length: "middle", example: "م", width: "70%" },
  { id: "rikhwah", length: "longest", example: "س", width: "100%" },
] as const;

const alphabet = Array.from("ءبتثجحخدذرزسشصضطظعغفقكلمنهوي", char => findPresetByLetter(char)!);

function examples(letter: string) {
  const group = ["سزت", "بمف", "دتن", "كقخ", "هء", "عح", "خغ", "جشي", "ثذظ", "لرن", "صضط", "وم"]
    .find(group => group.includes(letter)) ?? "ست";
  return Array.from(group).filter(c => c !== letter).map(c => findPresetByLetter(c)!);
}

function seconds(ms: number) {
  return (Math.round(ms / 10) / 100).toFixed(2) + " s";
}

function FlowPlayer({ profile, lang }: { profile: Profile; lang: FlowLanguage }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pins = useRef({} as Record<Landmark, HTMLDivElement>);
  const scene = useRef<ReturnType<typeof makeFlowScene> | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [sceneError, setSceneError] = useState(false);
  const [layers, setLayers] = useState<Layers>({ air: true, sound: true, folds: true });
  const [speed, setSpeed] = useState(1);
  const [clip, setClip] = useState({ letter: profile.letter, duration: 0, error: false });
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState<number | null>(null);
  if (clip.letter !== profile.letter) {
    setClip({ letter: profile.letter, duration: 0, error: false });
    setPosition(null);
    setPlaying(false);
  }

  const { consonant, release, end } = profile;
  const duration = clip.duration || end;
  const ms = position ?? (consonant + (release ?? end)) / 2;
  const frame = flowFrame(profile, ms);
  const segments = useMemo(() => {
    const { start, consonant, release, end } = profile;
    const edges = release ? [start, consonant, release, end] : [start, consonant, end];
    return edges.slice(1).map((to, i) => {
      const from = edges[i];
      const midpoint = (from + to) / 2;
      return { from, to, midpoint, state: flowFrame(profile, midpoint) };
    });
  }, [profile]);

  useEffect(() => {
    const surface = canvas.current!;
    if (surface.getContext("webgl2", { alpha: true, antialias: true })) {
      scene.current = makeFlowScene(surface, pins.current);
    } else {
      queueMicrotask(() => setSceneError(true));
    }
    return () => {
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  useEffect(() => {
    scene.current?.draw(profile, ms, layers);
  }, [profile, ms, layers]);

  useEffect(() => {
    const player = audio.current!;
    let disposed = false;
    stopLetterAudio();
    preloadLetterAudio(profile.letter).then(url => {
      if (disposed) return;
      player.onloadedmetadata = () => {
        setClip({ letter: profile.letter, duration: player.duration * 1000, error: false });
      };
      player.onerror = () => setClip({ letter: profile.letter, duration: 0, error: true });
      player.src = url;
    });
    return () => {
      disposed = true;
      player.onloadedmetadata = player.onerror = null;
      player.pause();
      player.removeAttribute("src");
      player.load();
    };
  }, [profile]);

  useEffect(() => {
    if (!playing) return;
    const player = audio.current!;
    let animation: number;
    const tick = () => {
      setPosition(player.currentTime * 1000);
      if (!player.paused) animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animation);
  }, [playing]);

  function seek(time: number) {
    audio.current?.pause();
    setPosition(time);
  }

  function play(restart = false) {
    const player = audio.current!;
    if (!restart && playing) {
      seek(player.currentTime * 1000);
      return;
    }
    const time = restart || ms >= end ? 0 : position ?? 0;
    player.currentTime = time / 1000;
    player.playbackRate = speed;
    setPosition(time);
    player.play().catch(error => {
      if (error.name !== "AbortError") {
        setClip(current => current.letter === profile.letter ? { ...current, error: true } : current);
        setPlaying(false);
      }
    });
  }

  return (
    <div className="overflow-hidden rounded-3xl bg-[#101d30] text-white shadow-sm">
      <audio ref={audio} preload="auto" onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)} onEnded={() => { setPosition(duration); setPlaying(false); }} />
      <div className="relative h-[300px] sm:h-[395px] xl:h-[435px] bg-[radial-gradient(ellipse_at_center,#244858,#111f32_73%)]">
        <canvas ref={canvas} aria-label={flowTitle[lang]} className="block w-full h-full touch-none cursor-grab active:cursor-grabbing" />
        {sceneError ? (
          <p className="absolute inset-0 grid place-content-center p-6">{labels.webglError[lang]}</p>
        ) : (
          <>
            {(["nose", "mouth", "throat", "folds"] as const).map(id => (
              <div key={id} ref={el => { if (el) pins.current[id] = el; }} dir="ltr"
                className={`absolute flex items-center -translate-y-1/2 pointer-events-none gap-1.5 ${id === "mouth" ? "right-0 flex-row-reverse pr-3" : "left-0 pl-3"}`}>
                <span className="text-[11px] sm:text-sm font-semibold text-slate-100 bg-[#101d30]/80 rounded-md px-1">{labels[id][lang]}</span>
                <span className="h-px flex-1 bg-white/50" />
                <span className="rounded-full w-1.5 h-1.5 bg-white/90" />
              </div>
            ))}
            <button type="button" onClick={() => scene.current?.turn()} aria-label={labels.reset[lang]} title={labels.reset[lang]}
              className="absolute top-3 right-3 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer"><RotateCcw size={16} /></button>
            <span className="absolute end-4 bottom-3 inline-flex items-center gap-1.5 text-xs text-slate-300 pointer-events-none">
              <MoveHorizontal size={14} />{labels.rotate[lang]}
            </span>
          </>
        )}
        <div className="absolute top-3 left-3 sm:left-5 flex flex-col items-start gap-1 pointer-events-none">
          <span className="arabic-font text-3xl sm:text-4xl font-bold">{profile.phoneticSound}</span>
          <strong className="bg-[#101d30]/80 rounded-md px-1 text-xs sm:text-sm">{labels[frame.phase][lang]}</strong>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1 px-2 sm:px-4 py-2 border-y border-white/10">
        {tracks.map(({ id, Icon, color }) => (
          <button type="button" key={id} aria-pressed={layers[id]}
            onClick={() => setLayers(prev => ({ ...prev, [id]: !prev[id] }))}
            className={`flex flex-col items-center gap-1 rounded-xl px-1 py-1.5 cursor-pointer hover:bg-white/10 ${layers[id] ? "" : "opacity-50 line-through"}`}>
            <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold" style={{ color }}>
              <Icon size={16} />{labels[id][lang]}
            </span>
            <span className="text-[11px] sm:text-sm">{labels[frame[id]][lang]}</span>
          </button>
        ))}
      </div>
      <div className="px-3 sm:px-5 py-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-3" dir="ltr">
          <button type="button" onClick={() => play()} disabled={!clip.duration || clip.error}
            className="flex items-center gap-1.5 rounded-xl bg-emerald-400 text-slate-950 hover:bg-emerald-300 font-bold text-sm px-3 py-2.5 cursor-pointer disabled:opacity-50">
            {playing ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            {labels[playing ? "pause" : "play"][lang]}
          </button>
          <button type="button" aria-label={labels.replay[lang]} title={labels.replay[lang]} disabled={!clip.duration || clip.error}
            onClick={() => play(true)} className="p-2 hover:bg-white/10 rounded-lg cursor-pointer disabled:opacity-50"><RotateCcw size={17} /></button>
          <span className="text-xs tabular-nums text-slate-300">{seconds(ms)} / {seconds(duration)}</span>
          <select value={speed} onChange={e => {
            const rate = Number(e.target.value);
            setSpeed(rate);
            audio.current!.playbackRate = rate;
          }} aria-label={labels.speed[lang]} className="ms-auto text-xs sm:text-sm rounded-lg bg-slate-700 px-1 py-2 cursor-pointer">
            {[1, 0.75, 0.5, 0.25].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
          </select>
        </div>
        {clip.error && <p role="alert" className="text-sm text-amber-300">{labels.audioError[lang]}</p>}
        <div className="flex gap-3 items-center" dir="ltr">
          <div className="space-y-1">
            {tracks.map(({ id, color, Icon }) => <Icon key={id} size={15} color={color} aria-label={labels[id][lang]} />)}
          </div>
          <div className="relative flex-1 flex flex-col gap-2 py-1 focus-within:outline-2 focus-within:outline-offset-4 focus-within:outline-emerald-300">
            {tracks.map(({ id, color }) => (
              <div key={id} className="relative bg-white/10 h-2.5 rounded-sm overflow-hidden">
                {segments.map(({ from, to, state }) => {
                  const muted = ["blocked", "stops", "breathOnly", "still", "shut"].includes(state[id]);
                  const limited = ["gentle", "throughNose", "part", "short"].includes(state[id]);
                  return <span key={from} className="absolute inset-y-0 border-r-2 border-[#101d30]" style={{
                    left: (from / duration * 100) + "%", width: ((to - from) / duration * 100) + "%",
                    background: muted ? "transparent" : limited ? `repeating-linear-gradient(90deg, ${color} 0 4px, transparent 4px 7px)` : color,
                    opacity: state.phase === "vowel" ? 0.55 : 1,
                  }} />;
                })}
              </div>
            ))}
            <span className="absolute inset-y-0 w-0.5 bg-white shadow-md before:absolute before:-top-1 before:-left-1 before:w-2.5 before:h-2.5 before:bg-white before:rounded-full"
              style={{ left: `calc(${ms / duration * 100}% - 1px)` }} />
            <input type="range" min={0} max={duration} step={1} value={ms}
              aria-label={labels.seek[lang]} aria-valuetext={seconds(ms)}
              onChange={e => seek(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize" />
          </div>
        </div>
        <div className="flex gap-2" dir="ltr">
          {segments.map(({ from, to, midpoint, state }) => (
            <button key={from} type="button" onClick={() => seek(midpoint)}
              aria-pressed={state.phase === frame.phase}
              className="flex-1 rounded-xl py-1.5 px-1 bg-white/5 border border-white/10 text-xs sm:text-sm cursor-pointer hover:bg-white/10 aria-pressed:bg-emerald-400/15 aria-pressed:border-emerald-300/60 aria-pressed:text-emerald-200">
              <strong className="block">{labels[state.phase][lang]}</strong>
              <span className="tabular-nums text-xs">{seconds(to - from)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function FlowLesson({ letter, selectLetter, lang = "en" }: LessonProps) {
  const profile = useMemo(() => sukoonProfile(letter), [letter]);
  const { breath, sound } = profile;
  const breathTip = breath === "jahr" ? labels.jahrTip : profile.release ? labels.after : labels.hamsTip;
  const soundTip = sound === "rikhwah" ? labels.rikhwahTip : sound === "tawassut" ? labels.tawassutTip : labels.shiddahTip;

  return (
    <section className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-4 items-start" aria-label={flowTitle[lang]}>
      <div className="min-w-0 flex flex-wrap lg:hidden items-center gap-2">
        <label htmlFor="flow-letter" className="text-sm font-semibold">{labels.letters[lang]}</label>
        <select id="flow-letter" className="arabic-font text-2xl px-4 rounded-xl border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900"
          value={letter.id} onChange={e => selectLetter(alphabet.find(item => item.id === e.target.value)!)}>
          {alphabet.map(p => <option value={p.id} key={p.id}>{p.phoneticSound}</option>)}
        </select>
        <strong className="ms-auto text-xs sm:text-sm">{labels[breath][lang]} · {labels[sound][lang]}</strong>
      </div>
      <div className="min-w-0">
        <FlowPlayer profile={profile} lang={lang} />
        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 mt-2 px-2">{labels.note[lang]}</p>
      </div>
      <div className="flex flex-col gap-3 min-w-0">
        <div className="rounded-3xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 sm:p-5 shadow-sm">
          <div className="flex gap-4 items-center">
            <h2 className="arabic-font text-4xl sm:text-5xl p-3 min-w-20 text-center rounded-2xl bg-emerald-50 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200">{letter.phoneticSound}</h2>
            <p className="text-sm sm:text-base font-medium leading-relaxed">{placeTip(profile, lang)}</p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-gray-700 space-y-1.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold"><Wind className="text-sky-600 dark:text-sky-300" size={19} />{labels.breathQuestion[lang]}</h3>
            <p className="text-sm leading-relaxed"><strong className="text-sky-700 dark:text-sky-300">{labels[breath][lang]} · </strong>{breathTip[lang]}</p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-200 dark:border-gray-700 space-y-1.5">
            <h3 className="flex items-center gap-2 text-sm font-semibold"><AudioLines className="text-amber-600 dark:text-amber-300" size={19} />{labels.soundQuestion[lang]}</h3>
            <p className="text-sm leading-relaxed"><strong className="text-amber-700 dark:text-amber-300">{labels[sound][lang]} · </strong>{soundTip[lang]} {profile.release && breath === "jahr" && labels.qalqalah[lang]}</p>
            {"سزص".includes(letter.letter) && <p className="text-sm leading-relaxed">{labels.buzzTip[lang]}</p>}
          </div>
          <div className="mt-4 flex flex-wrap gap-2 items-center">
            <span className="text-sm font-semibold">{labels.try[lang]}</span>
            {examples(letter.letter).map(preset => (
              <button type="button" key={preset.id} onClick={() => selectLetter(preset)}
                className="arabic-font text-2xl font-bold rounded-xl bg-slate-100 hover:bg-emerald-100 dark:bg-gray-800 dark:hover:bg-emerald-900 cursor-pointer px-3 py-1">
                {preset.phoneticSound}
              </button>
            ))}
          </div>
        </div>
        <div className="rounded-3xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm">
          <h3 className="text-sm font-semibold mb-2">{labels.length[lang]}</h3>
          {lengths.map(row => {
            const preset = findPresetByLetter(row.example)!;
            return (
              <button key={row.id} type="button" onClick={() => selectLetter(preset)}
                className="flex items-center gap-2 w-full text-start text-xs sm:text-sm py-1 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 cursor-pointer">
                <span className="arabic-font text-xl w-9 text-center font-bold">{preset.phoneticSound}</span>
                <strong className="w-20">{labels[row.id][lang]}</strong>
                <span className="flex-1">
                  <span className={`block h-2 rounded-full ${sound === row.id ? "bg-amber-400" : "bg-slate-300 dark:bg-slate-600"}`} style={{ width: row.width }} />
                </span>
                <span className="w-20 text-end">{labels[row.length][lang]}</span>
              </button>
            );
          })}
        </div>
        <div className="hidden lg:block rounded-3xl border border-slate-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-4 shadow-sm">
          <h3 className="text-sm font-semibold mb-3">{labels.letters[lang]}</h3>
          <div dir="rtl" className="grid grid-cols-7 gap-1.5">
            {alphabet.map(preset => (
              <button type="button" key={preset.id} onClick={() => selectLetter(preset)} aria-pressed={preset.id === letter.id}
                className="arabic-font rounded-xl text-2xl font-bold h-11 bg-slate-100 hover:bg-emerald-100 dark:bg-gray-800 dark:hover:bg-emerald-900 aria-pressed:bg-emerald-600 aria-pressed:text-white cursor-pointer">
                {preset.sukoonText}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
