import { hasSegmenter } from "./graphemes";

/**
 * Sentence count is always an estimate (PRD 7.3): abbreviations,
 * ellipses and Japanese punctuation create edge cases.
 * Primary: Intl.Segmenter sentence granularity, counting segments
 * that contain at least one letter/number/kana/kanji.
 * Fallback: split on sentence-ending punctuation.
 */
const MEANINGFUL_RE = /[\p{L}\p{N}]/u;

export function countSentencesFallback(text: string): number {
  if (text.trim() === "") return 0;
  return text.split(/(?<=[。．.!?！？…])\s*/u).filter((part) => MEANINGFUL_RE.test(part))
    .length;
}

export function countSentences(text: string): number {
  if (text.trim() === "") return 0;
  if (!hasSegmenter()) return countSentencesFallback(text);
  const segmenter = new Intl.Segmenter("ja", { granularity: "sentence" });
  let count = 0;
  for (const segment of segmenter.segment(text)) {
    if (MEANINGFUL_RE.test(segment.segment)) count += 1;
  }
  return count;
}
