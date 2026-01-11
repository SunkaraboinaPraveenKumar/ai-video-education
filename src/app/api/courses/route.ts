import { db } from "@/lib/db";
import { courses } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("Fetching all courses for user:", userId);

    // Get all courses for this user
    const userCourses = await db.query.courses.findMany({
      where: eq(courses.userId, userId),
      orderBy: (courses, { desc }) => [desc(courses.createdAt)],
    });

    console.log(`Found ${userCourses.length} courses for user ${userId}`);

    return NextResponse.json({
      success: true,
      courses: userCourses.map(course => ({
        id: course.id,
        courseId: course.courseId,
        courseName: course.courseName,
        courseDescription: course.courseDescription,
        level: course.type || "Beginner", // Use type as level or default to "Beginner"
        type: course.type,
        userInput: course.userInput,
        courseLayout: course.courseLayout,
        createdAt: course.createdAt
      }))
    });

  } catch (error: any) {
    console.error("Courses fetch error:", error);
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}