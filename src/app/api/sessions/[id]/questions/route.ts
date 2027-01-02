import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Session } from "@/models/Session";
import { QuestionLog } from "@/models/QuestionLog";
import { Student } from "@/models/Student";
import { Settings } from "@/models/Settings";
import { getSession, getTeacherId } from "@/lib/auth-helpers";
import { updateStudentPoints } from "@/lib/points";

export async function POST(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const teacherId = await getTeacherId(true);
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { id } = await context.params;
    const sessionId = id;
    const { questionNumber, responseTime, starsAwarded, points, isCorrect, compliment } = await req.json();

    if (!sessionId || questionNumber === undefined || responseTime === undefined) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await connectToDatabase();
    return await db.connection.transaction(async () => {
      const session = await Session.findOne({ _id: sessionId, teacherId });
      if (!session) return NextResponse.json({ error: "Session not found" }, { status: 404 });

      if (session.isCompleted || questionNumber !== session.totalQuestions + 1) return NextResponse.json({ error: "Score already recorded" }, { status: 409 });
      if (!Number.isSafeInteger(points) || points < 0) return NextResponse.json({ error: "Invalid points" }, { status: 400 });
      const newQuestionLog = await QuestionLog.create({
        sessionId,
        teacherId,
        questionNumber,
        responseTime,
        starsAwarded: isCorrect ? starsAwarded : 0,
        points: isCorrect ? points : 0,
        isCorrect
      });

      const newTotalQuestions = session.totalQuestions + 1;
      const actualPoints = isCorrect ? points : 0;
      const newFinalScore = session.finalScore + actualPoints;
      const currentTotalTime = session.averageSpeed * session.totalQuestions;
      const newAverageSpeed = (currentTotalTime + responseTime) / newTotalQuestions;

      session.totalQuestions = newTotalQuestions;
      session.finalScore = newFinalScore;
      session.averageSpeed = newAverageSpeed;
      session.isTimerRunning = false;
      session.currentTimerStartTime = undefined;
      session.stoppedByStudent = false;
      session.studentStopTime = undefined;
      session.lastQuestionResult = {
        points: actualPoints,
        responseTime,
        isCorrect,
        stars: isCorrect ? starsAwarded : 0,
        compliment: isCorrect ? (compliment || '') : 'Incorrect!'
      };

      // Check if the session has reached the finale question count threshold to mark it completed
      const config = await Settings.findOne({ key: "config", teacherId }).select("value.badgeThresholds").lean();
      const finaleQuestionCount = config?.value?.badgeThresholds?.finaleQuestionCount || 5;
      if (newTotalQuestions >= finaleQuestionCount) {
        session.isCompleted = true;
      }

      await session.save();

      const student = await Student.findOne({ _id: session.studentId, teacherId }).select("dailyPoints weeklyPoints lifetimePoints pointsBalance lastDailyReset lastWeeklyReset lastAnswer");
      if (!student) throw new Error("Student unavailable");
      student.lastAnswer = new Date();
      updateStudentPoints(student, actualPoints);
      await student.save();

      return NextResponse.json(newQuestionLog, { status: 201 });
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to log question", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}

export async function GET(req: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const actor = await getSession();
    const teacherId = actor?.teacherId;
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { id } = await context.params;
    await connectToDatabase();
    if (actor.role === "student" && !await Session.exists({ _id: id, teacherId, studentId: actor.id })) return new NextResponse(null, { status: 403 });
    const questions = await QuestionLog.find({ sessionId: id, teacherId }).sort({ questionNumber: 1 }).lean();
    return NextResponse.json(questions);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch questions", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}
