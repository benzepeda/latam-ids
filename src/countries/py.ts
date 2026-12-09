/**
 * Paraguay.
 *
 * CI (Cédula de identidad, Policía Nacional / Departamento de Identificaciones): digits only, no
 *   public check digit (format only). Written 1.234.567.
 *   https://www.identificaciones.gov.py/
 * RUC (DNIT, formerly SET): base number (the CI for people) + DV. Module 11 with base 11:
 *   digits from the right times 2, 3, 4…; r = sum mod 11; DV = 11 - r, or 0 when r is 0 or 1.
 *   Written 80012345-6.
 *   https://www.dnit.gov.py/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/py/ruc.py
 */
import { digitsOf, mod, weightedSum, weightsFromRight } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { thousands } from "../core/normalize";
import { randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export function rucCheckDigit(body: string): string {
  const values = digitsOf(body);
  return String(mod(-weightedSum(values, weightsFromRight(values.length)), 11) % 10);
}

const CI: DocumentDefinition = {
  type: "ci",
  name: { en: "Identity card (CI)", es: "Cédula de identidad (CI)" },
  example: "1.234.567",
  checksum: false,
  sources: ["https://www.identificaciones.gov.py/"],
  note: "No public check digit: 5 to 8 digits.",
  chars: /^[0-9]*$/,
  shape: /^[1-9]\d{4,7}$/,
  check: (n) => {
    if (n.length < 5 || n.length > 8) return lengthError("A CI", "5 to 8 digits");
    if (n[0] === "0") return fail("invalid_format", "A CI does not start with 0.");
    return null;
  },
  format: thousands,
  generate: (random) => randomDigits(random, randomInt(random, 6, 7)),
};

const RUC: DocumentDefinition = {
  type: "ruc",
  name: { en: "Taxpayer Registry (RUC)", es: "Registro Único de Contribuyentes (RUC)" },
  example: "80012345-0",
  checksum: true,
  sources: [
    "https://www.dnit.gov.py/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/py/ruc.py",
  ],
  note: "Write it with its DV.",
  chars: /^[0-9]*$/,
  shape: /^[1-9]\d{5,8}$/,
  check: (n) => {
    if (n.length < 6 || n.length > 9) return lengthError("A RUC with its DV", "6 to 9 digits");
    if (n[0] === "0") return fail("invalid_format", "A RUC does not start with 0.");
    if (rucCheckDigit(n.slice(0, -1)) !== n.slice(-1)) return checksumError("RUC");
    return null;
  },
  format: (n) => `${n.slice(0, -1)}-${n.slice(-1)}`,
  generate: (random) => {
    const body =
      random() < 0.4
        ? "800" + randomDigits(random, 5, true)
        : randomDigits(random, randomInt(random, 6, 7));
    return body + rucCheckDigit(body);
  },
};

export const py: CountryDefinition = {
  code: "PY",
  name: { en: "Paraguay", es: "Paraguay" },
  documents: [CI, RUC],
};
