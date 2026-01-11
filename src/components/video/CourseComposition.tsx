"use client";

import { Audio, Series, useVideoConfig } from "remotion";
import { Slide } from "./Slide";

interface SlideData {
  slideId: string;
  slideIndex: number;
  html: string;
  audioFileUrl: string | null;
  caption: any;
}

export const CourseComposition = ({ 
  slides, 
  durationBySlide 
}: { 
  slides: SlideData[], 
  durationBySlide: Record<string, number> 
}) => {
  const { fps } = useVideoConfig();

  return (
    <>
      <Series>
        {slides.map((slide, index) => {
          const durationInFrames = Math.max(1, Math.round((durationBySlide[slide.slideId] || 5) * fps));
          
          return (
            <Series.Sequence key={index} durationInFrames={durationInFrames}>
              <Slide html={slide.html} />
              {/* Only render Audio component if audioFileUrl exists and is valid */}
              {slide.audioFileUrl && slide.audioFileUrl !== null && slide.audioFileUrl.startsWith('http') && (
                <Audio src={slide.audioFileUrl} />
              )}
              {/* Skip captions for now to avoid errors */}
            </Series.Sequence>
          );
        })}
      </Series>
    </>
  );
};
