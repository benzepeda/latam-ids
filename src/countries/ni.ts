/**
 * Nicaragua.
 *
 * Cédula de identidad (Consejo Supremo Electoral): 000-000000-0000X =
 *   3-digit municipality of birth + date of birth DDMMYY + 4-digit correlative + check letter.
 *   Check letter: the 13 digits as an integer, mod 23, indexes "ABCDEFGHJKLMNPQRSTUVWXY"
 *   (no I, Ñ, O or Z). The CSE does not publish the formula; it is documented by the community:
 *   https://gist.github.com/buster95/468e8053d8dc02e98d726a01cc47f061
 *   Law: Ley 152, Ley de Identificación Ciudadana
 *   https://nicaragua.justia.com/nacionales/leyes/ley-de-identificacion-ciudadana-mar-5-1993/gdoc
 */
import { checksumError, fail, lengthError } from "../core/errors";
import { isValidShortDate } from "../core/date";
import { pad, randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXY";

export function cedulaLetter(digits: string): string {
  // 13 digits fit in a double exactly (< 2^53).
  return LETTERS[Number(digits) % 23] as string;
}

const CEDULA: DocumentDefinition = {
  type: "cedula",
  name: { en: "Identity card (cédula)", es: "Cédula de identidad" },
  example: "001-010190-0001N",
  checksum: true,
  sources: [
    "https://www.cse.gob.ni/",
    "https://gist.github.com/buster95/468e8053d8dc02e98d726a01cc47f061",
  ],
  note: "The check-letter formula is not published by the CSE; it is the one documented by the community. The date of birth is also checked.",
  chars: /^[0-9A-Z]*$/,
  shape: /^\d{13}[A-Z]$/,
  check: (n) => {
    if (n.length !== 14) return lengthError("A cédula", "13 digits and a letter");
    if (!/^\d{13}[A-Z]$/.test(n))
      return fail("invalid_format", "A cédula is 13 digits followed by a letter.");
    if (n.slice(0, 3) === "000")
      return fail("invalid_format", "The municipality code of a cédula cannot be 000.");
    if (!isValidShortDate(n.slice(7, 9) + n.slice(5, 7) + n.slice(3, 5), [1900, 2000]))
      return fail("invalid_date", "Digits 4 to 9 of a cédula must be a real date (DDMMYY).");
    if (cedulaLetter(n.slice(0, 13)) !== n[13]) return checksumError("cédula");
    return null;
  },
  format: (n) => `${n.slice(0, 3)}-${n.slice(3, 9)}-${n.slice(9)}`,
  generate: (random) => {
    const digits =
      pad(randomInt(random, 1, 999), 3) +
      pad(randomInt(random, 1, 28)) +
      pad(randomInt(random, 1, 12)) +
      randomDigits(random, 2, true) +
      randomDigits(random, 4, true);
    return digits + cedulaLetter(digits);
  },
};

export const ni: CountryDefinition = {
  code: "NI",
  name: { en: "Nicaragua", es: "Nicaragua" },
  documents: [CEDULA],
};
