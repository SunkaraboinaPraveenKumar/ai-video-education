import { generateJSON } from "@/lib/ai/groq";
import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    console.log("Testing Groq API...");
    
    const testPrompt = `Generate a simple test response with this structure:
    {
      "test": "success",
      "message": "Groq API is working correctly",
      "timestamp": "${new Date().toISOString()}"
    }`;
    
    const result = await generateJSON(testPrompt, "You are a test assistant. Return valid JSON only.");
    
    console.log("Groq test successful:", result);
    
    return NextResponse.json({
      success: true,
      groqResponse: result,
      message: "Groq API is working correctly"
    });
    
  } catch (error: any) {
    console.error("Groq test failed:", error);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}