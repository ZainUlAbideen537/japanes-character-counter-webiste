import { describe, expect, it } from "vitest";
import {
  analyzeText,
  countCodePoints,
  countCodePointsWithoutWhitespace,
  countCustom,
  countGraphemes,
  countGraphemesFallback,
  countLines,
  countParagraphs,
  countSentences,
  countSentencesFallback,
  countUtf8Bytes,
  countWords,
  countWordsFallback,
} from "@/lib/counting";

describe("empty and basic text", () => {
  it("empty string is zero everywhere", () => {
    const stats = analyzeText("");
    expect(stats.codePoints).toBe(0);
    expect(stats.codePointsNoWhitespace).toBe(0);
    expect(stats.graphemes).toBe(0);
    expect(stats.words).toBe(0);
    expect(stats.bytes).toBe(0);
    expect(stats.lines).toBe(0);
    expect(stats.paragraphs).toBe(0);
    expect(stats.sentences).toBe(0);
    expect(stats.whitespace).toBe(0);
  });

  it("ASCII text", () => {
    expect(countCodePoints("Hello")).toBe(5);
    expect(countUtf8Bytes("Hello")).toBe(5);
    expect(countWords("Hello world").count).toBe(2);
  });

  it("hiragana, katakana, kanji", () => {
    const stats = analyzeText("ひらがなカタカナ漢字");
    expect(stats.hiragana).toBe(4);
    expect(stats.katakana).toBe(4);
    expect(stats.kanji).toBe(2);
    expect(stats.codePoints).toBe(10);
    expect(stats.bytes).toBe(30);
  });

  it("mixed Japanese/Latin (audit Test A)", () => {
    const stats = analyzeText("こんにちは、世界！\nこれはテストです。");
    expect(stats.codePoints).toBe(19);
    expect(stats.codePointsNoWhitespace).toBe(18);
    expect(stats.graphemes).toBe(19);
    expect(stats.words).toBe(6);
    expect(stats.bytes).toBe(55);
    expect(stats.lines).toBe(2);
    expect(stats.paragraphs).toBe(1);
    expect(stats.sentences).toBe(2);
  });

  it("edge-case mix (audit Test B)", () => {
    const stats = analyzeText("ひらがな カタカナ 漢字 ABC 123　👨‍👩‍👧‍👦👍🏽");
    expect(stats.codePoints).toBe(30);
    expect(stats.codePointsNoWhitespace).toBe(25);
    expect(stats.graphemes).toBe(23);
    expect(stats.words).toBe(8);
    expect(stats.bytes).toBe(76);
    expect(stats.hiragana).toBe(4);
    expect(stats.katakana).toBe(4);
    expect(stats.kanji).toBe(2);
    expect(stats.latin).toBe(3);
    expect(stats.numeric).toBe(3);
    expect(stats.whitespace).toBe(5);
    expect(stats.symbol).toBe(6);
    expect(stats.fullWidth).toBe(11);
    expect(stats.halfWidth).toBe(10);
    expect(stats.other).toBe(9);
  });
});

describe("whitespace handling", () => {
  it("ASCII spaces, tabs, full-width spaces, NBSP", () => {
    expect(countCodePointsWithoutWhitespace("あ い\tう\u3000え\u00A0お")).toBe(5);
    expect(analyzeText("あ い\tう\u3000え\u00A0お").whitespace).toBe(4);
  });

  it("leading/trailing whitespace is preserved in total, removed in no-whitespace", () => {
    expect(countCodePoints("  あ  ")).toBe(5);
    expect(countCodePointsWithoutWhitespace("  あ  ")).toBe(1);
  });

  it("zero-width space is not whitespace", () => {
    expect(countCodePointsWithoutWhitespace("あ\u200Bい")).toBe(3);
  });

  it("custom count options", () => {
    const text = "あ い\nう";
    expect(countCustom(text, { includeWhitespace: true, includeLineBreaks: true })).toBe(
      5,
    );
    expect(
      countCustom(text, { includeWhitespace: false, includeLineBreaks: false }),
    ).toBe(3);
    expect(countCustom(text, { includeWhitespace: false, includeLineBreaks: true })).toBe(
      4,
    );
    expect(countCustom(text, { includeWhitespace: true, includeLineBreaks: false })).toBe(
      4,
    );
  });
});

