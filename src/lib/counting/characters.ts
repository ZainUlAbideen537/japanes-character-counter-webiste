/**
 * Character counting definitions (PRD 7.3).
 * - Code points: Unicode code points via Array.from (NOT UTF-16 units).
 * - Whitespace: Unicode White_Space property (ASCII space, tab, full-width
 *   space U+3000, NBSP, line breaks, etc.). Zero-width space U+200B is
 *   not White_Space and is therefore counted as a character.
 */
const WHITESPACE_RE = /\p{White_Space}/u;
const WHITESPACE_GLOBAL_RE = /\p{White_Space}/gu;
const LINE_BREAK_RE = /\r\n|\r|\n/g;

export function countCodePoints(text: string): number {
  return Array.from(text).length;
}

export function isWhitespace(char: string): boolean {
  return WHITESPACE_RE.test(char);
}

export function countWhitespace(text: string): number {
  return Array.from(text).filter((char) => WHITESPACE_RE.test(char)).length;
}

export function countCodePointsWithoutWhitespace(text: string): number {
  return countCodePoints(text.replace(WHITESPACE_GLOBAL_RE, ""));
}

export interface CustomCountOptions {
  includeWhitespace: boolean;
  includeLineBreaks: boolean;
  /** Remove emoji code points (pictographs, skin tones, ZWJ, VS16). */
  excludeEmoji?: boolean;
  /** Remove punctuation (category P) and symbols (category S). */
  excludePunctuationSymbols?: boolean;
  /** Remove HTML tags such as <p>...</p> before counting. */
  excludeHtmlTags?: boolean;
}

const EMOJI_RE = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\u200D\uFE0F]/gu;
const PUNCTUATION_SYMBOL_RE = /(?![\p{Extended_Pictographic}])[\p{P}\p{S}]/gu;
const HTML_TAG_RE = /<[^>]*>/g;

export function stripHtmlTags(text: string): string {
  return text.replace(HTML_TAG_RE, "");
}

/**
 * Count with explicit options for the limit meter / custom count.
 * Line breaks are whitespace too, so they are handled first: when line
 * breaks are included but other whitespace is not, breaks stay counted.
 */
export function countCustom(text: string, options: CustomCountOptions): number {
  let result = text;
  if (options.excludeHtmlTags) {
    result = stripHtmlTags(result);
  }
  if (options.excludeEmoji) {
    result = result.replace(EMOJI_RE, "");
  }
  if (options.excludePunctuationSymbols) {
    result = result.replace(PUNCTUATION_SYMBOL_RE, "");
  }
  if (!options.includeLineBreaks) {
    result = result.replace(LINE_BREAK_RE, "");
  }
  if (!options.includeWhitespace) {
    if (options.includeLineBreaks) {
      // Remove whitespace except line-break characters.
      result = Array.from(result)
        .filter((char) => char === "\n" || char === "\r" || !WHITESPACE_RE.test(char))
        .join("");
    } else {
      result = result.replace(WHITESPACE_GLOBAL_RE, "");
    }
  }
  return countCodePoints(result);
}
