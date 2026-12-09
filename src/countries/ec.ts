/**
 * Ecuador.
 *
 * Cédula (Registro Civil): 10 digits = province (01-24, 30 abroad, 50 per python-stdnum) +
 *   third digit 0-6 + correlative + check digit. Module 10: coefficients 2,1,2,1… from the left,
 *   products above 9 minus 9, and the total (check digit included) must be a multiple of 10.
 *   https://www.registrocivil.gob.ec/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ec/ci.py
 * RUC (SRI): 13 digits, by the third digit:
 *   0-5 natural person: the cédula + establishment (not 000);
 *   6 public entity: weights 3,2,7,6,5,4,3,2 over 8 digits, check at position 9, mod 11,
 *     then 4 digits of establishment (not 0000);
 *   9 private company: weights 4,3,2,7,6,5,4,3,2 over 9 digits, check at position 10, mod 11,
 *     then 3 digits of establishment (not 000).
 *   https://www.sri.gob.ec/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ec/ruc.py
 */
import { digitsOf, mod, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { pad, randomDigits, randomInt, retry } from "../core/random";
import type { CountryDefinition, DocumentDefinition, ValidationError } from "../core/types";

/** Sum of the folded 2,1,2,1… products (mod 10). */
function foldedSum(digits: string): number {
  return digitsOf(digits).reduce((sum, d, i) => {
    const v = d * (i % 2 === 0 ? 2 : 1);
    return sum + (v > 9 ? v - 9 : v);
  }, 0);
}

export function cedulaCheckDigit(body: string): string {
  return String(mod(10 - (foldedSum(body) % 10), 10));
}

const PUBLIC_WEIGHTS = [3, 2, 7, 6, 5, 4, 3, 2];
const PRIVATE_WEIGHTS = [4, 3, 2, 7, 6, 5, 4, 3, 2];

/** Mod 11 check digit, or null when the remainder gives 10 (never issued). */
export function rucCheckDigit(body: string, weights: number[]): string | null {
  const c = mod(11 - (weightedSum(digitsOf(body), weights) % 11), 11);
  return c === 10 ? null : String(c);
}

const validProvince = (n: string) => {
  const p = Number(n.slice(0, 2));
  return (p >= 1 && p <= 24) || p === 30 || p === 50;
};

function checkCedula(n: string, what = "cédula"): ValidationError | null {
  if (!validProvince(n))
    return fail(
      "invalid_format",
      `The first two digits of a ${what} (province) go from 01 to 24, or 30.`,
    );
  if (Number(n[2]) > 6)
    return fail("invalid_format", `The third digit of a ${what} goes from 0 to 6.`);
  if (foldedSum(n.slice(0, 10)) % 10 !== 0) return checksumError(what);
  return null;
}

const CEDULA: DocumentDefinition = {
  type: "cedula",
  name: { en: "Identity card (cédula)", es: "Cédula de identidad" },
  example: "171234567-5",
  checksum: true,
  sources: [
    "https://www.registrocivil.gob.ec/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ec/ci.py",
  ],
  chars: /^[0-9]*$/,
  shape: /^\d{10}$/,
  check: (n) => (n.length !== 10 ? lengthError("A cédula", "10 digits") : checkCedula(n)),
  format: (n) => `${n.slice(0, 9)}-${n[9]}`,
  generate: (random) => {
    const body =
      pad(randomInt(random, 1, 24)) +
      String(randomInt(random, 0, 5)) +
      randomDigits(random, 6, true);
    return body + cedulaCheckDigit(body);
  },
};

function checkPublic(n: string): ValidationError | null {
  if (n.slice(9) === "0000")
    return fail("invalid_format", "The establishment number of a RUC cannot be 0000.");
  if (rucCheckDigit(n.slice(0, 8), PUBLIC_WEIGHTS) !== n[8]) return checksumError("RUC");
  return null;
}

function checkNatural(n: string): ValidationError | null {
  if (n.slice(10) === "000")
    return fail("invalid_format", "The establishment number of a RUC cannot be 000.");
  return checkCedula(n, "RUC");
}

const RUC: DocumentDefinition = {
  type: "ruc",
  name: { en: "Taxpayer Registry (RUC)", es: "Registro Único de Contribuyentes (RUC)" },
  example: "1791234561001",
  checksum: true,
  sources: [
    "https://www.sri.gob.ec/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ec/ruc.py",
  ],
  note: "Natural person, public entity (third digit 6) and private company (third digit 9).",
  chars: /^[0-9]*$/,
  shape: /^\d{13}$/,
  check: (n) => {
    if (n.length !== 13) return lengthError("A RUC", "13 digits");
    if (!validProvince(n))
      return fail(
        "invalid_format",
        "The first two digits of a RUC (province) go from 01 to 24, or 30.",
      );
    const third = Number(n[2]);
    if (third < 6) return checkNatural(n);
    if (third === 6) return checkPublic(n) && checkNatural(n);
    if (third === 9) {
      if (!checkPublic(n)) return null;
      if (n.slice(10) === "000")
        return fail("invalid_format", "The establishment number of a RUC cannot be 000.");
      if (rucCheckDigit(n.slice(0, 9), PRIVATE_WEIGHTS) !== n[9]) return checksumError("RUC");
      return null;
    }
    return fail("invalid_format", "The third digit of a RUC is 0-6 or 9.");
  },
  format: (n) => n,
  generate: (random) =>
    retry(() => {
      const province = pad(randomInt(random, 1, 24));
      const kind = randomInt(random, 0, 2);
      if (kind === 0) return CEDULA.generate(random) + "001";
      if (kind === 1) {
        const body = province + "6" + randomDigits(random, 5, true);
        const c = rucCheckDigit(body, PUBLIC_WEIGHTS);
        return c === null ? null : body + c + "0001";
      }
      const body = province + "9" + randomDigits(random, 6, true);
      const c = rucCheckDigit(body, PRIVATE_WEIGHTS);
      return c === null ? null : body + c + "001";
    }),
};

export const ec: CountryDefinition = {
  code: "EC",
  name: { en: "Ecuador", es: "Ecuador" },
  documents: [CEDULA, RUC],
};
