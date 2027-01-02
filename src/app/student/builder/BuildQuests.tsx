import { useEffect, useMemo, useState } from "react";
import { Check, Trophy, X } from "lucide-react";
import type { PlacedObject } from "@/components/ChunkedBlocks";

export const skies = [
  { name: "Day", sun: [100, 20, 100], light: "#ffffff", swatch: "#60b8f5" },
  { name: "Sunrise", sun: [-60, 5, -100], light: "#ffe2bd", swatch: "#fbbf24" },
  { name: "Sunset", sun: [45, 1, -100], light: "#ffc6a0", swatch: "#fb7185" },
  { name: "Dusk", sun: [-10, -3, -100], light: "#c6cbff", swatch: "#818cf8" },
];

export function buildGoals(objects: PlacedObject[]) {
  const finishes = new Set<string>();
  const towers = new Map<string, Set<number>>();
  const plants = new Set<string>();
  let tallest = 0;
  for (const block of objects) {
    if (block.type === "item") {
      if (block.itemId && /tree|^flower$|^bush$|^hedge$/.test(block.itemId)) plants.add(block.itemId);
      continue;
    }
    finishes.add(block.materialType === "texture" ? block.textureId || "wood" : block.color);
    const spot = block.x + "," + block.z;
    const levels = towers.get(spot) || new Set<number>();
    levels.add(block.y);
    towers.set(spot, levels);
    tallest = Math.max(tallest, levels.size);
  }
  return [
    { name: "Colour splash", icon: "🎨", hint: "Use 3 colours or textures on your blocks.", value: finishes.size, target: 3 },
    { name: "Lookout tower", icon: "🏰", hint: "Stack 5 blocks in one column.", value: tallest, target: 5 },
    { name: "Secret garden", icon: "🌳", hint: "Plant 3 kinds of trees, flowers or bushes.", value: plants.size, target: 3 },
  ];
}

export function BuildQuests({ id, objects, sky, onSky }: {
  id: string;
  objects: PlacedObject[];
  sky: number;
  onSky: (index: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const key = "builder:skies:" + id;
  const [earned, setEarned] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem(key) || "[0]"); } catch { return [0]; }
  });
  const goals = useMemo(() => buildGoals(objects), [objects]);
  const ready = goals.some((g, i) => g.value >= g.target && !earned.includes(i + 1));
  useEffect(() => {
    if (!open) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  const selectSky = (index: number) => {
    if (!earned.includes(index)) {
      const next = [...earned, index];
      setEarned(next);
      try { localStorage.setItem(key, JSON.stringify(next)); } catch {}
    }
    onSky(index);
    setOpen(false);
  };

  return (
    <>
      <button onClick={() => setOpen(true)} title="Build quests" aria-label={ready ? "Build quests, new sky ready" : "Build quests"}
        className="relative flex items-center justify-center h-11 w-11 rounded-full shadow-lg bg-amber-300 text-amber-950 border-2 border-white hover:bg-amber-200">
        <Trophy size={21} />
        {ready && <span className="absolute -top-0.5 -right-0.5 bg-rose-500 border-2 border-white w-3.5 h-3.5 rounded-full" />}
      </button>
      {open && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-950/40 px-4 py-3" onClick={() => setOpen(false)}>
          <section role="dialog" aria-modal="true" aria-label="Build quests" onClick={e => e.stopPropagation()}
            className="w-full max-w-sm max-h-full overflow-y-auto rounded-3xl bg-white shadow-2xl text-slate-900">
            <header className="bg-sky-950 text-white px-5 py-4 flex items-center gap-3">
              <Trophy className="text-amber-300" />
              <div className="flex-1">
                <h2 className="font-black text-xl">Build quests</h2>
                <p className="text-xs text-sky-200">Unlock new skies for your world.</p>
              </div>
              <button autoFocus aria-label="Close quests" className="rounded-full bg-white/10 p-2" onClick={() => setOpen(false)}><X size={20} /></button>
            </header>
            <div className="p-4 space-y-3">
              {goals.map(({ name, icon, hint, value, target }, i) => {
                const complete = earned.includes(i + 1);
                const score = complete ? target : Math.min(target, value);
                return (
                  <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3" key={name}>
                    <div className="flex gap-2 items-center">
                      <span className="text-2xl">{icon}</span>
                      <strong className="flex-1 text-sm">{name}</strong>
                      {complete ? <Check className="text-teal-600" /> : <span className="text-sky-700 font-bold text-xs">{score} / {target}</span>}
                    </div>
                    <p className="text-xs text-slate-600 my-1.5">{hint}</p>
                    {score === target && !complete ?
                      <button className="w-full rounded-xl py-2 text-sm font-bold bg-amber-300 hover:bg-amber-200" onClick={() => selectSky(i + 1)}>Collect {skies[i + 1].name}</button>
                      : <div className="bg-slate-200 rounded-full h-1.5"><div className="bg-teal-500 rounded-full h-full" style={{ width: score / target * 100 + "%" }} /></div>}
                  </div>
                );
              })}
              <div className="flex items-center gap-1.5">
                {skies.map((s, i) => <button key={s.name} onClick={() => selectSky(i)} disabled={!earned.includes(i)} aria-pressed={sky === i}
                  className="flex-1 py-2 rounded-xl text-[11px] font-bold disabled:opacity-40 aria-pressed:bg-sky-100">
                  <span className="block mx-auto mb-1 w-6 h-6 rounded-full" style={{ background: s.swatch }} />{s.name}
                </button>)}
              </div>
              <p className="text-center text-xs text-slate-500">Skies stay on this device. No extra points needed.</p>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
