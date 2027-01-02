import { NextResponse } from "next/server";
import { startSession } from "@/lib/auth-helpers";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { Teacher } from "@/models/Teacher";

export async function POST(req: Request) {
  try {
    const { username, password, role, teacherUsername } = await req.json();
    if (typeof password !== "string" || !password || (role !== "admin" && typeof username !== "string")) return new NextResponse(null, { status: 400 });
    await connectToDatabase();

    if (role === "admin") {
      const adminPassword = process.env.SUPER_ADMIN_PASSWORD;
      if (adminPassword && password === adminPassword) {
        const sessionData = { role: "admin" };
        await startSession(sessionData);
        return NextResponse.json({ success: true, role: "admin" });
      } else {
        return NextResponse.json({ error: "Invalid admin password" }, { status: 401 });
      }
    } else if (role === "teacher") {
      const teacher = await Teacher.findOne({ username });
      if (teacher && teacher.password === password) {
        const sessionData = { role: "teacher", teacherId: teacher._id.toString(), username: teacher.username };
        await startSession(sessionData);
        return NextResponse.json({ success: true, role: "teacher" });
      } else {
        return NextResponse.json({ error: "Invalid teacher username or password" }, { status: 401 });
      }
    } else if (role === "student") {
      if (typeof teacherUsername !== "string" || !teacherUsername) return NextResponse.json({ error: "Teacher username is required" }, { status: 400 });
      const teacher = await Teacher.findOne({ username: teacherUsername });
      if (!teacher) return NextResponse.json({ error: "Teacher not found" }, { status: 404 });

      const student = await Student.findOne({ name: username, teacherId: teacher._id });
      if (!student || student.password !== password) {
        return NextResponse.json({ error: "Invalid student name or password" }, { status: 401 });
      }
      const sessionData = { role: "student", id: student._id.toString(), name: student.name, teacherId: teacher._id.toString() };
      await startSession(sessionData);
      return NextResponse.json({ success: true, role: "student" });
    }

    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: "Login failed", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}
