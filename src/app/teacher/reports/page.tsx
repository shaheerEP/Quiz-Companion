import { mayUsePro } from "@/lib/academy";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getTeacherId } from "@/lib/auth-helpers";
import { progressReport } from "@/lib/report";
import { Student } from "@/models/Student";
import connectToDatabase from "@/lib/db";
import LearningReport from "@/components/LearningReport";
import Navbar from "@/components/Navbar";

export default async function Reports({searchParams}: {searchParams:Promise<{student?:string;days?:string}>}) {
  const teacherId=await getTeacherId(true);
  if(!teacherId) redirect("/login");
  if (!await mayUsePro(teacherId)) redirect("/teacher/plans");
  await connectToDatabase();
  const students=await Student.find({teacherId}).select("name").sort({name:1}).lean();
  const query=await searchParams;
  const id=query.student || students[0]?._id.toString();
  const days=query.days==="30"?30:7;
  const report=id && await progressReport(teacherId,id,days);
  return <>
    <div className="print:hidden"><Navbar/></div>
    <main className="max-w-3xl w-full mx-auto p-4 space-y-5">
      <form className="flex items-center gap-2 flex-wrap print:hidden">
        <Link href="/teacher" className="font-semibold py-3">← Class</Link>
        <select name="student" aria-label="Student" className="min-w-0 flex-1 p-3 bg-white dark:bg-gray-900 rounded-xl" defaultValue={id}>
          {students.map(s=><option value={String(s._id)} key={String(s._id)}>{s.name}</option>)}
        </select>
        <select name="days" aria-label="Period" defaultValue={days} className="p-3 rounded-xl bg-white dark:bg-gray-900">
          <option value={7}>7 days</option><option value={30}>30 days</option>
        </select>
        <button className="bg-indigo-600 text-white rounded-xl px-4 py-3">View</button>
      </form>
      {report ? <LearningReport report={report} key={String(id)+days} studentId={id}/> : <Link href="/settings">Add a student</Link>}
    </main>
  </>;
}
