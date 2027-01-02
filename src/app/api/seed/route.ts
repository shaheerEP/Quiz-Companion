import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { Session } from "@/models/Session";
import { QuestionLog } from "@/models/QuestionLog";

export async function POST() {
  if (process.env.NODE_ENV !== "development" || process.env.ALLOW_LOCAL_SEED !== "yes" || process.env.MONGODB_URI) return new NextResponse(null, { status: 404 });
  try {
    await connectToDatabase();

    // Clear existing
    await Student.deleteMany({});
    await Session.deleteMany({});
    await QuestionLog.deleteMany({});

    // Seed new
    await Student.create([
      { name: "Alex" },
      { name: "Jordan" },
      { name: "Sam" }
    ]);

    return NextResponse.json({ message: "Database seeded successfully" });
  } catch {
    return NextResponse.json({ error: "Failed to seed database" }, { status: 500 });
  }
}
