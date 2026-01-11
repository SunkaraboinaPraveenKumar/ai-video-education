"use client";

import { useVideoConfig } from "remotion";

export const Slide = ({ html }: { html: string }) => {
  const { width, height } = useVideoConfig();

  return (
    <div
      style={{
        width,
        height,
        backgroundColor: "transparent",
        overflow: "hidden",
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};
