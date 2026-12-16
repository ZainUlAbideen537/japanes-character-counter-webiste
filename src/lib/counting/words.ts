import { hasSegmenter } from "./graphemes";

/**
 * Japanese word count (PRD 7.3). Japanese has no spaces between words,
 * so whitespace splitting is never used. Primary method:
 * Intl.Segmenter("ja", word) counting isWordLike segments.
 * Fallback approximation: Latin/digit runs count as one word each and
 * every kana/kanji character counts as one; always labelled 推定 in UI
 * when the fallback is used.
 */
export function countWordsFallback(text: string): number {
  const latinRuns = text.match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g) ?? [];
  const cjkChars =
    text.match(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/gu) ?? [];
  return latinRuns.length + cjkChars.length;
}

export function countWords(text: string): {
  count: number;
  approximate: boolean;
} {
  if (!hasSegmenter()) {
    return { count: countWordsFallback(text), approximate: true };
  }
  const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
  let count = 0;
  for (const segment of segmenter.segment(text)) {
    if (segment.isWordLike) count += 1;
  }
  return { count, approximate: false };
}
