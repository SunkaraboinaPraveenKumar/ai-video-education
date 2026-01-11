import { db } from "@/lib/db";
import { courses } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("Debug: Checking database for user:", userId);

    // Get all courses for this user
    const userCourses = await db.query.courses.findMany({
      where: eq(courses.userId, userId),
    });

    console.log(`Found ${userCourses.length} courses for user ${userId}`);

    // Get the specific course that's failing
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");
    
    let specificCourse = null;
    if (courseId) {
      specificCourse = await db.query.courses.findFirst({
        where: eq(courses.courseId, courseId),
      });
      console.log("Specific course lookup:", specificCourse ? "Found" : "Not found");
    }

    return NextResponse.json({
      success: true,
      userId,
      totalCourses: userCourses.length,
      courses: userCourses.map(course => ({
        id: course.id,
        courseId: course.courseId,
        courseName: course.courseName,
        userId: course.userId,
        createdAt: course.createdAt
      })),
      searchedCourseId: courseId,
      specificCourse: specificCourse ? {
        id: specificCourse.id,
        courseId: specificCourse.courseId,
        courseName: specificCourse.courseName,
        userId: specificCourse.userId
      } : null
    });

  } catch (error: any) {
    console.error("Debug DB error:", error);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}