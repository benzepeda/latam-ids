/**
 * Colombia.
 *
 * Cédula de ciudadanía (Registraduría Nacional del Estado Civil): up to 10 digits, no check digit
 *   (format only). Written with thousands dots: 1.234.567.890.
 *   https://www.registraduria.gov.co/
 * NIT (DIAN): base number + DV. DV = remainder of the sum of the digits (from the right) times
 *   3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71, mod 11; if the remainder is 0 or 1
 *   it is the DV, otherwise DV = 11 - remainder. Written 900.123.456-7.
 *   DIAN, Orden Administrativa 4 de 1989 / formulario RUT instructions:
 *   https://www.dian.gov.co/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/co/nit.py
 */
import { digitsOf, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { thousands } from "../core/normalize";
import { pick, randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

const NIT_WEIGHTS = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

export function nitCheckDigit(body: string): string {
  const r = weightedSum(digitsOf(body).reverse(), NIT_WEIGHTS) % 11;
  return String(r < 2 ? r : 11 - r);
}

const CC: DocumentDefinition = {
  type: "cc",
  name: { en: "Citizenship card (cédula de ciudadanía)", es: "Cédula de ciudadanía" },
  example: "1.023.456.789",
  checksum: false,
  sources: ["https://www.registraduria.gov.co/"],
  note: "No public check digit: 3 to 10 digits.",
  chars: /^[0-9]*$/,
  shape: /^[1-9]\d{2,9}$/,
  check: (n) => {
    if (n.length < 3 || n.length > 10)
      return lengthError("A cédula de ciudadanía", "3 to 10 digits");
    if (n[0] === "0") return fail("invalid_format", "A cédula does not start with 0.");
    return null;
  },
  format: thousands,
  generate: (random) => randomDigits(random, pick(random, [8, 10, 10])),
};

const NIT: DocumentDefinition = {
  type: "nit",
  name: { en: "Tax Identification Number (NIT)", es: "Número de Identificación Tributaria (NIT)" },
  example: "900.123.456-8",
  checksum: true,
  sources: [
    "https://www.dian.gov.co/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/co/nit.py",
  ],
  note: "Write it with its DV (verification digit).",
  chars: /^[0-9]*$/,
  shape: /^\d{8,16}$/,
  check: (n) => {
    if (n.length < 8 || n.length > 16) return lengthError("A NIT with its DV", "8 to 16 digits");
    if (/^0+$/.test(n.slice(0, -1))) return fail("invalid_format", "A NIT cannot be zero.");
    if (nitCheckDigit(n.slice(0, -1)) !== n.slice(-1)) return checksumError("NIT");
    return null;
  },
  format: (n) => `${thousands(n.slice(0, -1))}-${n.slice(-1)}`,
  generate: (random) => {
    const body =
      random() < 0.5
        ? "9" + randomDigits(random, 8, true)
        : randomDigits(random, randomInt(random, 8, 10));
    return body + nitCheckDigit(body);
  },
};

export const co: CountryDefinition = {
  code: "CO",
  name: { en: "Colombia", es: "Colombia" },
  documents: [CC, NIT],
};
