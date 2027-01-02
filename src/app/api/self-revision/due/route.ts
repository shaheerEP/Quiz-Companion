import { NextRequest, NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { getSession } from "@/lib/auth-helpers";
import { SelfRevisionReview, INTERVALS } from "@/models/SelfRevisionReview";
import { SelfRevisionNote } from "@/models/SelfRevisionNote";
import { Student } from "@/models/Student";

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

// GET /api/self-revision/due?studentId=xxx
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  let studentId = req.nextUrl.searchParams.get("studentId");
  if (session.role === "student") {
    studentId = session.id ?? null;
  }
  if (!studentId) return NextResponse.json({ error: "studentId required" }, { status: 400 });

  await connectToDatabase();
  // Ensure SelfRevisionNote model is registered in Mongoose before populate()
  void SelfRevisionNote.modelName;

  if (!session.teacherId || (session.role === "student" && session.id !== String(studentId))) return new NextResponse(null, { status: 403 });
  const student = await Student.findOne({ _id: studentId, teacherId: session.teacherId }).select("revisionRewindDays").lean();
  if (!student) return new NextResponse(null, { status: 404 });
  const intervals = student?.revisionRewindDays?.length ? student.revisionRewindDays : INTERVALS;

  const now = new Date();
  const reviews = await SelfRevisionReview.find({
    studentId,
    $or: [
      { nextDueDate: { $lte: now } },
      { lastReviewedAt: { $exists: false } },
      { lastReviewedAt: null }
    ],
    completed: false,
  })
    .populate<{ noteId: import("@/models/RevisionNote").IRevisionNote }>("noteId")
    .lean();

  return NextResponse.json(
    reviews.map((r) => ({
      reviewId: r._id,
      noteId: r.noteId?._id,
      front: r.noteId?.front,
      back: r.noteId?.back,
      explanation: r.noteId?.explanation,
      subject: r.noteId?.subject,
      intervalIndex: r.intervalIndex,
      currentInterval: intervals[r.intervalIndex] ?? intervals[intervals.length - 1],
      nextInterval: intervals[r.intervalIndex + 1] ?? null,
    }))
  );
}

// POST /api/self-revision/due — rate card
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { reviewId, rating } = await req.json();
  if (!reviewId) return NextResponse.json({ error: "reviewId required" }, { status: 400 });

  await connectToDatabase();

  const mongoose = (await import("mongoose")).default;
  let review = null;
  if (mongoose.Types.ObjectId.isValid(reviewId)) {
    review = await SelfRevisionReview.findById(reviewId);
    if (!review) {
      review = await SelfRevisionReview.findOne({ noteId: reviewId });
    }
  }
  if (!review) return NextResponse.json({ error: "Review not found" }, { status: 404 });

  if (!session.teacherId || (session.role === "student" && session.id !== String(review.studentId))) return new NextResponse(null, { status: 403 });
  const student = await Student.findOne({ _id: review.studentId, teacherId: session.teacherId }).select("revisionRewindDays").lean();
  if (!student) return new NextResponse(null, { status: 404 });
  const intervals = student?.revisionRewindDays?.length ? student.revisionRewindDays : INTERVALS;

  const now = new Date();

  let stepAdvance = 1;
  if (rating === "bad") {
    stepAdvance = 0;
  } else if (rating === "good") {
    stepAdvance = 1;
  } else if (rating === "awesome") {
    stepAdvance = 2;
  } else if (rating === "excellent") {
    stepAdvance = 3;
  }

  if (rating === "bad") {
    review.intervalIndex = 0;
    review.nextDueDate = addDays(now, intervals[0] || 1);
    review.lastReviewedAt = now;
  } else {
    const nextIndex = Math.min(review.intervalIndex + stepAdvance, intervals.length - 1);
    if (review.intervalIndex + stepAdvance >= intervals.length) {
      review.completed = true;
      review.lastReviewedAt = now;
    } else {
      review.intervalIndex = nextIndex;
      review.nextDueDate = addDays(now, intervals[nextIndex]);
      review.lastReviewedAt = now;
    }
  }

  await review.save();
  return NextResponse.json({ ok: true, completed: review.completed, nextDueDate: review.nextDueDate });
}
