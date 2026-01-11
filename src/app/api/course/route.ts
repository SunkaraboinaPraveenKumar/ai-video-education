import { db } from "@/lib/db";
import { courses, chapterContentSlides } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get("courseId");

    console.log("API: Received request URL:", req.url);
    console.log("API: Search params:", Object.fromEntries(searchParams.entries()));
    console.log("API: CourseId from params:", courseId);

    if (!courseId) {
      console.error("API: CourseId is missing from request");
      return NextResponse.json({ error: "courseId parameter required" }, { status: 400 });
    }

    console.log("Fetching course data for:", courseId);

    // Get course data
    const course = await db.query.courses.findFirst({
      where: eq(courses.courseId, courseId),
    });

    if (!course) {
      return NextResponse.json({ error: "Course not found" }, { status: 404 });
    }

    if (course.userId !== userId) {
      return NextResponse.json({ error: "Unauthorized access to course" }, { status: 403 });
    }

    // Get all slides for this course
    const slides = await db.query.chapterContentSlides.findMany({
      where: eq(chapterContentSlides.courseId, courseId),
    });

    console.log(`Found course with ${slides.length} slides`);

    return NextResponse.json({
      courseId: course.courseId,
      courseName: course.courseName,
      courseDescription: course.courseDescription,
      level: course.type || "Beginner", // Use type as level or default to "Beginner"
      type: course.type,
      courseLayout: course.courseLayout,
      slides: slides.map(slide => ({
        id: slide.id,
        courseId: slide.courseId,
        chapterId: slide.chapterId,
        slideId: slide.slideId,
        slideIndex: slide.slideIndex,
        audioFileName: slide.audioFileName,
        narration: slide.narration,
        html: slide.html,
        revealData: slide.revealData,
        audioFileUrl: slide.audioFileUrl,
        caption: slide.caption,
        createdAt: slide.createdAt
      }))
    });

  } catch (error: any) {
    console.error("Course fetch error:", error);
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}