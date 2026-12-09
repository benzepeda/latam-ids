/**
 * Canada.
 *
 * SIN (Social Insurance Number, Employment and Social Development Canada): 9 digits, the last one
 *   a Luhn check digit. 0 is not assigned and 8 is not used as a first digit. Written 123 456 782.
 *   https://www.canada.ca/en/employment-social-development/services/sin.html
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ca/sin.py
 * BN (Business Number, Canada Revenue Agency): 9 digits (Luhn check digit), optionally followed by
 *   a program account: 2 letters (RT GST/HST, RP payroll, RC corporate income tax, RM import/export)
 *   and a 4-digit reference. Written 123456782 RT 0001.
 *   https://www.canada.ca/en/services/taxes/business-number.html
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ca/bn.py
 */
import { luhnCheckDigit, luhnValid } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { isDigits } from "../core/normalize";
import { pad, pick, randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

const PROGRAMS = ["RT", "RP", "RC", "RM"] as const;

const SIN: DocumentDefinition = {
  type: "sin",
  name: { en: "Social Insurance Number (SIN)", es: "Número de Seguro Social (SIN)" },
  example: "123 456 782",
  checksum: true,
  sources: [
    "https://www.canada.ca/en/employment-social-development/services/sin.html",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ca/sin.py",
  ],
  chars: /^[0-9]*$/,
  shape: /^[1-79]\d{8}$/,
  check: (n) => {
    if (n.length !== 9) return lengthError("A SIN", "9 digits");
    if (n[0] === "0" || n[0] === "8")
      return fail("invalid_format", "A SIN does not start with 0 or 8.");
    if (!luhnValid(n)) return checksumError("SIN");
    return null;
  },
  format: (n) => `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`,
  generate: (random) => {
    const body =
      pick(random, ["1", "2", "3", "4", "5", "6", "7", "9"]) + randomDigits(random, 7, true);
    return body + luhnCheckDigit(body);
  },
};

const BN: DocumentDefinition = {
  type: "bn",
  name: { en: "Business Number (BN)", es: "Número de empresa (BN)" },
  example: "123456782 RT 0001",
  checksum: true,
  sources: [
    "https://www.canada.ca/en/services/taxes/business-number.html",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ca/bn.py",
  ],
  note: "The 9-digit BN alone, or with a program account (RT, RP, RC or RM + 4 digits).",
  chars: /^[0-9A-Z]*$/,
  shape: /^\d{9}((RT|RP|RC|RM)\d{4})?$/,
  check: (n) => {
    if (n.length !== 9 && n.length !== 15)
      return lengthError("A BN", "9 digits, or 15 characters with the program account");
    if (!isDigits(n.slice(0, 9)))
      return fail("invalid_format", "The first 9 characters of a BN are digits.");
    if (n.length === 15) {
      if (!(PROGRAMS as readonly string[]).includes(n.slice(9, 11)))
        return fail("invalid_format", "The program of a BN account is RT, RP, RC or RM.");
      if (!isDigits(n.slice(11)))
        return fail("invalid_format", "The account reference of a BN is 4 digits.");
    }
    if (!luhnValid(n.slice(0, 9))) return checksumError("BN");
    return null;
  },
  format: (n) => (n.length === 15 ? `${n.slice(0, 9)} ${n.slice(9, 11)} ${n.slice(11)}` : n),
  generate: (random) => {
    const body = randomDigits(random, 8);
    const bn = body + luhnCheckDigit(body);
    return random() < 0.7 ? bn + pick(random, PROGRAMS) + pad(randomInt(random, 1, 9), 4) : bn;
  },
};

export const ca: CountryDefinition = {
  code: "CA",
  name: { en: "Canada", es: "Canadá" },
  documents: [SIN, BN],
};
