/**
 * Japanese script breakdown (PRD 7.3) using Unicode Script property.
 * Notes / methodology:
 * - 漢字 = Script=Han (includes compatibility ideographs; the iteration
 *   mark 々 U+3005 is Script=Han and counted as kanji; 〆/ヶ follow
 *   their Unicode script assignment).
 * - ひらがな = Script=Hiragana, カタカナ = Script=Katakana plus the
 *   prolonged sound mark ー U+30FC (Unicode Script=Common, but counted
 *   as katakana here because that is how Japanese users read it).
 *   Half-width katakana ｱ-ﾝ are Script=Katakana; ・ is punctuation.
 * - 英字 = Script=Latin, 数字 = general category N,
 *   記号（句読点）= category P, その他の記号 = category S.
 * Categories can overlap (e.g. a full-width digit is both 数字 and
 * 全角), so the breakdown does not have to sum to the total.
 */
export interface ScriptBreakdown {
  hiragana: number;
  katakana: number;
  kanji: number;
  latin: number;
  numeric: number;
  punctuation: number;
  symbol: number;
}

const PATTERNS: Record<keyof ScriptBreakdown, RegExp> = {
  hiragana: /\p{Script=Hiragana}/u,
  katakana: /[\p{Script=Katakana}ー]/u,
  kanji: /\p{Script=Han}/u,
  latin: /\p{Script=Latin}/u,
  numeric: /\p{N}/u,
  punctuation: /\p{P}/u,
  symbol: /\p{S}/u,
};

export function analyzeScript(text: string): ScriptBreakdown {
  const result: ScriptBreakdown = {
    hiragana: 0,
    katakana: 0,
    kanji: 0,
    latin: 0,
    numeric: 0,
    punctuation: 0,
    symbol: 0,
  };
  for (const char of text) {
    (Object.keys(PATTERNS) as Array<keyof ScriptBreakdown>).forEach((key) => {
      if (PATTERNS[key].test(char)) result[key] += 1;
    });
  }
  return result;
}
