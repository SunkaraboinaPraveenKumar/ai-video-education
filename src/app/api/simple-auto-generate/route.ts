import { db } from "@/lib/db";
import { courses } from "@/lib/db/schema";
import { simpleGenerateAllChapterSlides } from "@/lib/ai/simple-generate";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId } = await req.json();
    
    if (!courseId) {
      return NextResponse.json({ error: "courseId is required" }, { status: 400 });
    }

    console.log(`SIMPLE MODE: Auto-generating slides for course ${courseId}`);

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

    // Trigger simple auto-generation (no TTS/storage)
    const courseLayout = course.courseLayout as { chapters: any[] };
    const results = await simpleGenerateAllChapterSlides(courseId, courseLayout.chapters);

    return NextResponse.json({
      success: true,
      message: `Simple auto-generation completed for course ${courseId}`,
      results
    });

  } catch (error: any) {
    console.error("Simple auto-generation error:", error);
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}