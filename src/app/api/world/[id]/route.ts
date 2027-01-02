import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { Settings } from "@/models/Settings";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!id) return NextResponse.json({ error: "Student ID is required" }, { status: 400 });

    await connectToDatabase();
    const student = await Student.findById(id).select("name worldBlocks landSize teacherId customProducts").lean();
    if (!student) return NextResponse.json({ error: "World not found" }, { status: 404 });

    const settings = await Settings.findOne({ key: "config", teacherId: student.teacherId })
      .select("value.builderQuote value.builderItems")
      .lean();

    const response = NextResponse.json({
      name: student.name,
      worldBlocks: student.worldBlocks || [],
      landSize: student.landSize || 50,
      builderQuote: settings?.value?.builderQuote || "",
      builderItems: settings?.value?.builderItems || [],
      customProducts: student.customProducts || [],
    });

    // Cache at Vercel Edge for 60s with stale-while-revalidate for fast CDN delivery
    response.headers.set("Cache-Control", "public, s-maxage=60, stale-while-revalidate=300");

    return response;
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch world", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}
