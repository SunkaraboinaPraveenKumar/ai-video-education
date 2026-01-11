import { db } from "@/lib/db";
import { courses, users } from "@/lib/db/schema";
import { generateJSON } from "@/lib/ai/groq";
import { generateChapterSlides } from "@/lib/ai/auto-generate";

// Sequential chapter generation function
async function generateChaptersSequentially(courseId: string, chapters: any[]) {
  console.log(`Starting sequential generation for course ${courseId} with ${chapters.length} chapters`);
  
  const results = [];
  
  for (let i = 0; i < chapters.length; i++) {
    const chapter = chapters[i];
    console.log(`\n=== Generating Chapter ${i + 1}/${chapters.length}: ${chapter.chapterTitle} ===`);
    
    try {
      const slides = await generateChapterSlides(courseId, chapter);
      results.push({ 
        chapterId: chapter.chapterId, 
        success: true, 
        slides: slides.length,
        chapterTitle: chapter.chapterTitle
      });
      console.log(`✅ Chapter ${i + 1} completed: Generated ${slides.length} slides for "${chapter.chapterTitle}"`);
      
      // Add a small delay between chapters to prevent overwhelming the APIs
      if (i < chapters.length - 1) {
        console.log("Waiting 2 seconds before next chapter...");
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
      
    } catch (error: any) {
      console.error(`❌ Chapter ${i + 1} failed: ${chapter.chapterTitle}`, error);
      results.push({ 
        chapterId: chapter.chapterId, 
        success: false, 
        error: error.message,
        chapterTitle: chapter.chapterTitle
      });
      
      // Continue with next chapter even if one fails
      console.log("Continuing with next chapter despite error...");
    }
  }
  
  console.log(`\n=== Sequential Generation Summary ===`);
  console.log(`Total chapters: ${chapters.length}`);
  console.log(`Successful: ${results.filter(r => r.success).length}`);
  console.log(`Failed: ${results.filter(r => !r.success).length}`);
  console.log("Results:", results);
  
  return results;
}
import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { eq, count } from "drizzle-orm";
import crypto from "crypto";

const FREE_COURSE_LIMIT = 5;

export async function POST(req: Request) {
  try {
    const { userId, has } = await auth();
    const user = await currentUser();
    
    if (!userId || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const email = user.primaryEmailAddress?.emailAddress;
    if (!email) {
      return NextResponse.json({ error: "Email not found" }, { status: 400 });
    }

    // Check if user has a paid subscription using Clerk Billing
    const hasPaidPlan = has({ plan: "monthly" }) || has({ feature: "unlimited_courses" });
    
    // Count user's existing courses
    const userCoursesCount = await db.select({ value: count() }).from(courses).where(eq(courses.userId, userId));
    const coursesCount = userCoursesCount[0]?.value || 0;

    // Free tier limit check - only applies if user doesn't have paid plan
    if (!hasPaidPlan && coursesCount >= FREE_COURSE_LIMIT) {
      return NextResponse.json({ 
        error: "Maximum course limit reached. Please upgrade your plan for unlimited courses.",
        coursesCount,
        limit: FREE_COURSE_LIMIT
      }, { status: 403 });
    }

    const { userInput, type } = await req.json();
    const courseId = crypto.randomUUID();

    console.log(`Creating course ${courseId} for user ${userId}`);

    const systemPrompt = "You are a helpful educational content generator that outputs valid JSON.";
    const prompt = `
      Generate a structured course layout for the topic: "${userInput}".
      The course type is: "${type}".
      
      Return ONLY a JSON object with this structure:
      {
        "courseName": "Catchy Course Title",
        "courseDescription": "A brief description of the course (1-2 sentences)",
        "courseId": "${courseId}",
        "level": "Beginner|Intermediate|Advanced",
        "totalChapters": number,
        "chapters": [
          {
            "chapterId": "chapter_1",
            "chapterTitle": "Chapter Title",
            "subContent": ["Point 1", "Point 2", "Point 3"]
          }
        ]
      }
      
      Ensure the totalChapters matches the length of the chapters array.
      For "Quick Explainer Video", provide 1-2 chapters.
      For "Full Course", provide 3-5 chapters.
      Make chapter IDs sequential: chapter_1, chapter_2, etc.
    `;

    console.log("Generating course layout with AI...");
    const courseLayout = await generateJSON(prompt, systemPrompt);

    // Save course to database
    console.log("Saving course to database...");
    console.log("Course data to insert:", {
      userId,
      courseId,
      courseName: courseLayout.courseName,
      courseDescription: courseLayout.courseDescription,
      userInput,
      type
    });
    
    const insertResult = await db.insert(courses).values({
      userId,
      courseId,
      courseName: courseLayout.courseName,
      courseDescription: courseLayout.courseDescription,
      userInput,
      type,
      courseLayout,
    });
    
    console.log("Database insert result:", insertResult);
    
    // Verify the course was actually saved
    const savedCourse = await db.query.courses.findFirst({
      where: eq(courses.courseId, courseId),
    });
    
    if (!savedCourse) {
      throw new Error("Course was not saved to database successfully");
    }
    
    console.log("Course verified in database:", savedCourse.courseId);

    console.log("Course saved successfully, starting sequential chapter generation...");

    // Generate chapters one by one sequentially instead of all at once
    // This prevents overwhelming the system and provides better error handling
    generateChaptersSequentially(courseId, courseLayout.chapters)
      .then((results) => {
        console.log(`Sequential generation completed for course ${courseId}:`, results);
      })
      .catch((error) => {
        console.error(`Sequential generation failed for course ${courseId}:`, error);
      });

    console.log(`Course ${courseId} created successfully, slide generation started in background`);
    return NextResponse.json({ courseId });
  } catch (error: any) {
    console.error("Course Layout Generation Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
