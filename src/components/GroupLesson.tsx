"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Users, Rocket, Play, Square, Eye } from "lucide-react";
import { games, type Round } from "@/lib/rounds";
import type { Student } from "@/lib/dashboard-types";
import { useAuth } from "@/context/AuthContext";

const panel = "bg-white dark:bg-gray-900 rounded-3xl border border-slate-200 dark:border-gray-800 p-4 sm:p-6 space-y-4 w-full";
const action = "min-h-12 inline-flex items-center justify-center gap-2 bg-indigo-600 text-white disabled:opacity-50 font-semibold px-5 rounded-2xl";
const input = "min-w-0 flex-1 p-3 bg-slate-100 dark:bg-slate-800 rounded-xl";
async function submit(body: object) {
  const response = await fetch("/api/rounds", { method:"POST", body: JSON.stringify(body) });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result as Round | null;
}

function Board({ round }: { round: Round }) {
  const percent = Math.round(round.count * 100 / round.total);
  return <div className="bg-indigo-950 p-5 text-white rounded-2xl">
    <div className="flex justify-between gap-3 text-sm font-semibold"><span>{round.game}</span><span>{round.count} / {round.total} answered</span></div>
    {round.game === "Mystery picture" ? <div className="mx-auto relative my-4 rounded-2xl grid place-items-center w-32 h-32 bg-indigo-300 text-7xl overflow-hidden">
      {["🐳","🌋","🦜","🪐","🐼"][parseInt(round.id[0],16)%5]}
      <div className="absolute inset-0 grid grid-cols-4">{Array.from({length:16},(_,i)=><div key={i} className={round.revealed || i < Math.floor(percent*16/100) ? "" : "bg-indigo-700 border border-indigo-600"}/>)}</div>
    </div> : <div className="relative h-2 my-6 rounded-full bg-white/20">
      <div className="h-full bg-teal-300 rounded-full transition-all" style={{width:percent+"%"}}/>
      {round.game==="Class rocket" && <Rocket className="absolute size-7 -top-2.5 rotate-45 transition-all" style={{left:"calc(" + percent + "% - " + percent*0.28 + "px)"}}/>}
    </div>}
    <h2 className="font-bold text-xl break-words">{round.prompt}</h2>
  </div>;
}

export function StudentRound({ round }: {round: Round}) {
  const {refreshAuth} = useAuth();
  const [choice,setChoice] = useState(round.answer);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const answer = round.answer ?? choice;
  async function pick(index: number) {
    setBusy(true);
    try {
      const result = await submit({ action:"answer",id:round.id,answer:index });
      setChoice(result?.answer);
      setError("");
      await refreshAuth();
    } catch { setError("Check the round and try again"); }
    finally { setBusy(false); }
  }
  return <section className={panel}>
    <Board round={round}/>
    <div className="grid grid-cols-2 gap-2">
      {round.options.map((v,i)=><button disabled={busy || answer!==undefined || round.revealed} onClick={()=>pick(i)} key={i}
        className={"p-3 rounded-xl font-semibold break-words " + (round.correct===i?"bg-emerald-700 text-white":answer===i?"bg-indigo-600 text-white":"bg-slate-100 dark:bg-slate-800")}>
        {round.correct===i && "✓ "}{v}
      </button>)}
    </div>
    <p role="status" className="font-semibold text-center">{round.revealed ? answer===round.correct ? "Correct · +25 XP" : "Answer · "+round.options[round.correct!] : answer!==undefined ? "Answer sent" : error}</p>
  </section>;
}

