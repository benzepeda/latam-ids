/**
 * Uruguay.
 *
 * CI (Cédula de identidad, Dirección Nacional de Identificación Civil): 6 or 7 digits + check
 *   digit. Weights 2,9,8,7,6,3,4 over the 7 digits (a 6-digit number gets a leading 0),
 *   check = (10 - sum mod 10) mod 10. Written 1.234.567-2. DNIC does not publish the formula on
 *   its site, but it is the one used by government forms and widely documented:
 *   https://www.gub.uy/ministerio-interior/direccion-nacional-identificacion-civil
 *   https://ciuy.readthedocs.io/en/stable/about.html
 * RUT (DGI): 12 digits = 2-digit registration office (01-22) + 6-digit number (not 000000) +
 *   "001" + check digit. Weights 4,3,2,9,8,7,6,5,4,3,2, check = -sum mod 11 (10 is never valid).
 *   AGESIC data model, page 71: https://www.agesic.gub.uy/innovaportal/file/1634/1/modelo_de_datos.pdf
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/uy/rut.py
 */
import { digitsOf, mod, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { pad, randomDigits, randomInt, retry } from "../core/random";
import { thousands } from "../core/normalize";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export function ciCheckDigit(body: string): string {
  const sum = weightedSum(digitsOf(body.padStart(7, "0")), [2, 9, 8, 7, 6, 3, 4]);
  return String(mod(10 - (sum % 10), 10));
}

export function rutCheckDigit(body: string): string | null {
  const c = mod(-weightedSum(digitsOf(body), [4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]), 11);
  return c === 10 ? null : String(c);
}

const CI: DocumentDefinition = {
  type: "ci",
  name: { en: "Identity card (CI)", es: "Cédula de identidad (CI)" },
  example: "1.234.567-2",
  checksum: true,
  sources: [
    "https://www.gub.uy/ministerio-interior/direccion-nacional-identificacion-civil",
    "https://ciuy.readthedocs.io/en/stable/about.html",
  ],
  note: "The check-digit formula is the one used by government forms; DNIC does not publish it as a document.",
  chars: /^[0-9]*$/,
  shape: /^\d{7,8}$/,
  check: (n) => {
    if (n.length !== 7 && n.length !== 8)
      return lengthError("A CI", "6 or 7 digits and a check digit");
    if (/^0+$/.test(n.slice(0, -1))) return fail("invalid_format", "A CI cannot be zero.");
    if (ciCheckDigit(n.slice(0, -1)) !== n.slice(-1)) return checksumError("CI");
    return null;
  },
  format: (n) => `${thousands(n.slice(0, -1))}-${n.slice(-1)}`,
  generate: (random) => {
    const body = randomDigits(random, 7);
    return body + ciCheckDigit(body);
  },
};

const RUT: DocumentDefinition = {
  type: "rut",
  name: { en: "Tax Registry (RUT)", es: "Registro Único Tributario (RUT)" },
  example: "211234560019",
  checksum: true,
  sources: [
    "https://www.agesic.gub.uy/innovaportal/file/1634/1/modelo_de_datos.pdf",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/uy/rut.py",
  ],
  chars: /^[0-9]*$/,
  shape: /^\d{12}$/,
  check: (n) => {
    if (n.length !== 12) return lengthError("A RUT", "12 digits");
    const office = Number(n.slice(0, 2));
    if (office < 1 || office > 22)
      return fail("invalid_format", "The first two digits of a RUT go from 01 to 22.");
    if (n.slice(2, 8) === "000000")
      return fail("invalid_format", "Digits 3 to 8 of a RUT cannot be 000000.");
    if (n.slice(8, 11) !== "001") return fail("invalid_format", "Digits 9 to 11 of a RUT are 001.");
    if (rutCheckDigit(n.slice(0, 11)) !== n[11]) return checksumError("RUT");
    return null;
  },
  format: (n) => n,
  generate: (random) =>
    retry(() => {
      const body = pad(randomInt(random, 1, 22)) + randomDigits(random, 6) + "001";
      const c = rutCheckDigit(body);
      return c === null ? null : body + c;
    }),
};

export const uy: CountryDefinition = {
  code: "UY",
  name: { en: "Uruguay", es: "Uruguay" },
  documents: [CI, RUT],
};
