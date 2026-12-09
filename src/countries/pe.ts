/**
 * Perú.
 *
 * DNI (RENIEC): 8 digits. The card also prints a separate check character next to the number,
 *   but it is not part of the DNI as it is used in forms, so only the 8 digits are validated
 *   (format only).
 *   https://www.gob.pe/235-documento-nacional-de-identidad-dni
 * RUC (SUNAT): 11 digits; prefix 10 (person with DNI), 15 (person without DNI), 17 (other person
 *   identifiers) or 20 (company); weights 5,4,3,2,7,6,5,4,3,2 over the first 10 digits,
 *   check = (11 - sum mod 11) mod 10.
 *   https://www.sunat.gob.pe/legislacion/ruc/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pe/ruc.py
 */
import { digitsOf, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { pick, randomDigits } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export function rucCheckDigit(body: string): string {
  return String((11 - (weightedSum(digitsOf(body), [5, 4, 3, 2, 7, 6, 5, 4, 3, 2]) % 11)) % 10);
}

const DNI: DocumentDefinition = {
  type: "dni",
  name: { en: "National Identity Document (DNI)", es: "Documento Nacional de Identidad (DNI)" },
  example: "12345678",
  checksum: false,
  sources: ["https://www.gob.pe/235-documento-nacional-de-identidad-dni"],
  note: "Only the 8 digits are checked; the separate check character printed on the card is not part of the number.",
  chars: /^[0-9]*$/,
  shape: /^\d{8}$/,
  check: (n) => {
    if (n.length !== 8) return lengthError("A DNI", "8 digits");
    if (/^0+$/.test(n)) return fail("invalid_format", "A DNI cannot be all zeros.");
    return null;
  },
  format: (n) => n,
  generate: (random) => randomDigits(random, 8, true),
};

const RUC: DocumentDefinition = {
  type: "ruc",
  name: { en: "Taxpayer Registry (RUC)", es: "Registro Único de Contribuyentes (RUC)" },
  example: "20123456786",
  checksum: true,
  sources: [
    "https://www.sunat.gob.pe/legislacion/ruc/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pe/ruc.py",
  ],
  chars: /^[0-9]*$/,
  shape: /^(10|15|17|20)\d{9}$/,
  check: (n) => {
    if (n.length !== 11) return lengthError("A RUC", "11 digits");
    if (!["10", "15", "17", "20"].includes(n.slice(0, 2)))
      return fail("invalid_format", "A RUC starts with 10, 15, 17 or 20.");
    if (rucCheckDigit(n.slice(0, 10)) !== n[10]) return checksumError("RUC");
    return null;
  },
  format: (n) => n,
  generate: (random) => {
    const body = pick(random, ["10", "20", "20", "15", "17"]) + randomDigits(random, 8, true);
    return body + rucCheckDigit(body);
  },
};

export const pe: CountryDefinition = {
  code: "PE",
  name: { en: "Peru", es: "Perú" },
  documents: [DNI, RUC],
};
