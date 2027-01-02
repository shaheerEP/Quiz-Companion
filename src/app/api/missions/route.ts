import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helpers";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { missions } from "@/lib/missions";

async function daily(request?: Request) {
  const actor = await getSession();
  if (actor?.role !== "student") return new NextResponse(null, { status: 403 });
  const claim = request ? (await request.json()).id : null;
  await connectToDatabase();
  const owner = { _id: actor.id, teacherId: actor.teacherId };
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const today = start.getTime();
  const student = await Student.findOne(owner).select("lastAnswer lastDailyReset tasks.lastCompletedAt dailyPoints dailyPrizes").lean();
  if (!student) return new NextResponse(null, { status: 404 });
  const eligible = [
    !!student.lastAnswer && student.lastAnswer >= start,
    !!student.tasks?.some(t => t.lastCompletedAt && new Date(t.lastCompletedAt) >= start),
    !!student.lastDailyReset && student.lastDailyReset >= start && (student.dailyPoints || 0) >= 100,
  ];
  const completed = missions.map((mission, index) => ({
    ...mission, ready: eligible[index], claimed: student.dailyPrizes?.[mission.id] === today
  }));
  if (!request) return NextResponse.json(completed);
  const reward = completed.find(m => m.id === claim && m.ready);
  if (!reward) return new NextResponse(null, { status: 409 });
  const key = "dailyPrizes." + reward.id;
  const result = await Student.updateOne({ ...owner, [key]: { $ne: today } },
    { $set: { [key]: today }, $inc: { pointsBalance: reward.coins } });
  return NextResponse.json({ added: result.modifiedCount ? reward.coins : 0 });
}

export async function GET() { return daily(); }
export async function POST(request: Request) { return daily(request); }
