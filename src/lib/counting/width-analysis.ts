/**
 * Full-width / half-width analysis (PRD 7.3). Input is never normalized.
 * Methodology (documented because ambiguous cases exist):
 * - 全角: East Asian Wide/Fullwidth ranges — kana, kanji, CJK
 *   punctuation, full-width ASCII forms (U+FF00–FF60), full-width
 *   signs (U+FFE0–FFE6) and the ideographic space U+3000.
 * - 半角: ASCII printable + space (U+0020–U+007E) and half-width
 *   katakana/forms (U+FF61–U+FF9F, U+FFE8–U+FFEE).
 * - その他: everything else (emoji, accented Latin, line breaks,
 *   combining marks, ZWJ, etc.). Emoji render wide on most devices
 *   but are not classified as 全角 here; the UI methodology says so.
 */
export interface WidthBreakdown {
  fullWidth: number;
  halfWidth: number;
  other: number;
}

function isFullWidth(cp: number): boolean {
  return (
    (cp >= 0x1100 && cp <= 0x115f) ||
    cp === 0x3000 ||
    (cp >= 0x2e80 && cp <= 0xa4cf && cp !== 0x303f) ||
    (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xfe10 && cp <= 0xfe19) ||
    (cp >= 0xfe30 && cp <= 0xfe6f) ||
    (cp >= 0xff00 && cp <= 0xff60) ||
    (cp >= 0xffe0 && cp <= 0xffe6) ||
    (cp >= 0x20000 && cp <= 0x2fffd) ||
    (cp >= 0x30000 && cp <= 0x3fffd)
  );
}

function isHalfWidth(cp: number): boolean {
  return (
    (cp >= 0x0020 && cp <= 0x007e) ||
    (cp >= 0xff61 && cp <= 0xff9f) ||
    (cp >= 0xffe8 && cp <= 0xffee)
  );
}

export function analyzeWidth(text: string): WidthBreakdown {
  const result: WidthBreakdown = { fullWidth: 0, halfWidth: 0, other: 0 };
  for (const char of text) {
    const cp = char.codePointAt(0) ?? 0;
    if (isFullWidth(cp)) result.fullWidth += 1;
    else if (isHalfWidth(cp)) result.halfWidth += 1;
    else result.other += 1;
  }
  return result;
}
