import { generateChapterSlides } from "@/lib/ai/auto-generate";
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

    console.log(`Generating video content for chapter: ${chapter.chapterTitle}`);

    // Generate slides for single chapter with full TTS and storage
    const slides = await generateChapterSlides(courseId, chapter);

    return NextResponse.json({
      success: true,
      message: `Video content generated for chapter: ${chapter.chapterTitle}`,
      slides: slides.length,
      data: slides
    });

  } catch (error: any) {
    console.error("Video content generation error:", error);
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}