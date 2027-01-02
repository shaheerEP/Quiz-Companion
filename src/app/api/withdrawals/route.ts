import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { WithdrawalLog } from "@/models/WithdrawalLog";
import { getSession, getTeacherId } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  try {
    const teacherId = await getTeacherId(true);
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    const { studentId, pointsDeducted, rewardDescription } = await req.json();

    if (!studentId || !pointsDeducted || !rewardDescription) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const db = await connectToDatabase();
    return await db.connection.transaction(async () => {
      if (!Number.isSafeInteger(pointsDeducted) || pointsDeducted <= 0) return new NextResponse(null, { status: 400 });
      const student = await Student.findOne({ _id: studentId, teacherId });
      if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

      if (student.pointsBalance < pointsDeducted) {
        return NextResponse.json({ error: "Insufficient points balance" }, { status: 400 });
      }

      // Deduct points
      student.pointsBalance -= pointsDeducted;
      await student.save();

      // Log withdrawal
      const withdrawal = await WithdrawalLog.create({
        studentId,
        teacherId,
        pointsDeducted,
        rewardDescription
      });

      return NextResponse.json(withdrawal, { status: 201 });
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to process withdrawal", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const actor = await getSession();
    const teacherId = actor?.teacherId;
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const studentId = actor.role === "student" ? actor.id : searchParams.get("studentId");

    await connectToDatabase();
    const query: Record<string, unknown> = { teacherId };
    if (studentId) query.studentId = studentId;
    const logs = await WithdrawalLog.find(query).sort({ date: -1 }).limit(50).lean();
    const res = NextResponse.json(logs);
    res.headers.set("Cache-Control", "private, max-age=10, stale-while-revalidate=30");
    return res;
  } catch {
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}
