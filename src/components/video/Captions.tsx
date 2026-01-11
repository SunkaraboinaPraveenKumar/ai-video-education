"use client";

import { useCurrentFrame, useVideoConfig } from "remotion";

interface CaptionChunk {
  text: string;
  timestamp?: [number, number];
  start?: number;
  end?: number;
}

export const Captions = ({ chunks }: { chunks: CaptionChunk[] }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  if (!chunks || !Array.isArray(chunks)) {
    return null;
  }

  const currentChunk = chunks.find((chunk) => {
    if (!chunk || !chunk.text) return false;
    
    let startFrame = 0;
    let endFrame = 0;
    
    // Handle different caption formats
    if (chunk.timestamp && Array.isArray(chunk.timestamp) && chunk.timestamp.length >= 2) {
      startFrame = Math.round(chunk.timestamp[0] * fps);
      endFrame = Math.round(chunk.timestamp[1] * fps);
    } else if (typeof chunk.start === 'number' && typeof chunk.end === 'number') {
      startFrame = Math.round(chunk.start * fps);
      endFrame = Math.round(chunk.end * fps);
    } else {
      // Default: show for entire duration
      return true;
    }
    
    return frame >= startFrame && frame <= endFrame;
  });

  if (!currentChunk || !currentChunk.text) return null;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 80,
        width: "100%",
        display: "flex",
        justifyContent: "center",
        zIndex: 50,
      }}
    >
      <div
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.7)",
          color: "white",
          padding: "8px 20px",
          borderRadius: "12px",
          fontSize: "28px",
          fontWeight: "600",
          textAlign: "center",
          maxWidth: "80%",
          backdropFilter: "blur(4px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        }}
      >
        {currentChunk.text}
      </div>
    </div>
  );
};
