import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Session } from "@/models/Session";
import { getSession } from "@/lib/auth-helpers";

export async function PUT(req: Request) {
  try {
    const actor = await getSession();
    const teacherId = actor?.teacherId;
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { sessionId, isTimerRunning, studentStopTime, stoppedByStudent, cancelled, teacherStopTime, teacherStartTime } = await req.json();
    if (!sessionId) return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });

    await connectToDatabase();
    const session = await Session.findOne({ _id: sessionId, teacherId, ...(actor.role === "student" && { studentId: actor.id }) });
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    if (actor.role === "student" && (isTimerRunning !== false || stoppedByStudent !== true || cancelled ||
        !session.isTimerRunning || !Number.isFinite(studentStopTime) || studentStopTime < 0)) {
      return new NextResponse(null, { status: 403 });
    }
    session.isTimerRunning = isTimerRunning;
    if (isTimerRunning) {
      session.currentTimerStartTime = teacherStartTime || Date.now();
      session.studentStopTime = undefined;
      session.stoppedByStudent = false;
      session.lastQuestionResult = undefined;
    } else {
      if (cancelled) {
        session.stoppedByStudent = false;
        session.studentStopTime = undefined;
        session.currentTimerStartTime = undefined;
        session.lastQuestionResult = { cancelled: true };
      } else if (stoppedByStudent !== undefined) {
        session.stoppedByStudent = stoppedByStudent;
        session.studentStopTime = studentStopTime;
      } else if (teacherStopTime !== undefined) {
        session.stoppedByStudent = false;
        session.studentStopTime = teacherStopTime;
        session.currentTimerStartTime = undefined;
      } else {
        session.currentTimerStartTime = undefined;
        session.stoppedByStudent = false;
        session.studentStopTime = undefined;
      }
    }

    await session.save();
    return NextResponse.json(session);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update timer", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const actor = await getSession();
    const teacherId = actor?.teacherId;
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const sessionId = searchParams.get("sessionId");

    if (!sessionId) return NextResponse.json({ error: "Missing sessionId" }, { status: 400 });

    await connectToDatabase();
    const session = await Session.findOne({ _id: sessionId, teacherId, ...(actor.role === "student" && { studentId: actor.id }) })
      .select("totalQuestions isTimerRunning currentTimerStartTime stoppedByStudent studentStopTime lastQuestionResult")
      .lean();
    if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

    return NextResponse.json({
      totalQuestions: session.totalQuestions,
      isTimerRunning: session.isTimerRunning,
      currentTimerStartTime: session.currentTimerStartTime,
      stoppedByStudent: session.stoppedByStudent,
      studentStopTime: session.studentStopTime,
      lastQuestionResult: session.lastQuestionResult || null
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch timer state" }, { status: 500 });
  }
}
