"use client";
import { useEffect, useState } from "react";
import { Check, Coins, Target } from "lucide-react";
import { badges, missions } from "@/lib/missions";
import { useAuth } from "@/context/AuthContext";

type Mission = typeof missions[number] & { ready: boolean; claimed: boolean };

export function Badges({ xp }: { xp: number }) {
  return <div className="flex flex-wrap gap-2">{badges.filter(b => b.xp <= xp).map(b =>
    <span key={b.xp} className="text-sm font-semibold py-2 px-3 bg-amber-100 text-amber-900 rounded-xl">{b.icon} {b.name}</span>
  )}</div>;
}

export function DailyMissions() {
  const { user, refreshAuth } = useAuth();
  const [goals, setGoals] = useState<Mission[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch("/api/missions", { signal: controller.signal });
        if (res.ok) setGoals(await res.json());
      } catch { /* Offline retains the last known goals. */ }
    }
    void load();
    window.addEventListener("focus", load);
    return () => {
      controller.abort();
      window.removeEventListener("focus", load);
    };
  }, [user]);
  async function collect(id: string) {
    setSaving(true);
    try {
      const res = await fetch("/api/missions", { method: "POST", body: JSON.stringify({ id }) });
      if (!res.ok) throw new Error();
      const { added } = await res.json();
      setMessage(added ? "+" + added + " coins" : "Already collected");
      await refreshAuth();
    } catch { setMessage("Reconnect to collect"); }
    finally { setSaving(false); }
  }
  if (!goals.length) return null;
  return <section className="rounded-3xl bg-indigo-950 text-white p-4 sm:p-5">
    <h2 className="flex gap-2 items-center font-bold mb-3"><Target size={20}/>Daily missions
      <span aria-live="polite" className="ml-auto text-sm text-amber-200">{message}</span></h2>
    {goals.map(m => <div className="flex items-center justify-between gap-2 min-h-14 text-sm border-t border-white/15" key={m.id}>
      {m.name}
      {m.claimed ? <span className="flex gap-1 items-center text-teal-200"><Check size={18}/>Collected</span> :
        <button disabled={!m.ready || saving} className="min-h-11 flex gap-2 items-center rounded-xl shrink-0 bg-amber-200 text-amber-950 font-bold px-3 disabled:bg-transparent disabled:text-amber-200" onClick={() => collect(m.id)}>
          {m.ready && "Claim"}<Coins size={16}/>+{m.coins}
        </button>}
    </div>)}
  </section>;
}
