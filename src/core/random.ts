import type { Random } from "./types";

/** A string of `length` random digits; the first one is never 0 unless allowZero. */
export function randomDigits(random: Random, length: number, allowLeadingZero = false): string {
  let out = "";
  for (let i = 0; i < length; i++) {
    const min = i === 0 && !allowLeadingZero ? 1 : 0;
    out += String(min + Math.floor(random() * (10 - min)));
  }
  return out;
}

/** A random integer in [min, max]. */
export const randomInt = (random: Random, min: number, max: number): number =>
  min + Math.floor(random() * (max - min + 1));

/** A random element of a list. */
export const pick = <T>(random: Random, list: readonly T[]): T =>
  list[Math.floor(random() * list.length)] as T;

/** Two-digit zero-padded number. */
export const pad = (n: number, width = 2): string => String(n).padStart(width, "0");

/**
 * Calls `make` until it returns a string (some random bodies have no valid check digit,
 * e.g. a remainder of 10 where only 0-9 is allowed). Gives up after many tries, which in
 * practice never happens with a real random source.
 */
export function retry(make: () => string | null): string {
  for (let i = 0; i < 1000; i++) {
    const out = make();
    if (out !== null) return out;
  }
  /* c8 ignore next */
  throw new Error("latam-ids: could not generate a number");
}

/** A small deterministic generator (mulberry32) for reproducible examples and tests. */
export function seeded(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
