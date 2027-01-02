import { mayUsePro } from "@/lib/academy";
import { NextResponse } from "next/server";
import { getSession, getTeacherId } from "@/lib/auth-helpers";
import connectToDatabase from "@/lib/db";
import { games } from "@/lib/rounds";
import { currentRound, rooms, visibleRound, type Room } from "@/lib/round-store";
import { Student } from "@/models/Student";
import { Session } from "@/models/Session";
import { QuestionLog } from "@/models/QuestionLog";
import { updateStudentPoints } from "@/lib/points";

const fail = (error: string, status = 409) => NextResponse.json({ error }, { status });

export async function GET() {
  const id = await getTeacherId(true);
  if (!id) return fail("Sign in", 403);
  await connectToDatabase();
  return NextResponse.json(await currentRound(id));
}

export async function POST(req: Request) {
  const actor = await getSession();
  const teacherId = actor?.teacherId;
  if (!teacherId) return fail("Sign in", 403);
  const { action, id, game, prompt, options, correct, roster, answer } = await req.json();
  const db = await connectToDatabase();
  const filter = { _id: teacherId, id, until: { $gt: new Date() } };
  if (action !== "start" && typeof id !== "string") return fail("Missing round", 400);
  if (actor.role === "student" && actor.id && action === "answer") {
    const studentId = actor.id;
    return db.connection.transaction(async tx => {
      const room = await rooms().findOne(filter, { session: tx });
      if (!room || !room.roster.includes(studentId) || room.revealed) return fail("Round closed");
      if (!Number.isInteger(answer) || !room.options[answer]) return fail("Choose an answer", 400);
      if (room.answers[studentId] !== undefined) return NextResponse.json(visibleRound(room, studentId));
      const student = await Student.findOne({ _id: studentId, teacherId }).select("lastAnswer pointsBalance dailyPoints weeklyPoints lifetimePoints lastDailyReset lastWeeklyReset");
      if (!student) return fail("Sign in", 403);
      const points = room.correct === answer ? 25 : 0;
      student.lastAnswer = new Date();
      updateStudentPoints(student, points);
      await student.save();
      const session = await Session.findOneAndUpdate({ teacherId, studentId, isCompleted: false },
        { $inc: { finalScore: points } }, { upsert: true, returnDocument: "after" });
      await QuestionLog.create({ teacherId, sessionId: session._id, logType: "bonus", description: gameLabel(room),
        isCorrect: points > 0, points, date: new Date() });
      room.answers[studentId] = answer;
      await rooms().updateOne(filter, { $set: { ["answers." + studentId]: answer } }, { session: tx });
      return NextResponse.json(visibleRound(room, studentId));
    });
  }
  if (actor.role !== "teacher") return fail("Teacher only", 403);
  if (action === "start") {
    if (game !== "Quick quiz" && !await mayUsePro(teacherId)) return fail("Choose Quick quiz or upgrade in Plans", 403);
    if (!games.includes(game) || typeof prompt !== "string" || !prompt.trim() || prompt.length > 180 ||
      !Array.isArray(options) || options.length < 2 || options.length > 4 ||
      !options.every(v => typeof v === "string" && v.trim() && v.length <= 70) ||
      new Set(options).size !== options.length || !Number.isInteger(correct) || !options[correct] ||
      !Array.isArray(roster) || !roster.length || roster.length > 200 ||
      !roster.every(v => typeof v === "string" && /^[a-f0-9]{24}$/.test(v))) return fail("Check question and students", 400);
    if (await Student.countDocuments({ teacherId, _id: { $in: roster } }) !== roster.length) return fail("Refresh students");
    const round: Room = { _id: teacherId, id: crypto.randomUUID(), game, prompt, options, correct, roster, answers: {},
      revealed: false, until: new Date(Date.now() + 30 * 60000) };
    try {
      await rooms().replaceOne({ _id: teacherId, until: { $lte: new Date() } }, round, { upsert: true });
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === 11000) return fail("A round is already active");
      throw error;
    }
    return NextResponse.json(visibleRound(round));
  }
  if (action === "end") {
    await rooms().deleteOne(filter);
    return NextResponse.json(null);
  }
  if (action === "reveal") {
    const room = await rooms().findOneAndUpdate(filter, { $set: { revealed: true } }, { returnDocument: "after" });
    if (room) return NextResponse.json(visibleRound(room));
  }
  return fail("Round closed");
}

function gameLabel(room: Room) {
  return room.game + " · " + room.prompt;
}
