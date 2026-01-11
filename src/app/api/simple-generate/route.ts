import { simpleGenerateChapterSlides } from "@/lib/ai/simple-generate";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { courseId, chapter } = await req.json();
    
    if (!courseId || !chapter) {
      return NextResponse.json({ error: "courseId and chapter are required" }, { status: 400 });
    }

    console.log(`Simple generating slides for chapter: ${chapter.chapterTitle}`);

    // Generate slides for single chapter
    const slides = await simpleGenerateChapterSlides(courseId, chapter);

    return NextResponse.json({
      success: true,
      message: `Simple generation completed for chapter: ${chapter.chapterTitle}`,
      slides: slides.length,
      data: slides
    });

  } catch (error: any) {
    console.error("Simple generation error:", error);
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}