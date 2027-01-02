import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helpers";
import connectToDatabase from "@/lib/db";
import { Teacher } from "@/models/Teacher";

// Helper to check admin auth
async function checkAdmin() {
  return (await getSession())?.role === "admin";
}

export async function GET() {
  if (!(await checkAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    await connectToDatabase();
    // Use aggregation to join students and get student count
    const teachers = await Teacher.aggregate([
      {
        $lookup: {
          from: "students",
          localField: "_id",
          foreignField: "teacherId",
          as: "studentsList"
        }
      },
      {
        $addFields: {
          studentCount: { $size: "$studentsList" }
        }
      },
      {
        $project: {
          studentsList: 0 // We don't need the actual students
        }
      },
      { $sort: { createdAt: -1 } }
    ]);
    return NextResponse.json(teachers);
  } catch (error) {
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await checkAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { username, password } = await req.json();
    if (!username || !password) return NextResponse.json({ error: "Username and password required" }, { status: 400 });

    await connectToDatabase();
    const existing = await Teacher.findOne({ username });
    if (existing) return NextResponse.json({ error: "Username already exists" }, { status: 400 });

    const teacher = await Teacher.create({ username, password });
    return NextResponse.json(teacher, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}
