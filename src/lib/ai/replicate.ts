import Replicate from "replicate";

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_KEY,
});

export async function generateCaptions(audioUrl: string) {
  try {
    if (!process.env.REPLICATE_API_KEY) {
      console.warn("Replicate API key not configured, using fallback captions");
      return {
        text: "Audio transcription not available",
        segments: [{ start: 0, end: 5, text: "Audio transcription not available" }]
      };
    }

    console.log("Generating captions with Replicate for audio:", audioUrl);
    
    const output: any = await replicate.run(
      "openai/whisper:cdd97b257f93cb89dede1c7584e3f3dfc969571b357dbcee08e793740bedd854",
      {
        input: {
          audio: audioUrl,
          model: "base",
          translate: false,
          temperature: 0,
          transcription: "plain text"
        },
      }
    );
    
    console.log("Replicate captions generated successfully");
    
    // Format the output to match expected structure
    if (typeof output === 'string') {
      return {
        text: output,
        segments: [{ start: 0, end: 5, text: output }]
      };
    } else if (output && output.transcription) {
      return {
        text: output.transcription,
        segments: output.segments || [{ start: 0, end: 5, text: output.transcription }]
      };
    } else {
      return {
        text: output?.text || "Transcription completed",
        segments: output?.segments || [{ start: 0, end: 5, text: output?.text || "Transcription completed" }]
      };
    }
  } catch (error) {
    console.error("Caption Generation Error:", error);
    
    // Return fallback captions
    return {
      text: "Audio transcription failed",
      segments: [{ start: 0, end: 5, text: "Audio transcription failed" }]
    };
  }
}
