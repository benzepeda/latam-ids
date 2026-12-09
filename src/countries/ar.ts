/**
 * Argentina.
 *
 * DNI (RENAPER): 7 or 8 digits, no check digit (format only). Written 12.345.678.
 *   https://www.argentina.gob.ar/interior/renaper
 * CUIT / CUIL (ARCA, formerly AFIP; ANSES): 11 digits = type (20, 23, 24, 27 people; 30, 33, 34
 *   companies) + 8-digit number (the DNI for people) + check digit. Weights 5,4,3,2,7,6,5,4,3,2,
 *   check = 11 - (sum mod 11), 11 is written 0. When the result is 10 the agency issues the
 *   number with another type (23/24/33/34) instead, so a check of 10 is never valid.
 *   Written 20-12345678-3.
 *   https://www.afip.gob.ar/
 *   https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Identificaci%C3%B3n_Tributaria
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ar/cuit.py
 */
import { digitsOf, mod, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { thousands } from "../core/normalize";
import { pick, randomDigits, retry } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export const CUIT_TYPES = ["20", "23", "24", "27", "30", "33", "34"] as const;

/** Check digit 0-9, or null when the result would be 10 (never issued). */
export function cuitCheckDigit(body: string): string | null {
  const c = mod(11 - (weightedSum(digitsOf(body), [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11), 11);
  return c === 10 ? null : String(c);
}

const DNI: DocumentDefinition = {
  type: "dni",
  name: { en: "National Identity Document (DNI)", es: "Documento Nacional de Identidad (DNI)" },
  example: "12.345.678",
  checksum: false,
  sources: [
    "https://www.argentina.gob.ar/interior/renaper",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ar/dni.py",
  ],
  note: "No check digit exists: 7 or 8 digits.",
  chars: /^[0-9]*$/,
  shape: /^[1-9]\d{6,7}$/,
  check: (n) => {
    if (n.length !== 7 && n.length !== 8) return lengthError("A DNI", "7 or 8 digits");
    if (n[0] === "0") return fail("invalid_format", "A DNI does not start with 0.");
    return null;
  },
  format: thousands,
  generate: (random) => randomDigits(random, 8),
};

const CUIT: DocumentDefinition = {
  type: "cuit",
  name: {
    en: "Tax / labour ID (CUIT / CUIL)",
    es: "Clave Única de Identificación Tributaria / Laboral (CUIT / CUIL)",
  },
  example: "20-12345678-6",
  checksum: true,
  sources: [
    "https://www.afip.gob.ar/",
    "https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Identificaci%C3%B3n_Tributaria",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ar/cuit.py",
  ],
  chars: /^[0-9]*$/,
  shape: /^(20|23|24|27|30|33|34)\d{9}$/,
  check: (n) => {
    if (n.length !== 11) return lengthError("A CUIT/CUIL", "11 digits");
    if (!(CUIT_TYPES as readonly string[]).includes(n.slice(0, 2)))
      return fail("invalid_format", "A CUIT/CUIL starts with 20, 23, 24, 27, 30, 33 or 34.");
    if (cuitCheckDigit(n.slice(0, 10)) !== n[10]) return checksumError("CUIT/CUIL");
    return null;
  },
  format: (n) => `${n.slice(0, 2)}-${n.slice(2, 10)}-${n[10]}`,
  generate: (random) =>
    retry(() => {
      const body = pick(random, ["20", "27", "30", "23", "33"]) + randomDigits(random, 8);
      const c = cuitCheckDigit(body);
      return c === null ? null : body + c;
    }),
};

export const ar: CountryDefinition = {
  code: "AR",
  name: { en: "Argentina", es: "Argentina" },
  documents: [DNI, CUIT],
};
