import { countCodePoints } from "./characters";

/**
 * Grapheme clusters = user-perceived characters (PRD 7.3).
 * Uses Intl.Segmenter("ja", grapheme) when available. Rendering and
 * Unicode versions can still cause differences, so this is presented
 * as 表示上の文字数, not absolute visual truth.
 * Fallback (no Intl.Segmenter): code points, flagged approximate.
 */
export function hasSegmenter(): boolean {
  return typeof Intl !== "undefined" && "Segmenter" in Intl;
}

export function countGraphemesFallback(text: string): number {
  return countCodePoints(text);
}

export function graphemeSegments(text: string): string[] {
  if (!hasSegmenter()) return Array.from(text);
  const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
  return [...segmenter.segment(text)].map((segment) => segment.segment);
}

export function countGraphemes(text: string): {
  count: number;
  approximate: boolean;
} {
  if (!hasSegmenter()) {
    return { count: countGraphemesFallback(text), approximate: true };
  }
  const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });
  const count = [...segmenter.segment(text)].length;
  return { count, approximate: false };
}
