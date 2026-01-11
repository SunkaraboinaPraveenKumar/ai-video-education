"use client";

import { Player } from "@remotion/player";
import { CourseComposition } from "./CourseComposition";
import { useEffect, useState } from "react";
import { getAudioData } from "@remotion/media-utils";
import { Loader2 } from "lucide-react";

interface SlideData {
  slideId: string;
  slideIndex: number;
  html: string;
  audioFileUrl: string | null;
  caption: any;
}

export const VideoPlayer = ({ slides }: { slides: SlideData[] }) => {
  const [durations, setDurations] = useState<Record<string, number>>({});
  const [totalFrames, setTotalFrames] = useState(0);
  const [loading, setLoading] = useState(true);
  const FPS = 30;

  useEffect(() => {
    const fetchDurations = async () => {
      try {
        const durationMap: Record<string, number> = {};
        let frames = 0;

        for (const slide of slides) {
          if (slide.audioFileUrl && slide.audioFileUrl !== null && slide.audioFileUrl.startsWith('http')) {
            try {
              const data = await getAudioData(slide.audioFileUrl);
              durationMap[slide.slideId] = data.durationInSeconds;
              frames += Math.round(data.durationInSeconds * FPS);
            } catch (audioError) {
              console.warn(`Failed to load audio for slide ${slide.slideId}, using default duration`);
              durationMap[slide.slideId] = 5; // Default 5 seconds
              frames += 5 * FPS;
            }
          } else {
            // No audio URL or invalid URL, use default duration
            durationMap[slide.slideId] = 5; // Default 5 seconds
            frames += 5 * FPS;
          }
        }

        setDurations(durationMap);
        setTotalFrames(Math.max(1, frames));
      } catch (error) {
        console.error("Error fetching audio durations:", error);
        // Fallback: use default durations for all slides
        const fallbackDurations: Record<string, number> = {};
        slides.forEach(slide => {
          fallbackDurations[slide.slideId] = 5;
        });
        setDurations(fallbackDurations);
        setTotalFrames(slides.length * 5 * FPS);
      } finally {
        setLoading(false);
      }
    };

    if (slides.length > 0) {
      fetchDurations();
    } else {
      setLoading(false);
    }
  }, [slides]);

  if (loading) {
    return (
      <div className="aspect-video w-full flex items-center justify-center bg-slate-900 rounded-2xl">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="aspect-video w-full flex items-center justify-center bg-slate-900 rounded-2xl">
        <div className="text-center text-slate-400">
          <p className="text-lg mb-2">No slides available</p>
          <p className="text-sm">Click "🧪 Simple Generation" to create slides</p>
        </div>
      </div>
    );
  }

  console.log("VideoPlayer: Rendering with slides:", slides.length);
  console.log("VideoPlayer: Durations:", durations);
  console.log("VideoPlayer: Total frames:", totalFrames);

  return (
    <div className="aspect-video w-full overflow-hidden rounded-2xl shadow-2xl bg-slate-900 border border-white/10">
      <Player
        component={CourseComposition}
        inputProps={{
          slides,
          durationBySlide: durations,
        }}
        durationInFrames={totalFrames}
        fps={FPS}
        compositionWidth={1280}
        compositionHeight={720}
        style={{
          width: "100%",
          height: "100%",
        }}
        controls
      />
    </div>
  );
};
