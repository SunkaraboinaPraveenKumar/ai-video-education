import { db } from "@/lib/db";
import { chapterContentSlides } from "@/lib/db/schema";
import { generateJSON } from "./groq";
import { generateTTS } from "./tts";
import { uploadAudio } from "@/lib/storage";

interface Chapter {
  chapterId: string;
  chapterTitle: string;
  subContent: string[];
}

export async function autoGenerateAllChapterSlides(courseId: string, chapters: Chapter[]) {
  console.log(`Starting auto-generation for course ${courseId} with ${chapters.length} chapters`);
  
  const results = [];
  
  for (let i = 0; i < chapters.length; i++) {
    const chapter = chapters[i];
    console.log(`Auto-generating slides for chapter ${i + 1}/${chapters.length}: ${chapter.chapterTitle}`);
    
    try {
      const slides = await generateChapterSlides(courseId, chapter);
      results.push({ chapterId: chapter.chapterId, success: true, slides: slides.length });
      console.log(`✅ Generated ${slides.length} slides for chapter: ${chapter.chapterTitle}`);
    } catch (error) {
      console.error(`❌ Failed to generate slides for chapter: ${chapter.chapterTitle}`, error);
      results.push({ chapterId: chapter.chapterId, success: false, error: error });
    }
  }
  
  console.log(`Auto-generation completed. Results:`, results);
  return results;
}

export async function generateChapterSlides(courseId: string, chapter: Chapter) {
  console.log(`Generating slides for chapter: ${chapter.chapterTitle}`);
  
  // Step 1: Generate slide content with AI
  const systemPrompt = "You are a creative educational slide generator. Output valid JSON with Tailwind CSS HTML. Always ensure the JSON is properly formatted and valid.";
  const prompt = `
    Generate educational slide content for the chapter: "${chapter.chapterTitle}".
    Sub-content to cover: ${JSON.stringify(chapter.subContent)}.
    
    Return ONLY a valid JSON object with this exact structure:
    {
      "slides": [
        {
          "slideId": "${chapter.chapterId}_slide_1",
          "slideIndex": 1,
          "narration": {
            "fullText": "Clear, engaging explanation for this slide content (30-60 words). Make it educational and easy to understand."
          },
          "html": "<div class='min-h-screen bg-gradient-to-br from-slate-900 to-blue-900 flex items-center justify-center p-8'><div class='max-w-4xl mx-auto text-center'><h1 class='text-4xl font-bold text-white mb-6'>${chapter.chapterTitle}</h1><p class='text-xl text-blue-200 mb-8'>Educational content about this topic</p><div class='grid grid-cols-1 md:grid-cols-2 gap-6'><div class='bg-white/10 backdrop-blur-sm rounded-xl p-6'><h3 class='text-lg font-semibold text-white mb-3'>Key Point 1</h3><p class='text-blue-100'>Detailed explanation</p></div><div class='bg-white/10 backdrop-blur-sm rounded-xl p-6'><h3 class='text-lg font-semibold text-white mb-3'>Key Point 2</h3><p class='text-blue-100'>Detailed explanation</p></div></div></div></div>",
          "revealData": "0.5,1.0,1.5,2.0"
        }
      ]
    }
    
    Requirements:
    - Generate 2-3 slides for this chapter
    - Each slide should have unique slideId using format: ${chapter.chapterId}_slide_1, ${chapter.chapterId}_slide_2, etc.
    - slideIndex should be sequential (1, 2, 3)
    - HTML should be complete, responsive Tailwind CSS with dark theme
    - Use gradients, animations, and modern design
    - Narration should be conversational and educational (30-60 words each)
    - revealData should have timing for animations (comma-separated seconds)
    - Make content specific to the chapter title and sub-content provided
  `;

  const result = await generateJSON(prompt, systemPrompt);
  const slides = result.slides;

  if (!slides || !Array.isArray(slides)) {
    throw new Error("Invalid slide content generated from AI");
  }

  console.log(`Generated ${slides.length} slides, processing each with TTS and storage...`);
  const processedSlides = [];

  for (let i = 0; i < slides.length; i++) {
    const slide = slides[i];
    
    // Ensure unique slide ID by prefixing with chapter ID if not already done
    if (!slide.slideId.startsWith(chapter.chapterId)) {
      slide.slideId = `${chapter.chapterId}_${slide.slideId}`;
    }
    
    console.log(`Processing slide ${i + 1}/${slides.length}: ${slide.slideId}`);

    try {
      // Generate TTS
      console.log("Generating TTS audio...");
      const audioBuffer = await generateTTS(slide.narration.fullText, "Vaanee");
      
      // Upload to Supabase Storage
      console.log("Uploading audio to storage...");
      const fileName = `${courseId}_${chapter.chapterId}_${slide.slideId}.mp3`;
      const audioFileUrl = await uploadAudio(audioBuffer, fileName);

      // Use fullText as captions directly (no Replicate needed)
      console.log("Using fullText as captions...");
      const caption = { 
        text: slide.narration.fullText,
        segments: [{ 
          start: 0, 
          end: Math.ceil(slide.narration.fullText.length / 10), // Rough estimate based on text length
          text: slide.narration.fullText 
        }]
      };

      // Save to Database
      console.log("Saving slide to database...");
      const slideData = {
        courseId,
        chapterId: chapter.chapterId,
        slideId: slide.slideId,
        slideIndex: slide.slideIndex,
        audioFileName: fileName,
        narration: slide.narration,
        html: slide.html,
        revealData: slide.revealData,
        audioFileUrl,
        caption,
      };

      await db.insert(chapterContentSlides).values(slideData);
      processedSlides.push(slideData);
      console.log(`✅ Successfully processed slide ${i + 1}`);

    } catch (slideError) {
      console.error(`❌ Error processing slide ${i + 1}:`, slideError);
      // Continue with other slides instead of failing completely
    }
  }

  console.log(`Completed chapter ${chapter.chapterTitle}: ${processedSlides.length}/${slides.length} slides processed successfully`);
  return processedSlides;
}