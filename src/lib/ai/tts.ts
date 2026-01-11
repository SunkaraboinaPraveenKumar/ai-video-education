import axios from "axios";

const FONEDALAB_API_KEY = process.env.FONEDALAB_API_KEY!;

export async function generateTTS(text: string, voice: string = "Vaanee") {
  try {
    console.log("Generating TTS with Fonada Labs for text:", text.substring(0, 50) + "...");
    
    // Use Fonada Labs API if key is available
    if (FONEDALAB_API_KEY) {
      console.log("Using Fonada Labs TTS...");
      return await generateTTSWithFonada(text, voice);
    }
    
    // Fallback: Create a proper silent MP3 file
    console.log("No Fonada Labs API key, creating silent MP3...");
    return createSilentMP3(text.length);
    
  } catch (error: any) {
    console.error("TTS generation error:", error);
    return createSilentMP3(text.length);
  }
}

// Fonada Labs TTS implementation
async function generateTTSWithFonada(text: string, voice: string = "Vaanee") {
  try {
    const endpoint = "https://api.fonada.ai/tts/generate-audio-large";
    
    console.log(`Using Fonada Labs TTS endpoint: ${endpoint}`);
    console.log(`Text length: ${text.length} characters`);
    console.log(`Using voice: ${voice}`);
    
    // Clean and prepare text for better TTS quality
    const cleanText = text
      .replace(/[^\w\s.,!?;:-]/g, '') // Remove special characters that might break TTS
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
    
    // Use the correct voice name and add quality settings
    const payload = {
      input: cleanText,
      voice: voice,
      // Add quality settings if supported by Fonada Labs
      speed: 1.0,
      pitch: 0.0,
      volume: 1.0
    };
    
    console.log(`Using payload:`, { ...payload, input: payload.input.substring(0, 50) + "..." });
    
    const response = await axios.post(
      endpoint,
      payload,
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${FONEDALAB_API_KEY}`,
        },
        responseType: "arraybuffer",
        timeout: 45000 // Increased timeout for better quality
      }
    );
    
    console.log("Fonada Labs TTS successful, buffer size:", response.data.byteLength);
    
    // Validate that we got actual audio data
    if (response.data.byteLength < 1000) {
      console.warn("Audio buffer seems too small, might be an error response");
    }
    
    return Buffer.from(response.data);
    
  } catch (error: any) {
    console.error("Fonada Labs TTS Error:", error.response?.status, error.message);
    if (error.response?.data) {
      const errorText = Buffer.from(error.response.data).toString();
      console.error("Error response:", errorText);
    }
    
    // Return silent MP3 as fallback
    console.log("Using silent MP3 fallback");
    return createSilentMP3(text.length);
  }
}

// Create a proper silent MP3 file
function createSilentMP3(textLength: number) {
  // Calculate duration based on text length (roughly 150 words per minute)
  const estimatedDuration = Math.max(2, Math.ceil(textLength / 20)); // At least 2 seconds
  
  // Create a minimal but valid MP3 header for silent audio
  const mp3Header = Buffer.from([
    // MP3 frame header (MPEG-1 Layer 3, 128kbps, 44.1kHz, mono)
    0xFF, 0xFB, 0x90, 0x00,
    // Frame data (silent)
    ...Array(estimatedDuration * 100).fill(0x00), // Rough calculation for duration
    // ID3v2 tag
    0x49, 0x44, 0x33, 0x03, 0x00, 0x00, 0x00, 0x00, 0x00, 0x00
  ]);
  
  console.log(`Generated silent MP3 buffer (${estimatedDuration}s duration), size:`, mp3Header.length);
  return mp3Header;
}
