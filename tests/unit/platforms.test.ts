import { describe, expect, it } from "vitest";
import {
  encodingBytes,
  entrySheetSimulation,
  manuscriptCells,
  novelEstimates,
  stripRuby,
  xWeightedCount,
} from "@/lib/counting/platforms";

const A = "こんにちは、世界！\nこれはテストです。";
const B = "ひらがな カタカナ 漢字 ABC 123　👨‍👩‍👧‍👦👍🏽";

describe("X weighted count", () => {
  it("counts Japanese as 2 and line break as 1", () => {
    // A: 18 Japanese/punct graphemes x2 + 1 line break x1 = 37
    expect(xWeightedCount(A).weighted).toBe(37);
    expect(xWeightedCount(A).remaining).toBe(243);
  });
  it("counts each emoji as 2 however complex", () => {
    // B: kana/kanji 10x2=20, spaces 3x1 + full-width space 2, ABC123 6x1, emoji 2x2
    expect(xWeightedCount(B).weighted).toBe(20 + 4 + 2 + 6 + 4);
  });
  it("counts every URL as 23", () => {
    const result = xWeightedCount("見て https://example.com/very/long/path です");
    expect(result.urlCount).toBe(1);
    expect(result.weighted).toBe(2 * 2 + 1 + 23 + 1 + 2 * 2);
  });
  it("140 Japanese characters exactly fill 280", () => {
    expect(xWeightedCount("あ".repeat(140)).remaining).toBe(0);
    expect(xWeightedCount("あ".repeat(141)).remaining).toBe(-2);
  });
});

describe("novel estimates", () => {
  it("strips ruby readings", () => {
    expect(stripRuby("|漢字《かんじ》を読む")).toBe("漢字を読む");
    expect(stripRuby("漢字《かんじ》")).toBe("漢字");
  });
  it("narou style excludes whitespace and ruby, pixiv includes all", () => {
    expect(novelEstimates(A)).toEqual({ narouStyle: 18, pixivStyle: 19 });
    expect(novelEstimates(B).pixivStyle).toBe(36);
  });
});

describe("encoding bytes", () => {
  it("matches LUFT figures for test A", () => {
    expect(encodingBytes(A)).toEqual({
      shiftJis: 37,
      eucJp: 37,
      iso2022Jp: 49,
    });
  });
});

describe("entry sheet simulation", () => {
  it("removes leading indent and reports the change", () => {
    const result = entrySheetSimulation("　志望理由です。\n　頑張ります。");
    expect(result.removedIndentChars).toBe(2);
    expect(result.after).toBe(result.before - 2);
    expect(result.simulated.startsWith("　")).toBe(false);
  });
});

describe("manuscript cells", () => {
  it("adds one indent cell per paragraph", () => {
    expect(manuscriptCells("あいう").cellsUsed).toBe(4);
    expect(manuscriptCells("")).toEqual({ cellsUsed: 0, sheets: 0 });
  });
  it("wraps at 20 columns", () => {
    const result = manuscriptCells("あ".repeat(30));
    expect(result.cellsUsed).toBe(31);
    expect(result.sheets).toBe(1);
  });
});
