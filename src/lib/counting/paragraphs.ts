/**
 * Paragraphs (PRD 7.3): blocks separated by one or more blank lines.
 * Whitespace-only blocks (including lines of spaces/tabs/full-width
 * spaces) do not count as paragraphs.
 */
export function countParagraphs(text: string): number {
  if (text.trim() === "") return 0;
  const normalizedBreaks = text.replace(/\r\n|\r/g, "\n");
  return normalizedBreaks.split(/\n[^\S\n]*\n/).filter((block) => block.trim() !== "")
    .length;
}
