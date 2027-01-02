"use client";
import { useState } from "react";
import { CalendarCheck, CheckCheck, Link2, Printer, Zap } from "lucide-react";
import type { progressReport } from "@/lib/report";

type Report = NonNullable<Awaited<ReturnType<typeof progressReport>>>;

export default function LearningReport({ report, studentId }: {report: Report; studentId?: string}) {
  const [link,setLink] = useState("");
  const [status,setStatus] = useState("");
  const max = Math.max(1,...report.scores);
  async function share() {
    try {
      const result = await fetch("/api/auth/magic", {method:"POST", body:JSON.stringify({ id:studentId,purpose:"report" })});
      if (!result.ok) throw new Error();
      const {token}=await result.json();
      const path = location.origin + "/report/" + token + "?days=" + report.scores.length;
      try {
        await navigator.clipboard.writeText(path);
        setStatus("Parent link copied · Valid for 7 days");
      } catch {
        setLink(path);
        setStatus("Copy this link · Valid for 7 days");
      }
    } catch { setStatus("Could not create link"); }
  }
  return <article className="rounded-3xl bg-white dark:bg-gray-900 shadow-sm p-5 sm:p-8 space-y-6 print:text-black print:bg-white">
    <div className="flex justify-between flex-wrap items-center gap-3">
      <h1 className="text-2xl font-bold break-words">{report.name}</h1>
      <span className="text-sm">{report.from} – {report.to}</span>
    </div>
    <div className="grid grid-cols-3 gap-2 text-sm font-semibold">
      <div><Zap className="text-amber-500 mb-2"/>Earned<b className="block text-xl">{report.earned} XP</b></div>
      <div><CheckCheck className="text-teal-600 mb-2"/>Correct<b className="block text-xl">{report.questions ? report.correct+" / "+report.questions : "—"}</b></div>
      <div><CalendarCheck className="text-indigo-500 mb-2"/>Active days<b className="block text-xl">{report.activeDays}</b></div>
    </div>
    <div>
      <h2 className="font-bold text-sm">Daily XP · UTC</h2>
      <div className="flex items-end h-40 gap-1 sm:gap-2 mt-4">
        {report.scores.map((value,i)=>{
          const date = new Date(Date.parse(report.from)+i*86400000).toISOString().slice(0,10);
          return <div className="flex-1 min-w-0 flex flex-col justify-end h-full items-center" key={date} title={date+" · "+value+" XP"}>
            <span className="sr-only">{date} · {value} XP</span>
            {report.scores.length===7 && <span className="text-xs mb-1">{value}</span>}
            <span className="w-full rounded-t-md bg-indigo-500 print:print-color-adjust-exact" style={{height:Math.max(1,value/max*110)}}/>
            <span className="text-xs mt-1 h-4">{(i%5===0 || report.scores.length===7) && date.slice(8)}</span>
          </div>;
        })}
      </div>
    </div>
    <div className="print:hidden flex gap-3 flex-wrap">
      {studentId && <button className="bg-indigo-600 text-white px-4 rounded-xl min-h-12 flex items-center gap-2" onClick={share}><Link2 size={18}/>Parent link</button>}
      <button className="flex items-center gap-2 min-h-12 px-3" onClick={()=>window.print()}><Printer size={18}/>Print</button>
      {link && <input readOnly className="w-full p-2" aria-label="Parent link" value={link} onFocus={e=>e.target.select()}/>}
      <span className="w-full text-sm" role="status">{status}</span>
    </div>
  </article>;
}