describe("line breaks and paragraphs", () => {
  it("LF / CRLF / CR", () => {
    expect(countLines("あ\nい")).toBe(2);
    expect(countLines("あ\r\nい")).toBe(2);
    expect(countLines("あ\rい")).toBe(2);
    expect(countLines("あ\r\nい\rう\nえ")).toBe(4);
  });

  it("trailing newline adds a final empty line", () => {
    expect(countLines("あ\n")).toBe(2);
    expect(countLines("あ")).toBe(1);
  });

  it("paragraphs separated by blank lines", () => {
    expect(countParagraphs("一段落目。\n\n二段落目。")).toBe(2);
    expect(countParagraphs("一段落目。\n\n\n\n二段落目。")).toBe(2);
    expect(countParagraphs("行1\n行2")).toBe(1);
  });

  it("whitespace-only paragraphs do not count", () => {
    expect(countParagraphs("　\n\n  \t\n\n本文")).toBe(1);
    expect(countParagraphs("   \n　")).toBe(0);
  });
});

describe("unicode and emoji", () => {
  it("supplementary code points count once, not as UTF-16 units", () => {
    expect("𠮷".length).toBe(2);
    expect(countCodePoints("𠮷")).toBe(1);
    expect(countUtf8Bytes("𠮷")).toBe(4);
  });

  it("single, skin-tone and ZWJ family emoji", () => {
    expect(countGraphemes("😀").count).toBe(1);
    expect(countCodePoints("👍🏽")).toBe(2);
    expect(countGraphemes("👍🏽").count).toBe(1);
    expect(countCodePoints("👨‍👩‍👧‍👦")).toBe(7);
    expect(countGraphemes("👨‍👩‍👧‍👦").count).toBe(1);
    expect(countUtf8Bytes("👨‍👩‍👧‍👦")).toBe(25);
  });

  it("combining marks and composed/decomposed forms", () => {
    expect(countCodePoints("が")).toBe(1);
    expect(countCodePoints("か\u3099")).toBe(2);
    expect(countGraphemes("か\u3099").count).toBe(1);
    expect(countCodePoints("e\u0301")).toBe(2);
    expect(countGraphemes("e\u0301").count).toBe(1);
  });

  it("grapheme fallback is code points", () => {
    expect(countGraphemesFallback("👨‍👩‍👧‍👦")).toBe(7);
  });
});

describe("words and sentences", () => {
  it("Japanese words without spaces", () => {
    expect(countWords("これはテストです。").count).toBe(4);
  });

  it("word fallback approximation", () => {
    // Latin run (1) + kana/kanji characters (これはテストです = 8)
    expect(countWordsFallback("test これはテストです")).toBe(9);
  });

  it("sentences estimate", () => {
    expect(countSentences("今日は晴れです。明日も晴れるでしょう！本当ですか？")).toBe(3);
    expect(countSentences("句読点のない文")).toBe(1);
    expect(countSentencesFallback("今日は晴れです。明日も晴れるでしょう！")).toBe(2);
  });
});

describe("script and width classification", () => {
  it("full-width and half-width punctuation", () => {
    const stats = analyzeText("、。！？,.!?");
    expect(stats.punctuation).toBe(8);
    expect(stats.fullWidth).toBe(4);
    expect(stats.halfWidth).toBe(4);
  });

  it("full-width Latin/digits are Latin/numeric and full-width", () => {
    const stats = analyzeText("Ａ１");
    expect(stats.latin).toBe(1);
    expect(stats.numeric).toBe(1);
    expect(stats.fullWidth).toBe(2);
    expect(stats.halfWidth).toBe(0);
  });

  it("half-width katakana counts as katakana and half-width", () => {
    const stats = analyzeText("ｱｲｳ");
    expect(stats.katakana).toBe(3);
    expect(stats.halfWidth).toBe(3);
  });

  it("prolonged sound mark counts as katakana; iteration mark as kanji", () => {
    expect(analyzeText("ラーメン").katakana).toBe(4);
    expect(analyzeText("人々").kanji).toBe(2);
  });

  it("Japanese punctuation", () => {
    const stats = analyzeText("「こんにちは」。");
    expect(stats.punctuation).toBe(3);
    expect(stats.hiragana).toBe(5);
  });
});

describe("long text", () => {
  it("handles long input correctly", () => {
    const text = "あ".repeat(100_000);
    const stats = analyzeText(text);
    expect(stats.codePoints).toBe(100_000);
    expect(stats.bytes).toBe(300_000);
    expect(stats.hiragana).toBe(100_000);
    expect(stats.lines).toBe(1);
  });
});
