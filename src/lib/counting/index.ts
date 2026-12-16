import {
  countCodePoints,
  countCodePointsWithoutWhitespace,
  countWhitespace,
} from "./characters";
import { countGraphemes } from "./graphemes";
import { countWords } from "./words";
import { countUtf8Bytes } from "./bytes";
import { countLines } from "./lines";
import { countParagraphs } from "./paragraphs";
import { countSentences } from "./sentences";
import { analyzeScript, type ScriptBreakdown } from "./japanese-script";
import { analyzeWidth, type WidthBreakdown } from "./width-analysis";
import {
  averageCharsPerLine,
  countHalfWidthAsHalf,
  countUtf16Units,
  longestSentenceChars,
  manuscriptConversion,
  readingTimeSeconds,
  speechTimeSeconds,
} from "./extras";

export * from "./characters";
export * from "./graphemes";
export * from "./words";
export * from "./bytes";
export * from "./lines";
export * from "./paragraphs";
export * from "./sentences";
export * from "./japanese-script";
export * from "./width-analysis";
export * from "./extras";

export interface TextStats extends ScriptBreakdown, WidthBreakdown {
  codePoints: number;
  codePointsNoWhitespace: number;
  graphemes: number;
  graphemesApproximate: boolean;
  words: number;
  wordsApproximate: boolean;
  bytes: number;
  lines: number;
  paragraphs: number;
  sentences: number;
  whitespace: number;
  utf16Units: number;
  halfWidthAsHalf: number;
  manuscriptSheets400: number;
  manuscriptRemaining400: number;
  readingTimeSeconds: number;
  speechTimeSeconds: number;
  averageCharsPerLine: number;
  longestSentenceChars: number;
}

export function analyzeText(text: string): TextStats {
  const graphemes = countGraphemes(text);
  const words = countWords(text);
  return {
    codePoints: countCodePoints(text),
    codePointsNoWhitespace: countCodePointsWithoutWhitespace(text),
    graphemes: graphemes.count,
    graphemesApproximate: graphemes.approximate,
    words: words.count,
    wordsApproximate: words.approximate,
    bytes: countUtf8Bytes(text),
    lines: countLines(text),
    paragraphs: countParagraphs(text),
    sentences: countSentences(text),
    whitespace: countWhitespace(text),
    utf16Units: countUtf16Units(text),
    halfWidthAsHalf: countHalfWidthAsHalf(text),
    manuscriptSheets400: manuscriptConversion(text).sheets400,
    manuscriptRemaining400: manuscriptConversion(text).remainingInSheet400,
    readingTimeSeconds: readingTimeSeconds(text),
    speechTimeSeconds: speechTimeSeconds(text),
    averageCharsPerLine: averageCharsPerLine(text),
    longestSentenceChars: longestSentenceChars(text),
    ...analyzeScript(text),
    ...analyzeWidth(text),
  };
}
