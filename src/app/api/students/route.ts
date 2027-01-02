import { canEnroll } from "@/lib/academy";
import { NextResponse } from "next/server";
import connectToDatabase from "@/lib/db";
import { Student } from "@/models/Student";
import { getSession, getTeacherId } from "@/lib/auth-helpers";

export async function GET(req: Request) {
  try {
    const actor = await getSession();
    const teacherId = actor?.teacherId;
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = actor.role === "student" ? actor.id : searchParams.get("id");
    const includeBlocks = searchParams.get("includeBlocks") === "true";

    await connectToDatabase();

    const now = new Date();
    const startOfCurrentDay = new Date(now);
    startOfCurrentDay.setHours(0, 0, 0, 0);

    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1);
    const startOfCurrentWeek = new Date(new Date(now).setDate(diff));
    startOfCurrentWeek.setHours(0, 0, 0, 0);

    const resetScope: Record<string, unknown> = { teacherId };
    if (id) resetScope._id = id;

    // Fast atomic database-level resets instead of iterating and calling student.save() in a loop
    await Promise.all([
      Student.updateMany(
        {
          ...resetScope,
          $or: [
            { lastDailyReset: { $lt: startOfCurrentDay } },
            { lastDailyReset: null },
            { lastDailyReset: { $exists: false } }
          ]
        },
        { $set: { dailyPoints: 0, lastDailyReset: now } }
      ),
      Student.updateMany(
        {
          ...resetScope,
          $or: [
            { lastWeeklyReset: { $lt: startOfCurrentWeek } },
            { lastWeeklyReset: null },
            { lastWeeklyReset: { $exists: false } }
          ]
        },
        { $set: { weeklyPoints: 0, lastWeeklyReset: now } }
      )
    ]);

    const query: Record<string, unknown> = { teacherId };
    if (id) query._id = id;

    let mongoQuery = Student.find(query).sort({ updatedAt: -1 });
    if (actor.role === "student") mongoQuery = mongoQuery.select("-password -notes -notesText -tasks -customProducts");
    if (!includeBlocks) {
      // Exclude heavy worldBlocks array by default to slash payload size and memory serialization
      mongoQuery = mongoQuery.select("-worldBlocks");
    }

    const students = await mongoQuery.lean();

    const response = NextResponse.json(students);
    response.headers.set("Cache-Control", "private, no-cache");
    return response;
  } catch {
    return NextResponse.json({ error: "Failed to fetch students" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const teacherId = await getTeacherId(true);
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { name, password } = await req.json();
    if (!name || !password) return NextResponse.json({ error: "Name and password are required" }, { status: 400 });

    const db = await connectToDatabase();
    return await db.connection.transaction(async session => {
      if (!await canEnroll(teacherId, session)) {
        return NextResponse.json({ error: "Student limit reached. Check Plans." }, { status: 409 });
      }
      const newStudent = await Student.create({ name, password, teacherId });
      return NextResponse.json(newStudent, { status: 201 });
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to create student", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const teacherId = await getTeacherId(true);
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const body = await req.json();
    const { id, name, password, pointsBalance, lifetimePoints, isClassTime, rewardSystem, profileImageUrl, mannersEnabled, mannersList } = body;
    if (!id) return NextResponse.json({ error: "Student ID is required" }, { status: 400 });

    await connectToDatabase();
    const student = await Student.findOne({ _id: id, teacherId });
    if (!student) return NextResponse.json({ error: "Student not found" }, { status: 404 });

    if (name !== undefined) student.name = name;
    if (password !== undefined) student.password = password;
    if (pointsBalance !== undefined) student.pointsBalance = Number(pointsBalance);
    if (lifetimePoints !== undefined) student.lifetimePoints = Number(lifetimePoints);
    if (isClassTime !== undefined) student.isClassTime = isClassTime;
    if (rewardSystem !== undefined) student.rewardSystem = rewardSystem;
    if (mannersEnabled !== undefined) student.mannersEnabled = mannersEnabled;
    if (mannersList !== undefined) student.mannersList = mannersList;
    if (body.revisionEnabled !== undefined) student.revisionEnabled = body.revisionEnabled;
    if (body.revisionRewindDays !== undefined) student.revisionRewindDays = body.revisionRewindDays;
    if (body.selfRevisionEnabled !== undefined) student.selfRevisionEnabled = body.selfRevisionEnabled;
    if (body.notesEnabled !== undefined) student.notesEnabled = body.notesEnabled;

    if (profileImageUrl !== undefined) {
      if (student.profileImageUrl && student.profileImageUrl !== profileImageUrl) {
        const { deleteCloudinaryImage } = await import("@/lib/cloudinary");
        await deleteCloudinaryImage(student.profileImageUrl);
      }
      student.profileImageUrl = profileImageUrl;
    }

    // Legacy fields check
    if (body.pet !== undefined) student.pet = body.pet;
    if (body.inventory !== undefined) student.inventory = body.inventory;
    if (body.assignedGame !== undefined) student.assignedGame = body.assignedGame;
    if (body.worldBlocks !== undefined) student.worldBlocks = body.worldBlocks;
    if (body.activeAvatar !== undefined) student.activeAvatar = body.activeAvatar;
    if (body.unlockedAvatars !== undefined) student.unlockedAvatars = body.unlockedAvatars;
    if (body.customColors !== undefined) student.customColors = body.customColors;
    if (body.customProducts !== undefined) student.customProducts = body.customProducts;
    if (body.landSize !== undefined) student.landSize = Number(body.landSize);
    // Invalidate device snapshots when older clients or dashboard tools change a world.
    if (["worldBlocks", "activeAvatar", "unlockedAvatars", "customColors", "customProducts", "landSize"]
      .some(field => body[field] !== undefined)) {
      student.builderVersion = crypto.randomUUID();
    }

    await student.save();
    const studentObj = student.toObject();
    if (body.worldBlocks === undefined) {
      delete (studentObj as Partial<typeof studentObj>).worldBlocks;
    }
    return NextResponse.json(studentObj);
  } catch (error) {
    return NextResponse.json({ error: "Failed to update student", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const teacherId = await getTeacherId(true);
    if (!teacherId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Student ID is required" }, { status: 400 });

    await connectToDatabase();
    const student = await Student.findOneAndDelete({ _id: id, teacherId });

    if (student && student.profileImageUrl) {
      const { deleteCloudinaryImage } = await import("@/lib/cloudinary");
      await deleteCloudinaryImage(student.profileImageUrl);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: "Failed to delete student", details: (error instanceof Error ? error.message : String(error)) }, { status: 500 });
  }
}
