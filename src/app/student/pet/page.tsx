"use client";
import type * as D from "@/lib/dashboard-types";
import { scheduleLoad, useOnlineStatus } from "@/lib/client-events";

import { useCallback, useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import Adventure from "./Adventure";
import PetScene from "./PetScene";
import { useRef } from "react";
import { Pencil, Coins, Camera, PawPrint, Store, Backpack, Check, ArrowLeft } from "lucide-react";
import { PET_TYPES, SHOP_ITEMS, LEVELS } from "@/lib/pets";
import Link from "next/link";
import "./pet.css";

const actions = [["Hug","💗"],["Snack","🍓"],["Wash","🫧"],["Sleep","🌙"],["Fetch","⚽"],["Explore","🦋"]];
const sequence = ["🍓", "🫧", "⚽", "💗"];
function randomSteps(length: number) {
  return Array.from({ length }, () => sequence[Math.floor(Math.random()*sequence.length)]);
}

export default function PetDashboard() {
  const { user } = useAuth();
  const online = useOnlineStatus();
  const [student, setStudent] = useState<D.Student | null>(null);
  const [tab, setTab] = useState("Play");
  const [trick, setTrick] = useState("");
  const [effect, setEffect] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [steps, setSteps] = useState<string[]>([]);
  const [index, setIndex] = useState(-1);
  const [turn, setTurn] = useState(0);
  const request = useRef(0);
  const picture = useRef<HTMLDivElement>(null);
  const load = useCallback(async () => {
    if (!user?.id || document.hidden || busy || !navigator.onLine) return;
    const id = ++request.current;
    try {
      const res = await fetch("/api/pet");
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (id === request.current) setStudent(data);
    } catch { setNotice("Reconnect to load your pet"); }
  }, [user?.id, busy]);
  useEffect(() => {
    const cancel = scheduleLoad(load);
    const interval = setInterval(load, 30000);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("online", load);
    return () => {
      cancel();
      clearInterval(interval);
      document.removeEventListener("visibilitychange", load);
      window.removeEventListener("online", load);
    };
  }, [load]);
  useEffect(() => {
    if (!steps.length || index !== -1) return;
    const timer = setTimeout(() => setIndex(0), 1100 * steps.length);
    return () => clearTimeout(timer);
  }, [steps, index]);
  function play(action: string) {
    setTrick(action);
    setEffect(n => n + 1);
    setNotice("");
  }
  async function change(action: string, item: string) {
    if (busy || !item.trim()) return;
    ++request.current;
    setBusy(true);
    try {
      const res = await fetch("/api/pet", { method: "POST", body: JSON.stringify({ action, item }) });
      const data = await res.json();
      if (!res.ok) return setNotice(data.error || "Try again");
      setStudent(data);
      play("Dance");
      if (action === "buy") { setTab("Bag"); setNotice("Added to your bag"); }
    } catch { setNotice("Reconnect and try again"); }
    finally { setBusy(false); }
  }
  function guess(icon: string) {
    if (steps[index] !== icon) { setIndex(-1); setNotice("Watch again"); return; }
    if (index + 1 === steps.length) {
      play("Dance");
      setTurn(t => t + 1);
      setNotice("Perfect! Round " + (turn + 1) + " complete");
      setSteps([]);
      setIndex(-1);
    } else setIndex(i => i+1);
  }
  function photo() {
    const svg = picture.current?.querySelector("svg");
    if (!svg) return;
    const copy = svg.cloneNode(true) as SVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    const link = document.createElement("a");
    link.href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(copy.outerHTML);
    link.download = "my-pet.svg";
    link.click();
  }
  const pet = student?.pet;
  const level = pet?.level || 1;
  const next = LEVELS[level];
  const xp = student?.lifetimePoints ?? 0;
  const balance = student?.pointsBalance ?? 0;
  return <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
    <Navbar/>
    <main className="mx-auto max-w-5xl p-4 sm:p-7 space-y-4">
      <header className="flex items-center justify-between gap-2">
        <Link href="/student" className="flex gap-2 items-center min-h-12 font-bold"><ArrowLeft size={19}/>Home</Link>
        <h1 className="font-bold text-xl">My Pet</h1>
        <span className="flex gap-1.5 items-center font-bold rounded-full bg-amber-100 text-amber-900 px-3 py-2"><Coins size={18}/>{balance}</span>
      </header>
      {!student ? <p role="status">{notice || (!online ? "Connect to play" : "Loading…")}</p> :
      student.isClassTime ? <Link href="/student" className="block rounded-2xl p-6 text-center bg-indigo-600 text-white">Class time · Return to lesson</Link> :
      !pet?.type ? <section><h2 className="font-bold text-center text-xl my-6">Choose a friend</h2>
        <div className="grid sm:grid-cols-3 gap-4">{Object.entries(PET_TYPES).map(([id,def])=>
          <button key={id} disabled={busy} onClick={()=>change("adopt",id)} className="rounded-3xl bg-indigo-600 text-white overflow-hidden hover:ring-4 ring-indigo-300">
            <PetScene type={id} name={def.name} trick="" level={1}/>
            <span className="block py-4 font-bold">Adopt {def.name}</span>
          </button>)}</div><p role="status">{notice}</p></section> :
      <div className="grid md:grid-cols-2 gap-5 items-start">
        <section className="shadow-sm border border-slate-200 dark:border-slate-700 rounded-3xl bg-white dark:bg-slate-900 p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <button onClick={()=>change("rename",prompt("Pet name",pet.name)?.trim() || "")} className="flex items-center gap-2 font-bold text-lg min-h-11 min-w-0"><span className="truncate">{pet.name}</span><Pencil size={15}/></button>
            <button aria-label="Save pet picture" onClick={photo} className="p-3"><Camera size={20}/></button>
          </div>
          <div ref={picture} className="rounded-2xl overflow-hidden"><PetScene key={effect} type={pet.type} name={pet.name} hat={pet.equippedHat} room={pet.equippedEnvironment} level={level} trick={trick}/></div>
          <div className="flex justify-between mt-4 text-sm font-semibold"><span>Level {level}</span><span>{next ? xp + " / " + next : xp} XP</span></div>
          <progress className="w-full h-3 accent-teal-500" value={xp} max={next || xp || 1} aria-label="Pet level"/>
          <p className="text-center text-sm font-semibold mt-1" role="status">{notice || (trick === "Sleep" ? "Sweet dreams" : "")}</p>
        </section>
        <section className="space-y-4">
          <div className="flex gap-1 p-1 bg-white dark:bg-slate-900 rounded-2xl">
            {["Play","Shop","Bag"].map((label,i)=>{
              const Icon = [PawPrint,Store,Backpack][i];
              return <button className="flex-1 flex items-center gap-2 justify-center text-sm font-bold py-3 aria-pressed:bg-indigo-600 aria-pressed:text-white rounded-xl" aria-pressed={tab===label} key={label} onClick={()=>{setTab(label);setNotice("");setSteps([]);setIndex(-1)}}><Icon size={18}/>{label}</button>;
            })}
          </div>
          {tab==="Play" ? <>
            {trick==="Explore" && <Adventure studentId={student._id} level={level} name={pet.name} onClose={()=>play("Dance")}/>}
            <div className="grid grid-cols-3 gap-3">
              {actions.map(([action,icon])=><button key={action} onClick={()=>play(action)} className="rounded-2xl p-3 font-semibold text-sm bg-white shadow-sm dark:bg-slate-800 hover:ring-2 ring-indigo-400"><span className="block text-3xl mb-2">{icon}</span>{action}</button>)}
            </div>
            <div className="p-4 rounded-2xl bg-indigo-950 text-white text-center">
              {!steps.length ? <button className="font-bold min-h-12 w-full" onClick={()=>{setNotice("");setSteps(randomSteps(Math.min(6,3+turn)))}}>✨ Memory dance · Play</button> :
              index < 0 ? <div role="status">Remember<div className="mt-2 tracking-widest text-2xl">{steps.join(" ")}</div></div> :
              <><span>Repeat · {index + 1}/{steps.length}</span><div className="flex justify-center gap-2 mt-2">{sequence.map(icon=><button key={icon} onClick={()=>guess(icon)} className="bg-white/15 rounded-xl size-12 text-2xl">{icon}</button>)}</div></>}
            </div>
          </> : <div className="grid grid-cols-2 gap-3">
            {tab==="Bag" && !student.inventory.length && <button onClick={()=>setTab("Shop")} className="col-span-2 py-6 font-bold">Visit shop →</button>}
            {SHOP_ITEMS.filter(item=>tab==="Shop" || student.inventory.includes(item.id)).map(item=>{
              const owned=student.inventory.includes(item.id);
              const using=pet.equippedHat===item.id || pet.equippedEnvironment===item.id;
              return <button key={item.id} disabled={busy || (!owned && balance<item.price)} onClick={()=>change(owned?"equip":"buy",item.id)} className="bg-white dark:bg-slate-800 p-4 rounded-2xl font-semibold text-sm shadow-sm disabled:opacity-70">
                <span className="block text-4xl mb-2">{item.icon}</span>{item.name}
                <span className="flex items-center justify-center gap-1 mt-2 text-indigo-600 dark:text-indigo-300">
                  {using ? <><Check size={16}/>Remove</> : owned ? "Use" : <><Coins size={16}/>{balance<item.price ? item.price : "Buy · "+item.price}</>}
                </span>
              </button>;
            })}
          </div>}
        </section>
      </div>}
    </main>
  </div>;
}
