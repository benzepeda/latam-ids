/**
 * Guatemala.
 *
 * CUI (Código Único de Identificación, the number on the DPI): 13 digits =
 *   8-digit correlative + 1 check digit + 2-digit department (01-22) + 2-digit municipality.
 *   RENAP describes the structure (8 digits assigned by the system plus a check digit, then the
 *   department and municipality of registration) but does not publish the check-digit formula:
 *   https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf
 *   The formula used here (sum of digit i × (i + 2) over the 8 digits, mod 11 = check digit) is the
 *   one used by every public validator, e.g. https://lu1tr0n.github.io/nationid/documents/gt.html
 *   Municipalities per department follow the current 340-municipality division (INE Guatemala):
 *   https://en.wikipedia.org/wiki/Municipalities_of_Guatemala
 * NIT: digits + check character (0-9 or K), mod 11 with weights 2, 3, 4… from the right.
 *   SAT, FEL "Reglas y validaciones" (page 58):
 *   https://portal.sat.gob.gt/portal/descarga/6524/factura-electronica-fel/25542/fel-reglas-y-validaciones.pdf
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gt/nit.py
 */
import { digitsOf, mod, weightedSum, weightsFromRight } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { isDigits, stripSeparators } from "../core/normalize";
import { pad, randomDigits, randomInt, retry } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

/** Municipalities per department, 01 Guatemala … 22 Jutiapa. */
export const GT_MUNICIPALITIES = [
  17, 8, 16, 16, 14, 14, 19, 8, 24, 21, 9, 30, 33, 21, 8, 17, 14, 5, 11, 11, 7, 17,
] as const;

/** Remainder of the CUI weighted sum: the check digit when it is below 10. */
export function cuiRemainder(body: string): number {
  return weightedSum(digitsOf(body), [2, 3, 4, 5, 6, 7, 8, 9]) % 11;
}

export function nitCheckCharacter(body: string): string {
  const values = digitsOf(body);
  const c = mod(-weightedSum(values, weightsFromRight(values.length)), 11);
  return c === 10 ? "K" : String(c);
}

const CUI: DocumentDefinition = {
  type: "cui",
  name: {
    en: "Personal Identification Code (CUI / DPI)",
    es: "Código Único de Identificación (CUI / DPI)",
  },
  example: "1234 56789 0101",
  checksum: true,
  sources: [
    "https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf",
    "https://lu1tr0n.github.io/nationid/documents/gt.html",
  ],
  note: "RENAP publishes the structure but not the check-digit formula; the formula used is the one of every public validator. Department and municipality codes are also checked.",
  chars: /^[0-9]*$/,
  shape: /^\d{13}$/,
  check: (n) => {
    if (n.length !== 13) return lengthError("A CUI", "13 digits");
    const department = Number(n.slice(9, 11));
    const municipality = Number(n.slice(11, 13));
    const max = GT_MUNICIPALITIES[department - 1];
    if (max === undefined)
      return fail("invalid_format", "The department code of a CUI goes from 01 to 22.");
    if (municipality < 1 || municipality > max)
      return fail(
        "invalid_format",
        `Department ${pad(department)} has municipalities 01 to ${pad(max)}.`,
      );
    if (cuiRemainder(n.slice(0, 8)) !== Number(n[8])) return checksumError("CUI");
    return null;
  },
  format: (n) => `${n.slice(0, 4)} ${n.slice(4, 9)} ${n.slice(9)}`,
  generate: (random) =>
    retry(() => {
      const body = randomDigits(random, 8);
      const r = cuiRemainder(body);
      if (r > 9) return null;
      const department = randomInt(random, 1, 22);
      const municipality = randomInt(random, 1, GT_MUNICIPALITIES[department - 1] as number);
      return `${body}${r}${pad(department)}${pad(municipality)}`;
    }),
};

const NIT: DocumentDefinition = {
  type: "nit",
  name: { en: "Tax Identification Number (NIT)", es: "Número de Identificación Tributaria (NIT)" },
  example: "1234567-9",
  checksum: true,
  sources: [
    "https://portal.sat.gob.gt/portal/descarga/6524/factura-electronica-fel/25542/fel-reglas-y-validaciones.pdf",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gt/nit.py",
  ],
  chars: /^[0-9K]*$/,
  shape: /^\d{1,11}[0-9K]$/,
  // Leading zeros are not significant in a Guatemalan NIT.
  normalize: (raw) => stripSeparators(raw).replace(/^0+(?=.)/, ""),
  check: (n) => {
    if (n.length < 2 || n.length > 12) return lengthError("A NIT", "2 to 12 characters");
    if (!isDigits(n.slice(0, -1)))
      return fail("invalid_format", "Only the last character of a NIT can be K.");
    if (nitCheckCharacter(n.slice(0, -1)) !== n.slice(-1)) return checksumError("NIT");
    return null;
  },
  format: (n) => `${n.slice(0, -1)}-${n.slice(-1)}`,
  generate: (random) => {
    const body = randomDigits(random, randomInt(random, 6, 8));
    return body + nitCheckCharacter(body);
  },
};

export const gt: CountryDefinition = {
  code: "GT",
  name: { en: "Guatemala", es: "Guatemala" },
  documents: [CUI, NIT],
};
