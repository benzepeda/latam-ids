/**
 * Venezuela.
 *
 * Cédula de identidad (SAIME): V (Venezuelan) or E (foreigner) + number, no check digit
 *   (format only). Written V-12.345.678.
 *   https://www.saime.gob.ve/
 * RIF (Registro de Información Fiscal, SENIAT): type letter + 8 digits + check digit.
 *   Type values V=4, E=8, J=12, P=16, G=20; weights 3,2,7,6,5,4,3,2 over the 8 digits;
 *   check = 11 - (sum mod 11), where 10 and 11 become 0. Written J-12345678-9.
 *   https://www.seniat.gob.ve/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ve/rif.py
 */
import { digitsOf, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { thousands } from "../core/normalize";
import { pick, randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

const RIF_TYPES: Record<string, number> = { V: 4, E: 8, J: 12, P: 16, G: 20 };

export function rifCheckDigit(type: string, digits: string): string {
  const sum = (RIF_TYPES[type] as number) + weightedSum(digitsOf(digits), [3, 2, 7, 6, 5, 4, 3, 2]);
  return "00987654321"[sum % 11] as string;
}

const CEDULA: DocumentDefinition = {
  type: "cedula",
  name: { en: "Identity card (cédula)", es: "Cédula de identidad" },
  example: "V-12.345.678",
  checksum: false,
  sources: ["https://www.saime.gob.ve/"],
  note: "No check digit exists: V or E followed by up to 9 digits.",
  chars: /^[0-9VE]*$/,
  shape: /^[VE]\d{5,9}$/,
  check: (n) => {
    if (!/^[VE]/.test(n))
      return fail("invalid_format", "A cédula starts with V (Venezuelan) or E (foreigner).");
    if (!/^[VE]\d+$/.test(n))
      return fail("invalid_format", "After V or E a cédula has only digits.");
    if (n.length < 6 || n.length > 10)
      return lengthError("A cédula", "5 to 9 digits after the letter");
    if (n[1] === "0")
      return fail("invalid_format", "The number of a cédula does not start with 0.");
    return null;
  },
  format: (n) => `${n[0]}-${thousands(n.slice(1))}`,
  generate: (random) =>
    pick(random, ["V", "V", "E"]) + randomDigits(random, randomInt(random, 7, 8)),
};

const RIF: DocumentDefinition = {
  type: "rif",
  name: { en: "Tax Information Registry (RIF)", es: "Registro de Información Fiscal (RIF)" },
  example: "J-12345678-4",
  checksum: true,
  sources: [
    "https://www.seniat.gob.ve/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ve/rif.py",
  ],
  chars: /^[0-9VEJPG]*$/,
  shape: /^[VEJPG]\d{9}$/,
  check: (n) => {
    if (n.length !== 10) return lengthError("A RIF", "a letter and 9 digits");
    if (!/^[VEJPG]\d{9}$/.test(n))
      return fail("invalid_format", "A RIF is V, E, J, P or G followed by 9 digits.");
    if (rifCheckDigit(n[0] as string, n.slice(1, 9)) !== n[9]) return checksumError("RIF");
    return null;
  },
  format: (n) => `${n[0]}-${n.slice(1, 9)}-${n[9]}`,
  generate: (random) => {
    const type = pick(random, ["V", "E", "J", "J", "G"]);
    const digits = randomDigits(random, 8, true);
    return type + digits + rifCheckDigit(type, digits);
  },
};

export const ve: CountryDefinition = {
  code: "VE",
  name: { en: "Venezuela", es: "Venezuela" },
  documents: [CEDULA, RIF],
};
