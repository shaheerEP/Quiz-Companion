import { verifyToken } from "@/lib/auth-helpers";
import { progressReport } from "@/lib/report";
import LearningReport from "@/components/LearningReport";

export const dynamic = "force-dynamic";
export const metadata = { robots: { index:false, follow:false }, referrer:"no-referrer" as const };

export default async function ReportPage({params,searchParams}: {
  params:Promise<{token:string}>; searchParams:Promise<{days?:string}>
}) {
  const identity = await verifyToken("report", (await params).token);
  const days = (await searchParams).days === "30" ? 30 : 7;
  const report = identity?.teacherId && identity.id && await progressReport(identity.teacherId, identity.id, days);
  return <main className="max-w-2xl w-full mx-auto p-4 mt-8">
    <h2 className="font-bold mb-4">Quiz Companion · Progress</h2>
    {report ? <LearningReport report={report}/> : <p>Ask your teacher for a new report link.</p>}
  </main>;
}
