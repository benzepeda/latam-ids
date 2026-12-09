/**
 * Bolivia. Format only: neither number has a public check digit.
 *
 * CI (Cédula de Identidad, SEGIP): 4 to 10 digits, optionally a 2-character complement
 *   (digit + letter, e.g. 1234567-1A) that SEGIP adds to tell apart duplicated numbers.
 *   The department extension written after it (LP, CB, SC, OR, PT, CH, TJ, BE/BN, PD/PA) is
 *   accepted and dropped from the normalized value.
 *   https://www.segip.gob.bo/
 * NIT (Servicio de Impuestos Nacionales): 5 to 12 digits.
 *   https://www.impuestos.gob.bo/
 */
import { fail, lengthError } from "../core/errors";
import { stripSeparators } from "../core/normalize";
import { pick, randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

/** Drops a trailing department extension when it follows a digit or a complement. */
export function normalizeCi(raw: string): string {
  const s = stripSeparators(raw);
  const m = /^(\d+(?:\d[A-Z])?)(LP|CB|SC|OR|PT|CH|TJ|BE|BN|PD|PA)$/.exec(s);
  return m ? (m[1] as string) : s;
}

const CI_RE = /^(\d{4,10}?)(\d[A-Z])?$/;

const CI: DocumentDefinition = {
  type: "ci",
  name: { en: "Identity card (CI)", es: "Cédula de identidad (CI)" },
  example: "1234567",
  checksum: false,
  sources: ["https://www.segip.gob.bo/"],
  note: "No public check digit. The complement (1A) is kept; the department extension (LP, SC…) is dropped.",
  chars: /^[0-9A-Z]*$/,
  shape: /^\d{5,10}(\d[A-Z])?$/,
  normalize: normalizeCi,
  check: (n) => {
    const m = CI_RE.exec(n);
    if (!m) {
      return /^\d+(\d[A-Z])?$/.test(n)
        ? lengthError("A CI", "4 to 10 digits")
        : fail("invalid_format", "A CI is digits with an optional complement like 1A.");
    }
    if (/^0/.test(n)) return fail("invalid_format", "A CI does not start with 0.");
    return null;
  },
  format: (n) => n.replace(/(\d[A-Z])$/, "-$1"),
  generate: (random) => {
    const base = randomDigits(random, randomInt(random, 6, 8));
    return random() < 0.3
      ? base + String(randomInt(random, 1, 9)) + pick(random, ["A", "B", "C", "D"])
      : base;
  },
};

const NIT: DocumentDefinition = {
  type: "nit",
  name: { en: "Tax Identification Number (NIT)", es: "Número de Identificación Tributaria (NIT)" },
  example: "1023456789",
  checksum: false,
  sources: ["https://www.impuestos.gob.bo/"],
  note: "No public check digit: 5 to 12 digits.",
  chars: /^[0-9]*$/,
  shape: /^[1-9]\d{4,11}$/,
  check: (n) => {
    if (n.length < 5 || n.length > 12) return lengthError("A NIT", "5 to 12 digits");
    if (n[0] === "0") return fail("invalid_format", "A NIT does not start with 0.");
    return null;
  },
  format: (n) => n,
  generate: (random) => randomDigits(random, pick(random, [7, 9, 10])),
};

export const bo: CountryDefinition = {
  code: "BO",
  name: { en: "Bolivia", es: "Bolivia" },
  documents: [CI, NIT],
};
