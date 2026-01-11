import { generateTTS } from "@/lib/ai/tts";
import { uploadAudio } from "@/lib/storage";
import { db } from "@/lib/db";
import { chapterContentSlides } from "@/lib/db/schema";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq, and, isNull } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { text, courseId } = await req.json();
    
    if (!text) {
      return NextResponse.json({ error: "Text is required" }, { status: 400 });
    }

    console.log("Testing TTS generation for text:", text.substring(0, 50) + "...");

    // Generate TTS with Fonada Labs (explicitly use Vaanee voice)
    const audioBuffer = await generateTTS(text, "Vaanee");
    console.log("TTS generated, buffer size:", audioBuffer.length);

    // Upload to Supabase storage
    const fileName = `test_tts_${Date.now()}.mp3`;
    const audioUrl = await uploadAudio(audioBuffer, fileName);
    console.log("Audio uploaded to:", audioUrl);

    let updatedSlides = 0;

    // If courseId is provided, update existing slides with null audio URLs
    if (courseId && audioUrl) {
      try {
        console.log("Updating slides with null audio URLs for course:", courseId);
        
        // Get slides with null audio URLs for this course
        const slidesToUpdate = await db.query.chapterContentSlides.findMany({
          where: and(
            eq(chapterContentSlides.courseId, courseId),
            isNull(chapterContentSlides.audioFileUrl)
          ),
        });

        console.log(`Found ${slidesToUpdate.length} slides to update with audio`);

        // Update each slide with the new audio URL (ONLY audio fields)
        for (const slide of slidesToUpdate) {
          const slideFileName = `${courseId}_${slide.chapterId}_${slide.slideId}.mp3`;
          
          // Generate TTS for this specific slide's narration
          let slideAudioUrl = audioUrl; // Use test audio as fallback
          
          if (slide.narration && typeof slide.narration === 'object' && 'fullText' in slide.narration) {
            try {
              const slideAudioBuffer = await generateTTS(slide.narration.fullText as string, "Vaanee");
              slideAudioUrl = await uploadAudio(slideAudioBuffer, slideFileName) || "";
              console.log(`Generated audio for slide ${slide.slideId}:`, slideAudioUrl);
            } catch (slideError) {
              console.warn(`Failed to generate audio for slide ${slide.slideId}, using test audio`);
            }
          }

          // Update ONLY the audio-related fields, don't touch any other data
          await db.update(chapterContentSlides)
            .set({ 
              audioFileUrl: slideAudioUrl,
              audioFileName: slideFileName
              // NOT updating: html, narration, slideIndex, slideId, chapterId, etc.
            })
            .where(eq(chapterContentSlides.id, slide.id));
          
          updatedSlides++;
        }

        console.log(`Successfully updated ${updatedSlides} slides with audio URLs`);
      } catch (updateError) {
        console.error("Error updating slides:", updateError);
      }
    }

    return NextResponse.json({
      success: true,
      message: "TTS test completed successfully with Fonada Labs",
      audioUrl,
      bufferSize: audioBuffer.length,
      hasFonedalab: !!process.env.FONEDALAB_API_KEY,
      supabaseUrl: process.env.SUPABASE_URL,
      updatedSlides,
      courseId: courseId || "No course specified"
    });

  } catch (error: any) {
    console.error("TTS test error:", error);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}