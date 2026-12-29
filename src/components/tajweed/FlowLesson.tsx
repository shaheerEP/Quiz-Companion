"use client";

import { useLayoutEffect, useCallback, useMemo, useRef, useState } from "react";
import { AudioLines, Move3d, Wind } from "lucide-react";
import { findPresetByLetter, type LetterPreset } from "@/data/tajweedData";
import PlaybackControls, { type LessonFrame } from "./PlaybackControls";
import { makeFlowScene, type Landmark } from "./flowScene";
import { flowTitle, labels, placeTip, type FlowLanguage } from "./flowText";
import { flowFrame, sukoonProfile, type Profile } from "./sukoon";
import { LetterPicker, MobileLetterPicker, useLetterOrder } from "./LetterPicker";
import ViewerTools from "./ViewerTools";
import player from "./Player.module.css";
import ui from "./Studio.module.css";

interface LessonProps {
  masteredIds?: string[];
  letter: LetterPreset;
  selectLetter: (letter: LetterPreset) => void;
  lang?: FlowLanguage;
}

// Relative ordering from the lesson. Bar lengths are illustrative.
const lengths = [
  { id: "shiddah", length: "shortest", example: "ب", width: "42%" },
  { id: "tawassut", length: "middle", example: "م", width: "70%" },
  { id: "rikhwah", length: "longest", example: "س", width: "100%" },
] as const;

function examples(letter: string) {
  const group = ["سزت", "بمف", "دتن", "كقخ", "هء", "عح", "خغ", "جشي", "ثذظ", "لرن", "صضط", "وم"]
    .find(group => group.includes(letter)) ?? "ست";
  return Array.from(group).filter(c => c !== letter).map(c => findPresetByLetter(c)!);
}

function FlowPlayer({ profile, lang }: { profile: Profile; lang: FlowLanguage }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pins = useRef({} as Record<Landmark, HTMLDivElement>);
  const scene = useRef<ReturnType<typeof makeFlowScene> | null>(null);
  const [sceneError, setSceneError] = useState(false);
  const [phase, setPhase] = useState<ReturnType<typeof flowFrame>["phase"]>("ready");
  const showFrame = useCallback(({ profile, ms, layers }: LessonFrame) => {
    scene.current?.draw(profile, ms, layers);
    setPhase(flowFrame(profile, ms).phase);
  }, []);

  useLayoutEffect(() => {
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

  return (
    <div data-viewer className={player.player}>
      <div className={player.stage}>
        <canvas ref={canvas} aria-label={flowTitle[lang]} className="relative block w-full h-full touch-none cursor-grab active:cursor-grabbing" />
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
            <ViewerTools lang={lang} reset={() => scene.current?.turn()} />
            <span className={`${player.hint} ${player.flowHint}`}><Move3d size={16} />{labels.rotate[lang]}</span>
          </>
        )}
        <div className={player.badge} dir="ltr">
          <b className="arabic-font text-3xl">{profile.phoneticSound}</b>
          <span>{labels[phase][lang]}</span>
        </div>
      </div>
      <PlaybackControls profile={profile} lang={lang} onFrame={showFrame} />
    </div>
  );
}

export default function FlowLesson({ letter, selectLetter, masteredIds, lang = "en" }: LessonProps) {
  const order = useLetterOrder(true);
  const profile = useMemo(() => sukoonProfile(letter), [letter]);
  const { breath, sound } = profile;
  const breathTip = breath === "jahr" ? labels.jahrTip : profile.release ? labels.after : labels.hamsTip;
  const soundTip = sound === "rikhwah" ? labels.rikhwahTip : sound === "tawassut" ? labels.tawassutTip : labels.shiddahTip;

  return (
    <section aria-label={flowTitle[lang]}>
      <MobileLetterPicker order={order} letter={letter} selectLetter={selectLetter} lang={lang} />
      <div className={ui.workspace}>
        <div className="min-w-0">
          <FlowPlayer profile={profile} lang={lang} />
          <p className="text-xs leading-relaxed text-[var(--muted)] mt-3 px-1">{labels.note[lang]}</p>
          <div className={`${ui.card} ${ui.flowLength}`}>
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
        </div>
        <div className={ui.sidebar}>
          <LetterPicker order={order} letter={letter} selectLetter={selectLetter} lang={lang} masteredIds={masteredIds} flow />
          <div className={ui.card}>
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
        </div>
      </div>
    </section>
  );
}
