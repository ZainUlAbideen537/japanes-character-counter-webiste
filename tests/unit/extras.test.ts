import { describe, expect, it } from "vitest";
import {
  analyzeText,
  countCustom,
  countHalfWidthAsHalf,
  countOccurrences,
  countUtf16Units,
  manuscriptConversion,
  readingTimeSeconds,
  speechTimeSeconds,
  stripHtmlTags,
  wordFrequency,
} from "@/lib/counting";

const TEST_B = "ひらがな カタカナ 漢字 ABC 123　👨‍👩‍👧‍👦👍🏽";

describe("audit gap metrics", () => {
  it("UTF-16 units explain emoji inflation in other tools", () => {
    expect(countUtf16Units(TEST_B)).toBe(36);
    expect(analyzeText(TEST_B).utf16Units).toBe(36);
    expect(analyzeText(TEST_B).graphemes).toBe(23);
    expect(analyzeText(TEST_B).codePoints).toBe(30);
  });

  it("half-width counts as 0.5", () => {
    expect(countHalfWidthAsHalf(TEST_B)).toBe(25);
    expect(countHalfWidthAsHalf("あいうABC")).toBe(4.5);
    expect(countHalfWidthAsHalf("")).toBe(0);
  });

  it("manuscript 400 conversion", () => {
    expect(manuscriptConversion("")).toEqual({
      sheets400: 0,
      remainingInSheet400: 400,
    });
    expect(manuscriptConversion("あ".repeat(400))).toEqual({
      sheets400: 1,
      remainingInSheet400: 0,
    });
    expect(manuscriptConversion("あ".repeat(401))).toEqual({
      sheets400: 2,
      remainingInSheet400: 399,
    });
  });

  it("reading and speech time estimates", () => {
    expect(readingTimeSeconds("")).toBe(0);
    expect(readingTimeSeconds("あ".repeat(600))).toBe(60);
    expect(speechTimeSeconds("あ".repeat(600))).toBe(120);
    expect(readingTimeSeconds("あ い う")).toBe(1);
  });

  it("average per line and longest sentence", () => {
    const stats = analyzeText("あいうえお。\nかきく。");
    expect(stats.averageCharsPerLine).toBe(5.5);
    expect(stats.longestSentenceChars).toBe(6);
  });
});

describe("custom exclude rules", () => {
  it("exclude emoji", () => {
    expect(
      countCustom(TEST_B, {
        includeWhitespace: true,
        includeLineBreaks: true,
        excludeEmoji: true,
      }),
    ).toBe(21);
  });

  it("exclude punctuation and symbols", () => {
    expect(
      countCustom("こんにちは、世界！", {
        includeWhitespace: true,
        includeLineBreaks: true,
        excludePunctuationSymbols: true,
      }),
    ).toBe(7);
  });

  it("exclude HTML tags", () => {
    expect(stripHtmlTags("<p>あいう</p>")).toBe("あいう");
    expect(
      countCustom("<p>あいう</p>", {
        includeWhitespace: true,
        includeLineBreaks: true,
        excludeHtmlTags: true,
      }),
    ).toBe(3);
  });
});

describe("word tracker and frequency", () => {
  it("counts occurrences non-overlapping", () => {
    expect(countOccurrences("カタカナとカタカナ", "カタカナ")).toBe(2);
    expect(countOccurrences("あああ", "ああ")).toBe(1);
    expect(countOccurrences("テスト", "")).toBe(0);
  });

  it("frequent words use Japanese segmentation, not spaces", () => {
    const freq = wordFrequency("文字数を数える。文字数を数える。レポートを書く。");
    expect(freq[0].count).toBe(2);
    expect(freq.map((item) => item.word)).toContain("文字数");
    expect(freq.map((item) => item.word)).not.toContain("を");
  });

  it("empty text has no frequent words", () => {
    expect(wordFrequency("")).toEqual([]);
  });
});
