/** UTF-8 byte count (PRD 7.3). Never use string length for bytes. */
export function countUtf8Bytes(text: string): number {
  return new TextEncoder().encode(text).length;
}