export function GroupLesson({ students }: { students: Student[] }) {
  const [round,setRound] = useState<Round | null>(null);
  const [game,setGame] = useState<string>(games[0]);
  const [prompt,setPrompt] = useState("");
  const [choices,setChoices] = useState(["","","",""]);
  const [correct,setCorrect] = useState(0);
  const [omit,setOmit] = useState<string[]>([]);
  const [error,setError] = useState("");
  const [busy,setBusy] = useState(false);
  const revision = useRef(0);
  const roster = students.map(s=>s._id).filter(id=>!omit.includes(id));
  const active = Boolean(round);
  useEffect(()=>{
    let cancelled=false;
    async function sync(){
      if (document.hidden) return;
      const tick=revision.current;
      try {
        const res=await fetch("/api/rounds");
        if (!res.ok) return;
        const data = await res.json();
        if(!cancelled && tick===revision.current) setRound(data);
      } catch { /* Retry on the next sync. */ }
    }
    void sync();
    const timer=setInterval(sync,active ? 3000 : 15000);
    return ()=>{cancelled=true;clearInterval(timer)};
  },[active]);
  async function send(actionName: string){
    setBusy(true);
    revision.current++;
    try {
      const values=choices.map(v=>v.trim());
      const options=values.filter(Boolean);
      const result=await submit({action:actionName,id:round?.id,game,prompt,options,correct:options.indexOf(values[correct]),roster});
      setError("");
      setRound(result);
      if(actionName==="end"){setPrompt("");setChoices(["","","",""]);setCorrect(0)}
    } catch (e) {setError(e instanceof Error ? e.message : "Reconnect to continue")}
    finally {revision.current++;setBusy(false)}
  }
  return <div className="max-w-2xl mx-auto w-full">
    <section className={panel}>
      {round ? <>
        <Board round={round}/>
        <div className="grid grid-cols-2 gap-2">{round.options.map((v,i)=><div className={input+" break-words"} key={v}>{i===round.correct && "✓ "}{v}</div>)}</div>
        <div className="flex flex-wrap gap-2">{students.filter(s=>round.roster?.includes(s._id)).map(s=>
          <span key={s._id} className="text-sm inline-flex gap-1 items-center rounded-full bg-slate-100 dark:bg-slate-800 px-3 py-2">
            {round.answered?.includes(s._id) && <Check size={16}/>}{s.name}
          </span>)}</div>
        <div className="flex gap-2">
          {!round.revealed && <button disabled={busy} className={action} onClick={()=>send("reveal")}><Eye size={18}/>Reveal</button>}
          <button disabled={busy} className="inline-flex gap-2 items-center min-h-12 px-3 font-semibold" onClick={()=>send("end")}><Square size={18}/>End round</button>
        </div>
      </> : <>
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <h2 className="text-lg font-bold">Group game</h2>
          <select aria-label="Game" className={input} value={game} onChange={e=>setGame(e.target.value)}>{games.map(g=><option key={g}>{g}</option>)}</select>
        </div>
        <input className={input+" w-full"} placeholder="Question" aria-label="Question" maxLength={180} value={prompt} onChange={e=>setPrompt(e.target.value)}/>
        <fieldset className="space-y-2">
          <legend className="font-semibold text-sm">Select the correct answer</legend>
          {choices.map((choice,i)=><div key={i} className="flex items-center">
            <label className="grid place-items-center w-11 h-12"><input type="radio" name="correct" aria-label={"Correct option "+(i+1)} checked={correct===i} onChange={()=>setCorrect(i)} className="size-5 accent-indigo-600"/></label>
            <input className={input} maxLength={70} aria-label={"Option "+(i+1)} placeholder={"Option "+(i+1)+(i>=2?" (optional)":"")} value={choice} onChange={e=>setChoices(choices.map((v,j)=>i===j?e.target.value:v))}/>
          </div>)}
        </fieldset>
        <details><summary className="cursor-pointer py-3 font-semibold"><Users className="inline" size={18}/> Students · {roster.length}</summary>
          <button className="min-h-11 text-indigo-500" onClick={()=>setOmit(omit.length?[]:students.map(s=>s._id))}>{omit.length?"Select all":"Clear all"}</button>
          <div className="grid sm:grid-cols-2">{students.map(s=><label className="flex gap-2 items-center min-h-11" key={s._id}>
            <input type="checkbox" checked={!omit.includes(s._id)} onChange={e=>setOmit(e.target.checked?omit.filter(v=>v!==s._id):[...omit,s._id])}/>{s.name}</label>)}</div>
        </details>
        <button className={action+" w-full"} disabled={busy || !roster.length || !choices[correct].trim() || choices.filter(v=>v.trim()).length<2 || !prompt.trim()} onClick={()=>send("start")}><Play size={18}/>Start round</button>
      </>}
      {error && <p role="alert">{error}</p>}
    </section>
  </div>;
}
