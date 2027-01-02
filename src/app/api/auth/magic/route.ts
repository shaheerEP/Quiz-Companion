import { mayUsePro } from "@/lib/academy";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { getTeacherId, issueToken, startSession, verifyToken } from "@/lib/auth-helpers";

export async function POST(req: Request) {
  const teacherId = await getTeacherId(true);
  const { id, purpose } = await req.json();
  if (!teacherId || typeof id !== "string" || !["login", "manners", "report"].includes(purpose)) {
    return NextResponse.json({ error: "Invalid link request" }, { status: 403 });
  }
  await connectToDatabase();
  if (!await Student.exists({ _id: id, teacherId })) return new NextResponse(null, { status: 404 });
  if (purpose === "report" && !await mayUsePro(teacherId)) return new NextResponse(null, {status:403});
  const days = purpose === "manners" ? 90 : 7;
  const token = await issueToken(purpose, { role: "student", id, teacherId }, days * 86400);
  return NextResponse.json({ token, days });
}

export async function GET(req: Request) {
  const identity = await verifyToken("login", new URL(req.url).searchParams.get("token"));
  if (identity) {
    await connectToDatabase();
    const student = await Student.findOne({ _id: identity.id, teacherId: identity.teacherId }).select("name").lean();
    if (student) {
      await startSession({ ...identity, name: student.name });
      return NextResponse.redirect(new URL("/student", req.url));
    }
  }
  return NextResponse.redirect(new URL("/login", req.url));
}
