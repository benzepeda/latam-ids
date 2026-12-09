/**
 * República Dominicana.
 *
 * Cédula de identidad y electoral (JCE): 11 digits, the last one a Luhn check digit,
 *   written 001-1234567-8.
 *   https://jce.gob.do/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/cedula.py
 * RNC (Registro Nacional de Contribuyentes, DGII): 9 digits; weights 7,9,8,6,5,4,3,2 over the
 *   first 8, check = ((10 - sum mod 11) mod 9) + 1. Written 1-01-12345-6.
 *   https://dgii.gov.do/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/rnc.py
 *
 * python-stdnum keeps short lists of real numbers that were issued with a wrong check digit and
 * accepts them anyway. This library does not ship lists of real people's or companies' numbers,
 * so those few numbers are reported as invalid_checksum.
 */
import { digitsOf, luhnCheckDigit, luhnValid, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { isRepeated } from "../core/normalize";
import { randomDigits, pick } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export function rncCheckDigit(body: string): string {
  const sum = weightedSum(digitsOf(body), [7, 9, 8, 6, 5, 4, 3, 2]) % 11;
  return String(((10 - sum) % 9) + 1);
}

const LEGACY_NOTE =
  "A few numbers issued long ago with a wrong check digit are reported as invalid_checksum (no list of real numbers is shipped).";

const CEDULA: DocumentDefinition = {
  type: "cedula",
  name: { en: "Identity and electoral card (cédula)", es: "Cédula de identidad y electoral" },
  example: "001-1234567-3",
  checksum: true,
  sources: [
    "https://jce.gob.do/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/cedula.py",
  ],
  note: LEGACY_NOTE,
  chars: /^[0-9]*$/,
  shape: /^\d{11}$/,
  check: (n) => {
    if (n.length !== 11) return lengthError("A cédula", "11 digits");
    if (isRepeated(n)) return fail("invalid_format", "A cédula cannot repeat one digit.");
    if (!luhnValid(n)) return checksumError("cédula");
    return null;
  },
  format: (n) => `${n.slice(0, 3)}-${n.slice(3, 10)}-${n.slice(10)}`,
  generate: (random) => {
    const body =
      pick(random, ["001", "002", "031", "047", "223", "402"]) + randomDigits(random, 7, true);
    return body + luhnCheckDigit(body);
  },
};

const RNC: DocumentDefinition = {
  type: "rnc",
  name: { en: "National Taxpayer Registry (RNC)", es: "Registro Nacional de Contribuyentes (RNC)" },
  example: "1-01-23456-3",
  checksum: true,
  sources: [
    "https://dgii.gov.do/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/rnc.py",
  ],
  note: LEGACY_NOTE,
  chars: /^[0-9]*$/,
  shape: /^\d{9}$/,
  check: (n) => {
    if (n.length !== 9) return lengthError("An RNC", "9 digits");
    if (isRepeated(n)) return fail("invalid_format", "An RNC cannot repeat one digit.");
    if (rncCheckDigit(n.slice(0, 8)) !== n[8]) return checksumError("RNC");
    return null;
  },
  format: (n) => `${n[0]}-${n.slice(1, 3)}-${n.slice(3, 8)}-${n[8]}`,
  generate: (random) => {
    const body = pick(random, ["1", "4", "5"]) + randomDigits(random, 7, true);
    return body + rncCheckDigit(body);
  },
};

export const do_: CountryDefinition = {
  code: "DO",
  name: { en: "Dominican Republic", es: "República Dominicana" },
  documents: [CEDULA, RNC],
};
