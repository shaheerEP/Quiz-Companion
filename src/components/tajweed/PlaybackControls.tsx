"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Activity, AudioLines, Pause, Play, RotateCcw, Wind } from "lucide-react";
import { ARABIC_LETTER_AUDIO_MAP, stopLetterAudio } from "./CleanLetterAudio";
import type { Layers } from "./flowScene";
import { labels, type FlowLanguage } from "./flowText";
import { flowFrame, playbackMap, type Profile } from "./sukoon";
import playerStyle from "./Player.module.css";

const tracks = [
  { id: "air", Icon: Wind, color: "#58e5ff" },
  { id: "sound", Icon: AudioLines, color: "#ffce55" },
  { id: "folds", Icon: Activity, color: "#c4a2ff" },
] as const;

export type LessonFrame = { profile: Profile; ms: number; layers: Layers };

interface ControlsProps {
  profile: Profile;
  lang: FlowLanguage;
  onFrame: (sample: LessonFrame) => void;
}

export default function PlaybackControls({ profile, lang, onFrame }: ControlsProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [layers, setLayers] = useState<Layers>({ air: true, sound: true, folds: true });
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const [position, setPosition] = useState<number | null>(null);
  const [letter, setLetter] = useState(profile.letter);
  if (letter !== profile.letter) {
    setLetter(profile.letter);
    setPosition(null);
    setPlaying(false);
    setError(false);
  }

  const mapping = useMemo(() => playbackMap(profile), [profile]);
  const { consonant, release, end } = profile;
  const duration = end;
  const preview = profile.letter === "ر" ? consonant + 65 : (consonant + (release ?? end)) / 2;
  const ms = position ?? preview;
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
    onFrame({ profile, ms, layers });
  }, [profile, ms, layers, onFrame]);

  useEffect(() => {
    const player = audio.current!;
    return () => player.pause();
  }, [letter]);

  useEffect(() => {
    if (!playing) return;
    const player = audio.current!;
    let animation: number;
    let last = performance.now();
    const tick = (now: number) => {
      if (error) {
        // Keep the lesson usable when a recording fails to load.
        const delta = Math.max(0, now - last) * speed / 3;
        last = now;
        setPosition(previous => Math.min(end, (previous ?? 0) + delta));
      } else {
        const time = mapping.toLesson(player.currentTime);
        setPosition(time);
        if (time >= end) {
          player.pause();
          setPlaying(false);
          return;
        }
      }
      animation = requestAnimationFrame(tick);
    };
    animation = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animation);
  }, [playing, speed, end, error, mapping]);

  if (playing && error && ms >= end) setPlaying(false);

  function seek(time: number) {
    const player = audio.current!;
    player.pause();
    if (!error) player.currentTime = mapping.toAudio(time);
    setPlaying(false);
    setPosition(time);
  }

  function play(restart = false) {
    if (playing && !restart) {
      seek(ms);
      return;
    }
    stopLetterAudio();
    const time = restart || ms >= end ? 0 : position ?? 0;
    setPosition(time);
    setPlaying(true);
    if (error) return;
    const player = audio.current!;
    player.playbackRate = speed;
    player.preservesPitch = true;
    player.currentTime = mapping.toAudio(time);
    player.play().catch(reason => {
      if (player === audio.current && reason.name !== "AbortError") setError(true);
    });
  }

  return (
    <div className={playerStyle.controls}>
      <audio ref={audio} key={letter} src={ARABIC_LETTER_AUDIO_MAP[letter]} preload="auto"
        onError={() => setError(true)}
        onEnded={() => { setPlaying(false); setPosition(end); }}
        onPause={event => { if (!error && event.currentTarget.paused) setPlaying(false); }} />
      <div className={playerStyle.layers}>
        {tracks.map(({ id, Icon, color }) => (
          <button type="button" key={id} aria-pressed={layers[id]}
            onClick={() => setLayers(prev => ({ ...prev, [id]: !prev[id] }))}>
            <i style={{ color }}><Icon size={20} /></i>
            <span>
              <strong style={{ color }}>{labels[id][lang]}</strong>
              {labels[id === "sound" && frame.active && profile.letter === "ه" ? "hiss" : frame[id]][lang]}
            </span>
          </button>
        ))}
      </div>
      <div className={playerStyle.deck} dir="ltr">
        <button type="button" onClick={() => play()} aria-label={labels[playing ? "pause" : "play"][lang]}
          title={labels[playing ? "pause" : "play"][lang]} className={playerStyle.play}>
          {playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" className="ml-0.5" />}
        </button>
        <button type="button" aria-label={labels.replay[lang]} title={labels.replay[lang]}
          onClick={() => play(true)} className={playerStyle.replay}><RotateCcw size={18} /></button>
        <div className={playerStyle.timeline}>
          <div>
            {tracks.map(({ id, color, Icon }) => <Icon key={id} size={14} color={color} aria-label={labels[id][lang]} />)}
          </div>
          <div className={playerStyle.bars}>
            {tracks.map(({ id, color }) => (
              <div key={id} >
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
              aria-label={labels.seek[lang]} aria-valuetext={labels[frame.phase][lang]}
              onChange={e => seek(Number(e.target.value))}
              className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize" />
          </div>
        </div>
        <span className={playerStyle.time}>{Math.round(ms / duration * 100)}%</span>
        <select value={speed} onChange={e => {
          const rate = Number(e.target.value);
          setSpeed(rate);
          audio.current!.playbackRate = rate;
        }} aria-label={labels.speed[lang]}>
          {[1, 0.75, 0.5, 0.25].map(rate => <option key={rate} value={rate}>{rate}×</option>)}
        </select>
      </div>
      {error && <p role="alert" className="px-5 pb-3 text-sm text-amber-300">{labels.audioError[lang]}</p>}
      <div className={playerStyle.phases} dir="ltr">
        {segments.map(({ from, midpoint, state }) => (
          <button key={from} type="button" onClick={() => seek(midpoint)}
            aria-pressed={state.phase === frame.phase}>
            {labels[state.phase][lang]}
          </button>
        ))}
      </div>
    </div>
  );
}
