import { Session } from "@/models/Session";
import { QuestionLog } from "@/models/QuestionLog";
import { Student } from "@/models/Student";
import connectToDatabase from "@/lib/db";

export async function progressReport(teacherId: string, studentId: string, days: 7 | 30) {
  await connectToDatabase();
  if (!/^[0-9a-f]{24}$/.test(studentId)) return null;
  const student = await Student.findOne({ _id: studentId, teacherId }).select("name lifetimePoints").lean();
  if (!student) return null;
  const today = new Date();
  today.setUTCHours(0,0,0,0);
  const start = new Date(today.getTime() - (days - 1) * 86400000);
  const finish = new Date(today.getTime() + 86400000);
  const ids = await Session.distinct("_id", { teacherId, studentId });
  const logs = await QuestionLog.find({
    sessionId: { $in: ids },
    $or: [{ date: { $gte: start, $lt: finish } }, { date: null, createdAt: { $gte: start, $lt: finish } }]
  }).select("date createdAt points logType isCorrect description").lean();
  const scores = Array.from({ length: days }, () => 0);
  const active = new Set<number>();
  let questions = 0, correct = 0;
  for (const log of logs) {
    const date = log.date || log.createdAt;
    if (!date) continue;
    const i = Math.floor((date.getTime() - start.getTime()) / 86400000);
    active.add(i);
    if (log.logType !== "deduction") scores[i] += log.points;
    if (log.logType === "question" || /^(Class rocket|Quick quiz|Mystery picture) · /.test(log.description ?? "")) {
      questions++;
      if (log.isCorrect) correct++;
    }
  }
  return {
    name: student.name, from: start.toISOString().slice(0,10), to: today.toISOString().slice(0,10),
    scores, activeDays: active.size, questions, correct, earned: scores.reduce((sum,n)=>sum+n,0)
  };
}
