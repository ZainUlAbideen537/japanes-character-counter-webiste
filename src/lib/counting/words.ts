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

/** Non-overlapping occurrences of a chosen word/phrase. */
export function countOccurrences(text: string, needle: string): number {
  if (text === "" || needle === "") return 0;
  let count = 0;
  let index = text.indexOf(needle);
  while (index !== -1) {
    count += 1;
    index = text.indexOf(needle, index + needle.length);
  }
  return count;
}

const PARTICLES = new Set([
  "は",
  "が",
  "を",
  "に",
  "の",
  "へ",
  "と",
  "で",
  "も",
  "や",
  "か",
  "ね",
  "よ",
  "な",
  "だ",
  "です",
  "ます",
  "する",
  "した",
  "して",
  "いる",
  "ある",
  "こと",
  "もの",
  "ため",
  "から",
  "まで",
  "より",
]);

export interface WordFrequency {
  word: string;
  count: number;
}

/**
 * Frequent words using Japanese word segmentation (never space
 * splitting — that was a competitor bug). Particles and very common
 * auxiliaries are excluded so the list shows content words.
 */
export function wordFrequency(text: string, limit = 10): WordFrequency[] {
  if (text.trim() === "" || !hasSegmenter()) return [];
  const segmenter = new Intl.Segmenter("ja", { granularity: "word" });
  const counts = new Map<string, number>();
  for (const segment of segmenter.segment(text)) {
    if (!segment.isWordLike) continue;
    const word = segment.segment;
    if (PARTICLES.has(word)) continue;
    if (/^[0-9０-９]+$/.test(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([word, count]) => ({ word, count }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word, "ja"))
    .slice(0, limit);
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
