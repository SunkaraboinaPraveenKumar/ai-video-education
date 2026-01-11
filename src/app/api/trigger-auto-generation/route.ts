import { db } from "@/lib/db";
import { courses } from "@/lib/db/schema";
import { autoGenerateAllChapterSlides } from "@/lib/ai/auto-generate";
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

    console.log(`Triggering auto-generation for course ${courseId}`);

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

    // Trigger full auto-generation (with TTS and storage)
    const courseLayout = course.courseLayout as { chapters: any[] };
    const results = await autoGenerateAllChapterSlides(courseId, courseLayout.chapters);

    return NextResponse.json({
      success: true,
      message: `Auto-generation completed for course ${courseId}`,
      results
    });

  } catch (error: any) {
    console.error("Auto-generation error:", error);
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}