/**
 * Spain.
 *
 * DNI (Documento Nacional de Identidad, Ministerio del Interior): 8 digits + control letter
 *   "TRWAGMYFPDXBNJZSQVHLCKE"[number mod 23]. Written 12345678Z.
 *   https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/dni.py
 * NIE (Número de Identidad de Extranjero): X, Y or Z + 7 digits + control letter; X, Y and Z
 *   count as 0, 1 and 2 and the letter is computed like the DNI's (same page).
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/nie.py
 * NIF of legal entities (formerly CIF), Orden EHA/451/2008: a letter for the legal form
 *   (A B C D E F G H J N P Q R S U V W) + 7 digits + a control character. The control is the Luhn
 *   check digit of the 7 digits, written either as that digit or as the letter "JABCDEFGHI"[digit].
 *   The order does not say which form each entity type uses and published sources conflict, so
 *   both forms are accepted (as python-stdnum does).
 *   https://www.boe.es/buscar/act.php?id=BOE-A-2008-3580
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/cif.py
 */
import { luhnCheckDigit } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { pick, randomDigits } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

const LETTERS = "TRWAGMYFPDXBNJZSQVHLCKE";
const ENTITY = "ABCDEFGHJNPQRSUVW";

export const dniLetter = (digits: string): string => LETTERS[Number(digits) % 23] as string;

export function cifControls(digits: string): string {
  const d = luhnCheckDigit(digits);
  return `${d}${"JABCDEFGHI"[d]}`;
}

const INTERIOR =
  "https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/";

const DNI: DocumentDefinition = {
  type: "dni",
  name: { en: "National Identity Document (DNI)", es: "Documento Nacional de Identidad (DNI)" },
  example: "12345678Z",
  checksum: true,
  sources: [INTERIOR, "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/dni.py"],
  chars: /^[0-9A-Z]*$/,
  shape: /^\d{8}[A-Z]$/,
  check: (n) => {
    if (n.length !== 9) return lengthError("A DNI", "8 digits and a letter");
    if (!/^\d{8}[A-Z]$/.test(n))
      return fail("invalid_format", "A DNI is 8 digits followed by a letter.");
    if (dniLetter(n.slice(0, 8)) !== n[8]) return checksumError("DNI");
    return null;
  },
  format: (n) => n,
  generate: (random) => {
    const digits = randomDigits(random, 8, true);
    return digits + dniLetter(digits);
  },
};

const NIE: DocumentDefinition = {
  type: "nie",
  name: { en: "Foreigner Identity Number (NIE)", es: "Número de Identidad de Extranjero (NIE)" },
  example: "X1234567L",
  checksum: true,
  sources: [INTERIOR, "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/nie.py"],
  chars: /^[0-9A-Z]*$/,
  shape: /^[XYZ]\d{7}[A-Z]$/,
  check: (n) => {
    if (n.length !== 9) return lengthError("A NIE", "a letter, 7 digits and a letter");
    if (!/^[XYZ]\d{7}[A-Z]$/.test(n))
      return fail("invalid_format", "A NIE is X, Y or Z, 7 digits and a letter.");
    if (dniLetter(String("XYZ".indexOf(n[0] as string)) + n.slice(1, 8)) !== n[8])
      return checksumError("NIE");
    return null;
  },
  format: (n) => n,
  generate: (random) => {
    const prefix = pick(random, ["X", "Y", "Z"]);
    const digits = randomDigits(random, 7, true);
    return prefix + digits + dniLetter(String("XYZ".indexOf(prefix)) + digits);
  },
};

const CIF: DocumentDefinition = {
  type: "cif",
  name: {
    en: "Tax ID of legal entities (NIF, formerly CIF)",
    es: "NIF de personas jurídicas (antes CIF)",
  },
  example: "B12345674",
  checksum: true,
  sources: [
    "https://www.boe.es/buscar/act.php?id=BOE-A-2008-3580",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/cif.py",
  ],
  note: "The control may be a digit or its letter (J, A-I) for every entity type: official sources do not settle which one each type uses.",
  chars: /^[0-9A-Z]*$/,
  shape: /^[ABCDEFGHJNPQRSUVW]\d{7}[0-9A-J]$/,
  check: (n) => {
    if (n.length !== 9)
      return lengthError("An entity NIF", "a letter, 7 digits and a control character");
    if (!ENTITY.includes(n[0] as string))
      return fail(
        "invalid_format",
        `An entity NIF starts with one of ${ENTITY.split("").join(", ")}.`,
      );
    if (!/^[A-Z]\d{7}[0-9A-Z]$/.test(n))
      return fail(
        "invalid_format",
        "An entity NIF is a letter, 7 digits and a control digit or letter.",
      );
    if (!cifControls(n.slice(1, 8)).includes(n[8] as string)) return checksumError("entity NIF");
    return null;
  },
  format: (n) => n,
  generate: (random) => {
    const digits = randomDigits(random, 7, true);
    const [digit, letter] = cifControls(digits).split("");
    return pick(random, ENTITY.split("")) + digits + (random() < 0.5 ? digit : letter);
  },
};

export const es: CountryDefinition = {
  code: "ES",
  name: { en: "Spain", es: "España" },
  documents: [DNI, NIE, CIF],
};
