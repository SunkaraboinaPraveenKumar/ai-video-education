import { db } from "@/lib/db";
import { chapterContentSlides } from "@/lib/db/schema";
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

    console.log("Checking slides for course:", courseId);

    // Get all slides for this course
    const slides = await db.query.chapterContentSlides.findMany({
      where: eq(chapterContentSlides.courseId, courseId),
    });

    console.log(`Found ${slides.length} slides for course ${courseId}`);

    return NextResponse.json({
      success: true,
      courseId,
      slideCount: slides.length,
      slides: slides.map(slide => ({
        id: slide.id,
        chapterId: slide.chapterId,
        slideId: slide.slideId,
        slideIndex: slide.slideIndex,
        createdAt: slide.createdAt,
        hasAudio: !!slide.audioFileUrl,
        hasHtml: !!slide.html,
        narrationText: (slide.narration as { fullText?: string })?.fullText?.substring(0, 50) + "..." || "No narration"
      }))
    });

  } catch (error: any) {
    console.error("Check slides error:", error);
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}