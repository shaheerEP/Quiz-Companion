import { currentRound } from "@/lib/round-store";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Session } from "@/models/Session";
import { Student } from "@/models/Student";
import { getSession, getTeacherId } from "@/lib/auth-helpers";

export async function GET(req: Request) {
  try {
    const actor = await getSession();
    const teacherId = actor?.teacherId;
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { searchParams } = new URL(req.url);
    const studentId = actor.role === "student" ? actor.id : searchParams.get("studentId");
    const activeOnly = searchParams.get("activeOnly") === "true";
    await connectToDatabase();

    const query: Record<string, unknown> = { teacherId };
    if (studentId) query.studentId = studentId;

    if (activeOnly) {
      query.isCompleted = false;
      const activeSession = await Session.findOne(query).lean();
      if (actor.role === "student" && actor.id && searchParams.has("round")) {
        const round = await currentRound(teacherId, actor.id);
        return NextResponse.json({ activeSession, round }, { headers: { "Cache-Control": "private, no-store" } });
      }
      const res = NextResponse.json(activeSession ? [activeSession] : []);
      res.headers.set("Cache-Control", "private, no-cache");
      return res;
    }

    const sessions = await Session.find(query).sort({ date: -1 }).limit(30).lean();
    return NextResponse.json(sessions);
  } catch {
    return NextResponse.json({ error: "Failed to fetch sessions" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const teacherId = await getTeacherId(true);
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { studentId } = await req.json();
    if (!studentId) return NextResponse.json({ error: "studentId is required" }, { status: 400 });

    await connectToDatabase();

    if (typeof studentId !== "string" || !await Student.exists({ _id: studentId, teacherId })) return new NextResponse(null, { status: 404 });
    // Mark previous incomplete sessions as completed
    await Session.updateMany(
      { studentId, teacherId, isCompleted: false },
      { $set: { isCompleted: true } }
    );

    const newSession = await Session.create({ studentId, teacherId });

    // Increment totalSessions for the student
    await Student.findOneAndUpdate({ _id: studentId, teacherId }, { $inc: { totalSessions: 1 } });

    return NextResponse.json(newSession, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to create session" }, { status: 500 });
  }
}
