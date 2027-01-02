import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectToDatabase from "@/lib/db";
import { Session } from "@/models/Session";
import { QuestionLog } from "@/models/QuestionLog";
import { Student } from "@/models/Student";
import { getSession, getTeacherId } from "@/lib/auth-helpers";
import { updateStudentPoints } from "@/lib/points";

function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  // Monday is 1, Sunday is 0. If Sunday, diff is -6 days to get Monday. If Monday (1), diff is 0.
  const diff = d.getDate() - (day === 0 ? 6 : day - 1);
  const monday = new Date(d.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday;
}

function getSunday(monday: Date): Date {
  const sunday = new Date(monday);
  sunday.setDate(sunday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
}

function formatWeekLabel(monday: Date, isCurrentWeek: boolean, isLastWeek: boolean, isTwoWeeksAgo = false): string {
  const sunday = getSunday(monday);
  const startMonth = monday.toLocaleDateString("en-US", { month: "short" });
  const endMonth = sunday.toLocaleDateString("en-US", { month: "short" });
  const startDay = monday.getDate();
  const endDay = sunday.getDate();
  const year = sunday.getFullYear();

  if (isCurrentWeek) return `This Week (${startMonth} ${startDay} – ${endDay})`;
  if (isLastWeek) return `Last Week (${startMonth} ${startDay} – ${endDay})`;
  if (isTwoWeeksAgo) return `2 Weeks Ago (${startMonth} ${startDay} – ${endDay})`;
  if (startMonth === endMonth) {
    return `Week of ${startMonth} ${startDay} – ${endDay}, ${year}`;
  }
  return `Week of ${startMonth} ${startDay} – ${endMonth} ${endDay}, ${year}`;
}

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("studentId");

    if (!studentId) {
      return NextResponse.json({ error: "Missing studentId" }, { status: 400 });
    }

    // Pagination query params
    const dailyLimit = Math.max(1, parseInt(searchParams.get("dailyLimit") || "5", 10));
    const dailyOffset = Math.max(0, parseInt(searchParams.get("dailyOffset") || "0", 10));
    const weeklyLimit = Math.max(1, parseInt(searchParams.get("weeklyLimit") || "4", 10));
    const weeklyOffset = Math.max(0, parseInt(searchParams.get("weeklyOffset") || "0", 10));

    await connectToDatabase();

    // Fetch all sessions to get the session IDs for this student (lean & select _id only)
    if (!session.teacherId || (session.role === "student" && session.id !== studentId)) return new NextResponse(null, {status:403});
    const allSessions = await Session.find({ studentId, teacherId: session.teacherId }).select("_id").lean();
    const allSessionIds = allSessions.map((s) => s._id);

    // Fetch all logs for these sessions with projection and lean
    const allLogs = await QuestionLog.find({
      sessionId: { $in: allSessionIds }
    })
      .select("sessionId logType date createdAt points questionNumber isCorrect responseTime description")
      .sort({ date: -1, createdAt: -1 })
      .lean();

    const historyItems: { _id: string; type: string; date: Date; points: number; title: string; details: string }[] = [];
    for (const log of allLogs) {
      const logDate = log.date || log.createdAt || new Date();
      if (log.logType === "bonus") {
        const taskName =
          typeof log.description === "string" && log.description.trim()
            ? log.description.trim()
            : "";
        historyItems.push({
          _id: log._id.toString(),
          type: "bonus",
          date: logDate,
          points: log.points,
          title: taskName || "Manual Bonus",
          details: taskName ? "Task Completed" : ""
        });
      } else if (log.logType === "deduction") {
        historyItems.push({
          _id: log._id.toString(),
          type: "deduction",
          date: logDate,
          points: log.points,
          title: "Manual Deduction",
          details: ""
        });
      } else {
        historyItems.push({
          _id: log._id.toString(),
          type: "quiz",
          date: logDate,
          points: log.points,
          title: `Question ${log.questionNumber || 0}`,
          details: `${log.isCorrect ? "Correct" : "Incorrect"} (${log.responseTime?.toFixed(1) || 0}s)`
        });
      }
    }

    // Sort by date descending (newest first)
    historyItems.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // --- 1. Compute Daily Grouping ---
    const dailyMap: { [key: string]: { dayString: string; date: Date; items: typeof historyItems; totalPoints: number } } = {};
    const today = new Date();
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    for (const item of historyItems) {
      const dateObj = new Date(item.date);
      const dateKey = dateObj.toISOString().split("T")[0]; // YYYY-MM-DD for grouping

      let dayString = dateObj.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
      if (dateObj.toDateString() === today.toDateString()) {
        dayString = "Today";
      } else if (dateObj.toDateString() === yesterday.toDateString()) {
        dayString = "Yesterday";
      }

      if (!dailyMap[dateKey]) {
        dailyMap[dateKey] = {
          dayString,
          date: item.date,
          items: [],
          totalPoints: 0
        };
      }

      const net = item.type === "deduction" ? -item.points : item.points;
      dailyMap[dateKey].totalPoints += net;
      dailyMap[dateKey].items.push(item);
    }

    // All days sorted descending
    const allDays = Object.keys(dailyMap)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map((key) => dailyMap[key]);

    const paginatedDaily = allDays.slice(dailyOffset, dailyOffset + dailyLimit);
    const hasMoreDaily = dailyOffset + dailyLimit < allDays.length;

    // --- 2. Compute Weekly Grouping & All-Time Stats ---
    const now = new Date();
    const currentWeekMonday = getMonday(now);
    const lastWeekMonday = new Date(currentWeekMonday);
    lastWeekMonday.setDate(lastWeekMonday.getDate() - 7);
    const twoWeeksAgoMonday = new Date(currentWeekMonday);
    twoWeeksAgoMonday.setDate(twoWeeksAgoMonday.getDate() - 14);

    const weeklyMap: {
      [mondayKey: string]: {
        mondayDate: Date;
        weekKey: string;
        diffPrevWeek?: number;
        isBestWeek?: boolean;
        weekLabel: string;
        totalPoints: number;
        itemsCount: number;
        days: { dayString: string; date: string; totalPoints: number; count: number }[];
      };
    } = {};

    for (const item of historyItems) {
      const itemDate = new Date(item.date);
      const mon = getMonday(itemDate);
      const monKey = mon.toISOString().split("T")[0];

      const isCurrentWeek = mon.getTime() === currentWeekMonday.getTime();
      const isLastWeek = mon.getTime() === lastWeekMonday.getTime();
      const isTwoWeeksAgo = mon.getTime() === twoWeeksAgoMonday.getTime();

      if (!weeklyMap[monKey]) {
        weeklyMap[monKey] = {
          mondayDate: mon,
          weekKey: monKey,
          weekLabel: formatWeekLabel(mon, isCurrentWeek, isLastWeek, isTwoWeeksAgo),
          totalPoints: 0,
          itemsCount: 0,
          days: []
        };
      }

      const net = item.type === "deduction" ? -item.points : item.points;
      weeklyMap[monKey].totalPoints += net;
      weeklyMap[monKey].itemsCount += 1;
    }

    // Ensure current week exists in map even if 0 points yet
    const currentWeekKey = currentWeekMonday.toISOString().split("T")[0];
    if (!weeklyMap[currentWeekKey]) {
      weeklyMap[currentWeekKey] = {
        mondayDate: currentWeekMonday,
        weekKey: currentWeekKey,
        weekLabel: formatWeekLabel(currentWeekMonday, true, false),
        totalPoints: 0,
        itemsCount: 0,
        days: []
      };
    }

    // Sort weeks descending (newest first)
    const allWeeksList = Object.keys(weeklyMap)
      .sort((a, b) => new Date(b).getTime() - new Date(a).getTime())
      .map((key) => weeklyMap[key]);

    // Compute diffs against previous chronological week
    // Notice allWeeksList is sorted descending [Week 3, Week 2, Week 1]
    for (let i = 0; i < allWeeksList.length; i++) {
      const prevWeek = allWeeksList[i + 1];
      const prevPoints = prevWeek ? prevWeek.totalPoints : 0;
      allWeeksList[i].diffPrevWeek = allWeeksList[i].totalPoints - prevPoints;
    }

    // Identify Most Scored Week (All-Time Record Week)
    let bestWeekPoints = 0;
    let bestWeekLabel = "None";
    let bestWeekKey = "";

    for (const w of allWeeksList) {
      if (w.totalPoints > bestWeekPoints) {
        bestWeekPoints = w.totalPoints;
        bestWeekLabel = w.weekLabel;
        bestWeekKey = w.weekKey;
      }
    }

    // Tag the best week in list
    for (const w of allWeeksList) {
      w.isBestWeek = w.totalPoints > 0 && w.weekKey === bestWeekKey;
    }

    // This week, last week, and 2 weeks ago points
    const thisWeekPoints = weeklyMap[currentWeekKey]?.totalPoints || 0;
    const thisWeekLabel = weeklyMap[currentWeekKey]?.weekLabel || formatWeekLabel(currentWeekMonday, true, false, false);

    const lastWeekKey = lastWeekMonday.toISOString().split("T")[0];
    const lastWeekPoints = weeklyMap[lastWeekKey]?.totalPoints || 0;
    const lastWeekLabel = weeklyMap[lastWeekKey]?.weekLabel || formatWeekLabel(lastWeekMonday, false, true, false);

    const twoWeeksAgoKey = twoWeeksAgoMonday.toISOString().split("T")[0];
    const twoWeeksAgoPoints = weeklyMap[twoWeeksAgoKey]?.totalPoints || 0;
    const twoWeeksAgoLabel = weeklyMap[twoWeeksAgoKey]?.weekLabel || formatWeekLabel(twoWeeksAgoMonday, false, false, true);

    const prevTwoWeeksTotalPoints = lastWeekPoints + twoWeeksAgoPoints;
    const diffLastWeek = thisWeekPoints - lastWeekPoints;

    // Difference between most scored week and this week
    // If this week is currently the best or ties it (and > 0), diff is 0 or positive
    const diffBestWeek = thisWeekPoints - bestWeekPoints;
    const isNewRecord = thisWeekPoints >= bestWeekPoints && thisWeekPoints > 0;

    const paginatedWeekly = allWeeksList.slice(weeklyOffset, weeklyOffset + weeklyLimit);
    const hasMoreWeekly = weeklyOffset + weeklyLimit < allWeeksList.length;

    const responsePayload = {
      stats: {
        thisWeekPoints,
        thisWeekLabel,
        lastWeekPoints,
        lastWeekLabel,
        twoWeeksAgoPoints,
        twoWeeksAgoLabel,
        prevTwoWeeksTotalPoints,
        diffLastWeek,
        bestWeekPoints,
        bestWeekLabel,
        bestWeekKey,
        diffBestWeek,
        isNewRecord
      },
      daily: paginatedDaily,
      totalDailyDays: allDays.length,
      hasMoreDaily,
      weekly: paginatedWeekly,
      totalWeeks: allWeeksList.length,
      hasMoreWeekly,
      items: historyItems.slice(0, 50)
    };

    const response = NextResponse.json(responsePayload, { status: 200 });
    response.headers.set("Cache-Control", "private, max-age=5, stale-while-revalidate=15");
    return response;
  } catch (error) {
    console.error("Failed to fetch history:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const teacherId = await getTeacherId(true);
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    let logId = searchParams.get("logId");
    if (!logId) {
      try {
        const body = await req.json();
        logId = body?.logId;
      } catch {
        // ignore missing/invalid body when query param was omitted
      }
    }

    if (!logId || !mongoose.Types.ObjectId.isValid(logId)) {
      return NextResponse.json({ error: "Valid logId is required" }, { status: 400 });
    }

    const db = await connectToDatabase();
    return await db.connection.transaction(async () => {

      const existingLog = await QuestionLog.findById(logId)
        .select("_id sessionId logType points date createdAt")
        .lean();
      if (!existingLog) {
        return NextResponse.json({ error: "History entry not found" }, { status: 404 });
      }

      const session = await Session.findOne({ _id: existingLog.sessionId, teacherId });
      if (!session) {
        return NextResponse.json({ error: "Session not found" }, { status: 404 });
      }

      const student = await Student.findOne({ _id: session.studentId, teacherId }).select("-worldBlocks");
      if (!student) {
        return NextResponse.json({ error: "Student not found" }, { status: 404 });
      }

      const deletedLog = await QuestionLog.findOneAndDelete({
        _id: existingLog._id,
        sessionId: session._id,
      });
      if (!deletedLog) {
        return NextResponse.json({ error: "History entry already removed" }, { status: 404 });
      }

      // Recompute session score and question metrics from remaining logs
      const remainingLogs = await QuestionLog.find({ sessionId: session._id })
        .select("logType points responseTime")
        .lean();

      const netScore = remainingLogs.reduce(
        (sum: number, entry) =>
          sum + (entry.logType === "deduction" ? -entry.points : entry.points),
        0
      );
      const remainingQuestions = remainingLogs.filter(
        (entry) => entry.logType !== "bonus" && entry.logType !== "deduction"
      );

      session.finalScore = Math.max(0, netScore);
      session.totalQuestions = remainingQuestions.length;
      session.averageSpeed =
        remainingQuestions.length > 0
          ? remainingQuestions.reduce((sum: number, q) => sum + (q.responseTime || 0), 0) /
            remainingQuestions.length
          : 0;
      await session.save();

      const originalDelta =
        deletedLog.logType === "deduction" ? -deletedLog.points : deletedLog.points;
      const reverseDelta = -originalDelta;
      const logDate = deletedLog.date || deletedLog.createdAt;

      updateStudentPoints(student, reverseDelta, logDate ? new Date(logDate) : undefined);
      await student.save();

      return NextResponse.json(
        {
          success: true,
          deletedLogId: String(deletedLog._id),
          student: {
            _id: String(student._id),
            pointsBalance: student.pointsBalance,
            lifetimePoints: student.lifetimePoints,
            dailyPoints: student.dailyPoints || 0,
            weeklyPoints: student.weeklyPoints || 0,
          },
          session: {
            _id: String(session._id),
            totalQuestions: session.totalQuestions,
            finalScore: session.finalScore,
            averageSpeed: session.averageSpeed,
          },
        },
        { status: 200 }
      );
    });
  } catch (error) {
    console.error("Failed to undo history entry:", error);
    return NextResponse.json(
      { error: "Failed to undo history entry", details: (error instanceof Error ? error.message : String(error)) },
      { status: 500 }
    );
  }
}
