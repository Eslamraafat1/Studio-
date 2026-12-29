"use client";

import type { ImageLoaderProps } from "next/image";
import resized from "./resized.json";

const sizes: Record<string, number[]> = resized;

/**
 * Image loader for next/image. Vercel's own optimizer has a monthly quota on the free plan and answers 402 for every
 * new picture once it is used up, so pictures are resized ahead of time by scripts/resize-images.mjs instead.
 */
export default function imageLoader({ src, width }: ImageLoaderProps) {
  const widths = sizes[src];
  if (!widths) return src; // not resized: serve the file itself
  const w = widths.find((x) => x >= width) ?? widths[widths.length - 1];
  return `/resized${src.replace(/\.\w+$/, "")}-${w}.webp`;
}
