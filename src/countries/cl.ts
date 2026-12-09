/**
 * Chile.
 *
 * RUT / RUN (Servicio de Impuestos Internos / Registro Civil): number + check character.
 *   Module 11: digits from the right times 2,3,4,5,6,7,2,3…, check = 11 - (sum mod 11),
 *   where 11 is written 0 and 10 is written K. Written 12.345.678-5.
 *   https://www.sii.cl/
 *   https://es.wikipedia.org/wiki/Rol_%C3%9Anico_Tributario
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cl/rut.py
 */
import { mod11Cycle7 } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { isDigits, stripSeparators, thousands } from "../core/normalize";
import { randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export function rutCheckCharacter(body: string): string {
  const c = mod11Cycle7(body);
  return c === 10 ? "K" : String(c);
}

const RUT: DocumentDefinition = {
  type: "rut",
  name: { en: "Tax / national ID (RUT / RUN)", es: "Rol Único Tributario / Nacional (RUT / RUN)" },
  example: "12.345.678-5",
  checksum: true,
  sources: [
    "https://www.sii.cl/",
    "https://es.wikipedia.org/wiki/Rol_%C3%9Anico_Tributario",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cl/rut.py",
  ],
  chars: /^[0-9K]*$/,
  shape: /^\d{6,8}[0-9K]$/,
  normalize: (raw) => stripSeparators(raw).replace(/^0+(?=\d)/, ""),
  check: (n) => {
    if (n.length < 7 || n.length > 9)
      return lengthError("A RUT", "6 to 8 digits and a check character");
    if (!isDigits(n.slice(0, -1)))
      return fail("invalid_format", "Only the last character of a RUT can be K.");
    if (rutCheckCharacter(n.slice(0, -1)) !== n.slice(-1)) return checksumError("RUT");
    return null;
  },
  format: (n) => `${thousands(n.slice(0, -1))}-${n.slice(-1)}`,
  generate: (random) => {
    const body = randomDigits(random, randomInt(random, 7, 8));
    return body + rutCheckCharacter(body);
  },
};

export const cl: CountryDefinition = {
  code: "CL",
  name: { en: "Chile", es: "Chile" },
  documents: [RUT],
};
