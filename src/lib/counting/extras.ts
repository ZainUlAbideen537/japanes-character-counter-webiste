import { countCodePoints, countCodePointsWithoutWhitespace } from "./characters";
import { countLines } from "./lines";
import { analyzeWidth } from "./width-analysis";
import { hasSegmenter } from "./graphemes";

/**
 * Extra metrics identified in the 16 Dec 2026 competitor audit
 * (docs/competitor-audit-2026-12-16.md). Every estimate states its
 * assumption; nothing here is presented as an official rule.
 */

/** UTF-16 code units — explains why some tools count emoji as 2+. */
export function countUtf16Units(text: string): number {
  return text.length;
}

/**
 * Half-width = 0.5 conversion: full-width and "other" count as 1,
 * half-width counts as 0.5. Whitespace follows its width class.
 */
export function countHalfWidthAsHalf(text: string): number {
  const width = analyzeWidth(text);
  return width.fullWidth + width.other + width.halfWidth * 0.5;
}

export interface ManuscriptConversion {
  /** Sheets of 400-character manuscript paper (400字詰め), rounded up. */
  sheets400: number;
  /** Characters that can still fit on the current 400 sheet. */
  remainingInSheet400: number;
}

/**
 * Manuscript-paper conversion. Based on the total character count
 * including whitespace/line breaks. Schools and publishers define
 * blank-cell and indent rules differently, so the UI labels this
 * as a guide （目安）, never as a universal rule.
 */
export function manuscriptConversion(text: string): ManuscriptConversion {
  const total = countCodePoints(text);
  if (total === 0) return { sheets400: 0, remainingInSheet400: 400 };
  const sheets400 = Math.ceil(total / 400);
  return { sheets400, remainingInSheet400: sheets400 * 400 - total };
}

/**
 * Reading/speech time estimates. Assumptions, stated in the UI:
 * silent reading 600 characters/minute, reading aloud 300/minute,
 * based on the count without whitespace. Rounded up to seconds.
 */
export function readingTimeSeconds(text: string): number {
  const count = countCodePointsWithoutWhitespace(text);
  return count === 0 ? 0 : Math.ceil((count / 600) * 60);
}

export function speechTimeSeconds(text: string): number {
  const count = countCodePointsWithoutWhitespace(text);
  return count === 0 ? 0 : Math.ceil((count / 300) * 60);
}

export function averageCharsPerLine(text: string): number {
  const lines = countLines(text);
  if (lines === 0) return 0;
  return Math.round((countCodePoints(text) / lines) * 10) / 10;
}

/** Longest sentence length in code points (estimate segmentation). */
export function longestSentenceChars(text: string): number {
  if (text.trim() === "") return 0;
  let parts: string[];
  if (hasSegmenter()) {
    const segmenter = new Intl.Segmenter("ja", { granularity: "sentence" });
    parts = [...segmenter.segment(text)].map((segment) => segment.segment);
  } else {
    parts = text.split(/(?<=[。．.!?！？…])\s*/u);
  }
  return parts.reduce((max, part) => Math.max(max, countCodePoints(part.trim())), 0);
}
