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

    if (!courseId) {
      return NextResponse.json({ error: "courseId parameter required" }, { status: 400 });
    }

    // Get course data
    const course = await db.query.courses.findFirst({
      where: eq(courses.courseId, courseId),
    });

    if (!course || course.userId !== userId) {
      return NextResponse.json({ error: "Course not found or unauthorized" }, { status: 404 });
    }

    // Get all slides for this course
    const slides = await db.query.chapterContentSlides.findMany({
      where: eq(chapterContentSlides.courseId, courseId),
    });

    const courseLayout = course.courseLayout as { chapters: any[] };
    const totalChapters = courseLayout.chapters?.length || 0;
    const chaptersWithSlides = new Set(slides.map(slide => slide.chapterId)).size;
    const totalSlides = slides.length;
    
    const isComplete = chaptersWithSlides === totalChapters && totalSlides > 0;
    const progress = totalChapters > 0 ? (chaptersWithSlides / totalChapters) * 100 : 0;

    return NextResponse.json({
      success: true,
      courseId,
      status: {
        isComplete,
        progress: Math.round(progress),
        totalChapters,
        chaptersWithSlides,
        totalSlides,
        chaptersStatus: courseLayout.chapters?.map(chapter => ({
          chapterId: chapter.chapterId,
          chapterTitle: chapter.chapterTitle,
          hasSlides: slides.some(slide => slide.chapterId === chapter.chapterId),
          slideCount: slides.filter(slide => slide.chapterId === chapter.chapterId).length
        })) || []
      }
    });

  } catch (error: any) {
    console.error("Generation status check error:", error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}