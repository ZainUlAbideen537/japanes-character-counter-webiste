/**
 * Lines (PRD 7.3): empty input = 0. Otherwise split on CRLF/CR/LF.
 * A trailing newline therefore adds one final empty line; this
 * convention is explained in the UI methodology.
 */
export function countLines(text: string): number {
  if (text === "") return 0;
  return text.split(/\r\n|\r|\n/).length;
}
