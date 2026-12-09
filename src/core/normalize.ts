/**
 * Separators people type between groups of a document number: spaces (including
 * non-breaking ones), dots, hyphens and dashes, slashes, commas, underscores.
 */
const SEPARATORS = /[\s.\-‐‑‒–—―/,_·]+/g;

/** Uppercases and removes separators. Accents are kept (Ñ matters in Mexican RFCs). */
export function stripSeparators(raw: string): string {
  return raw.replace(SEPARATORS, "").toUpperCase();
}

/** Only ASCII digits. */
export const isDigits = (s: string): boolean => /^[0-9]+$/.test(s);

/** Groups a string of digits with dots every three digits from the right (1.234.567). */
export function thousands(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

/** Splits a string into consecutive groups of the given sizes. */
export function groups(value: string, sizes: number[]): string[] {
  const out: string[] = [];
  let at = 0;
  for (const size of sizes) {
    out.push(value.slice(at, at + size));
    at += size;
  }
  return out;
}

/** True when every character is the same (00000000, 11111111111…). */
export const isRepeated = (s: string): boolean =>
  s.length > 1 && s.split("").every((c) => c === s[0]);
