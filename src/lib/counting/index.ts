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

export * from "./characters";
export * from "./graphemes";
export * from "./words";
export * from "./bytes";
export * from "./lines";
export * from "./paragraphs";
export * from "./sentences";
export * from "./japanese-script";
export * from "./width-analysis";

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
    ...analyzeScript(text),
    ...analyzeWidth(text),
  };
}
