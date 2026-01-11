import { supabase } from "./supabase-client";

export async function uploadAudio(buffer: Buffer, fileName: string) {
  try {
    // First, try to create the bucket if it doesn't exist
    const { data: buckets } = await supabase.storage.listBuckets();
    const audioBucketExists = buckets?.some(bucket => bucket.name === "audio");
    
    if (!audioBucketExists) {
      console.log("Audio bucket doesn't exist, creating it...");
      const { error: createError } = await supabase.storage.createBucket("audio", {
        public: true,
        allowedMimeTypes: ["audio/mpeg", "audio/mp3"],
        fileSizeLimit: 10485760 // 10MB
      });
      
      if (createError) {
        console.warn("Failed to create audio bucket:", createError.message);
        // Continue anyway, maybe it exists now
      } else {
        console.log("Audio bucket created successfully");
      }
    }

    // Upload the file
    const { data, error } = await supabase.storage
      .from("audio")
      .upload(`tts/${fileName}`, buffer, {
        contentType: "audio/mpeg",
        upsert: true,
      });

    if (error) {
      console.error("Supabase upload error:", error);
      
      // Return null instead of placeholder URL to avoid CORS issues
      console.log("Upload failed, using null URL to avoid CORS issues");
      return null;
    }

    const { data: { publicUrl } } = supabase.storage
      .from("audio")
      .getPublicUrl(data.path);

    console.log("Audio uploaded successfully:", publicUrl);
    return publicUrl;
  } catch (error: any) {
    console.error("Storage error:", error);
    
    // Return null on any error to avoid CORS issues
    return null;
  }
}

export const STORAGE_URL = `${process.env.SUPABASE_URL}/storage/v1/object/public/audio`;
