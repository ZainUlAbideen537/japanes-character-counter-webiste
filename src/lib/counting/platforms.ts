import Encoding from "encoding-japanese";
import { countCodePoints, countCodePointsWithoutWhitespace } from "./characters";
import { graphemeSegments } from "./graphemes";

/**
 * Platform-specific counts and simulations from the 17 Dec 2026
 * competitor/forum audit (docs/competitor-audit-2026-12-17.md).
 * X rules follow X's published Counting Characters documentation and
 * the open-source twitter-text v3 configuration (checked Dec 2026):
 * limit 280, weight 1 for U+0000–U+10FF / U+2000–U+200D /
 * U+2010–U+201F / U+2032–U+2037, weight 2 for everything else,
 * every emoji counts as 2, every URL counts as 23.
 * Novel-site figures are labelled estimates with the rule stated.
 */

const URL_PATTERN = /https?:\/\/[^\s]+|www\.[^\s]+/giu;
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

function codePointWeight(codePoint: number): number {
  if (
    codePoint <= 0x10ff ||
    (codePoint >= 0x2000 && codePoint <= 0x200d) ||
    (codePoint >= 0x2010 && codePoint <= 0x201f) ||
    (codePoint >= 0x2032 && codePoint <= 0x2037)
  ) {
    return 1;
  }
  return 2;
}

export interface XWeightedCount {
  weighted: number;
  remaining: number;
  urlCount: number;
}

export function xWeightedCount(text: string): XWeightedCount {
  const normalized = text.normalize("NFC");
  const urls = normalized.match(URL_PATTERN) ?? [];
  const withoutUrls = normalized.replace(URL_PATTERN, "");
  let weighted = urls.length * 23;
  for (const grapheme of graphemeSegments(withoutUrls)) {
    if (EMOJI_PATTERN.test(grapheme)) {
      weighted += 2;
    } else {
      for (const char of grapheme) {
        weighted += codePointWeight(char.codePointAt(0) ?? 0);
      }
    }
  }
  return { weighted, remaining: 280 - weighted, urlCount: urls.length };
}

/** Remove ruby readings: |漢字《かんじ》 / 漢字《かんじ》 -> 漢字. */
export function stripRuby(text: string): string {
  if (!text.includes("《")) return text;
  return text
    .replace(/\|([^《\n]+)《[^》\n]*》/g, "$1")
    .replace(/([^\s|《》]+)《[^》\n]*》/g, "$1");
}

export interface NovelEstimates {
  /** なろう系目安: ruby, whitespace and line breaks excluded. */
  narouStyle: number;
  /** pixiv系目安: whitespace/line breaks count, UTF-16 units. */
  pixivStyle: number;
}

export function novelEstimates(text: string): NovelEstimates {
  return {
    narouStyle: countCodePointsWithoutWhitespace(stripRuby(text)),
    pixivStyle: text.length,
  };
}

export interface EncodingBytes {
  shiftJis: number;
  eucJp: number;
  iso2022Jp: number;
}

/** Byte counts in legacy Japanese encodings (unmappable -> ?). */
export function encodingBytes(text: string): EncodingBytes {
  const codes = Encoding.stringToCode(text);
  const convert = (to: "SJIS" | "EUCJP" | "JIS") =>
    Encoding.convert(codes, { to, from: "UNICODE" }).length;
  return {
    shiftJis: convert("SJIS"),
    eucJp: convert("EUCJP"),
    iso2022Jp: convert("JIS"),
  };
}

export interface EntrySheetSimulation {
  /** Text after typical form behaviour: leading indent removed. */
  simulated: string;
  before: number;
  after: number;
  removedIndentChars: number;
}

/**
 * Entry-sheet form simulation （目安）: many web forms strip leading
 * full/half-width spaces on each line and collapse blank lines when
 * text is pasted. Shows how the count changes if that happens.
 */
export function entrySheetSimulation(text: string): EntrySheetSimulation {
  const lines = text.split("\n");
  let removed = 0;
  const stripped = lines.map((line) => {
    const match = line.match(/^[ \t　]+/u);
    if (match) removed += countCodePoints(match[0]);
    return line.replace(/^[ \t　]+/u, "");
  });
  const simulated = stripped
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  return {
    simulated,
    before: countCodePoints(text),
    after: countCodePoints(simulated),
    removedIndentChars: removed,
  };
}

export interface ManuscriptCells {
  /** Cells used on 20x20 manuscript paper, indent = 1 cell/paragraph. */
  cellsUsed: number;
  sheets: number;
}

/**
 * Cell-accurate manuscript estimate （目安）: 20 columns x 20 rows,
 * one indent cell at each paragraph start, line breaks end the row,
 * 。、！？ at a line end hang without taking a new cell.
 */
export function manuscriptCells(text: string): ManuscriptCells {
  if (text.trim() === "") return { cellsUsed: 0, sheets: 0 };
  const columns = 20;
  let cells = 0;
  let column = 0;
  let atParagraphStart = true;
  const advanceRow = () => {
    cells += columns - column;
    column = 0;
  };
  for (const grapheme of graphemeSegments(text)) {
    if (grapheme === "\n" || grapheme === "\r\n") {
      if (column > 0) advanceRow();
      atParagraphStart = true;
      continue;
    }
    if (atParagraphStart) {
      if (grapheme === "　" || grapheme === " ") continue;
      cells += 1;
      column += 1;
      atParagraphStart = false;
    }
    if (column >= columns) {
      if ("。、！？」』".includes(grapheme)) {
        cells += 1;
        advanceRow();
        continue;
      }
      advanceRow();
    }
    cells += 1;
    column += 1;
  }
  return { cellsUsed: cells, sheets: Math.ceil(cells / 400) };
}
