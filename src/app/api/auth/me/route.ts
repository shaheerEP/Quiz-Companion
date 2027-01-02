import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helpers";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { updateStudentPoints } from "@/lib/points";

export async function GET() {
  try {
    const session = await getSession();
    if (!session) return NextResponse.json(null);
    if (session.role === "student") {
      await connectToDatabase();
      const student = await Student.findOne({ _id: session.id, teacherId: session.teacherId }).select("-password -worldBlocks -customProducts -notes -notesText -tasks");
      if (!student) return NextResponse.json(null);
      {
        const prevDaily = student.lastDailyReset;
        const prevWeekly = student.lastWeeklyReset;
        updateStudentPoints(student, 0);
        if (student.lastDailyReset !== prevDaily || student.lastWeeklyReset !== prevWeekly) {
          await student.save();
        }
      }
      const studentData = student?.toObject ? student.toObject() : student;
      const res = NextResponse.json({ ...session, student: studentData });
      res.headers.set("Cache-Control", "private, no-cache");
      return res;
    }
    const res = NextResponse.json(session);
    res.headers.set("Cache-Control", "private, no-cache");
    return res;
  } catch {
    return NextResponse.json(null);
  }
}
