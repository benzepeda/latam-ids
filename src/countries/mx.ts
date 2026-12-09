/**
 * México.
 *
 * RFC (Registro Federal de Contribuyentes, SAT):
 *   persona física 13 = 4 letters + date YYMMDD + 3-character homoclave (the last one is the check);
 *   persona moral  12 = 3 letters + date YYMMDD + 3-character homoclave.
 *   Check digit: values from "0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ Ñ", the 12 characters before
 *   it (left-padded with a space for companies) weighted 13..2, check = (11 - sum mod 11) mod 11,
 *   where 10 is written "A". Algorithm published by the SAT (document obtained through INFOMEX)
 *   and implemented by python-stdnum:
 *   https://www.infomex.org.mx/jspsi/documentos/2005/seguimiento/06101/0610100162005_065.doc
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mx/rfc.py
 * CURP (Clave Única de Registro de Población, RENAPO): 18 characters =
 *   4 letters + birth date YYMMDD + sex (H/M) + state (2) + 3 consonants + homoclave + check digit.
 *   The homoclave is a digit for people born before 2000 and a letter from 2000 on.
 *   Check digit: values from "0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ", the 17 characters weighted
 *   18..2, check = (10 - sum mod 10) mod 10. Instructivo normativo para la asignación de la CURP:
 *   https://www.gob.mx/curp/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mx/curp.py
 */
import { mod } from "../core/checksum";
import { isValidDate, isValidShortDate } from "../core/date";
import { checksumError, fail, lengthError } from "../core/errors";
import { pad, pick, randomDigits, randomInt, retry } from "../core/random";
import type { CountryDefinition, DocumentDefinition, Random } from "../core/types";

const RFC_ALPHABET = "0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ Ñ";
const CURP_ALPHABET = "0123456789ABCDEFGHIJKLMN&OPQRSTUVWXYZ";

/** State codes of the CURP (NE = born abroad). */
export const CURP_STATES = [
  "AS",
  "BC",
  "BS",
  "CC",
  "CH",
  "CL",
  "CM",
  "CS",
  "DF",
  "DG",
  "GR",
  "GT",
  "HG",
  "JC",
  "MC",
  "MN",
  "MS",
  "NE",
  "NL",
  "NT",
  "OC",
  "PL",
  "QR",
  "QT",
  "SL",
  "SP",
  "SR",
  "TC",
  "TL",
  "TS",
  "VZ",
  "YN",
  "ZS",
] as const;

/** Check character of an RFC from the 11 (company) or 12 (person) characters before it. */
export function rfcCheckDigit(body: string): string {
  const padded = body.padStart(12, " ");
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += RFC_ALPHABET.indexOf(padded[i] as string) * (13 - i);
  return RFC_ALPHABET[mod(11 - sum, 11)] as string;
}

export function curpCheckDigit(body: string): string {
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += CURP_ALPHABET.indexOf(body[i] as string) * (18 - i);
  return String(mod(10 - (sum % 10), 10));
}

const RFC_PERSON = /^[A-Z&Ñ]{4}\d{6}[0-9A-Z]{3}$/;
const RFC_COMPANY = /^[A-Z&Ñ]{3}\d{6}[0-9A-Z]{3}$/;

// Four-letter words the SAT and RENAPO never issue (they replace a letter); avoided by generate().
const AVOID =
  /^(BUE[IY]|CA[CGK][AO]|CO[GJ][AEIO]|CULO|FETO|GUEY|JOTO|KA[CGK][AO]|KOGE|KOJO|KULO|MAM[EO]|MEA[RS]|MEON|MION|MOCO|MULA|PED[AO]|PENE|PUT[AO]|QULO|RATA|RUIN)$/;

const letters = (random: Random, n: number, from = "ABCDEFGHIJKLMNOPQRSTUVWXYZ") =>
  Array.from({ length: n }, () => pick(random, from.split(""))).join("");

function randomDate(random: Random, from: number, to: number): string {
  const year = randomInt(random, from, to);
  return pad(year % 100) + pad(randomInt(random, 1, 12)) + pad(randomInt(random, 1, 28));
}

const RFC: DocumentDefinition = {
  type: "rfc",
  name: {
    en: "Federal Taxpayer Registry (RFC)",
    es: "Registro Federal de Contribuyentes (RFC)",
  },
  example: "MAPR850315H50",
  checksum: true,
  sources: [
    "https://www.infomex.org.mx/jspsi/documentos/2005/seguimiento/06101/0610100162005_065.doc",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mx/rfc.py",
  ],
  note: "Persona física (13 characters) and persona moral (12). A small share of RFCs issued long ago do not follow the check-digit rule; this library reports them as invalid_checksum.",
  chars: /^[0-9A-Z&Ñ]*$/,
  shape: /^[A-Z&Ñ]{3,4}\d{6}[0-9A-Z]{3}$/,
  check: (n) => {
    if (n.length !== 12 && n.length !== 13)
      return lengthError("An RFC", "13 characters (person) or 12 (company)");
    const re = n.length === 13 ? RFC_PERSON : RFC_COMPANY;
    if (!re.test(n))
      return fail(
        "invalid_format",
        n.length === 13
          ? "A person's RFC is 4 letters, 6 digits (YYMMDD) and a 3-character homoclave."
          : "A company's RFC is 3 letters, 6 digits (YYMMDD) and a 3-character homoclave.",
      );
    const date = n.slice(n.length - 9, n.length - 3);
    if (!isValidShortDate(date, [1900, 2000]))
      return fail("invalid_date", "The RFC date (YYMMDD) is not a real date.");
    if (!/^[1-9A-V][1-9A-Z][0-9A]$/.test(n.slice(-3)))
      return fail(
        "invalid_format",
        "The homoclave of the RFC has characters that are never issued.",
      );
    if (rfcCheckDigit(n.slice(0, -1)) !== n.slice(-1)) return checksumError("RFC");
    return null;
  },
  format: (n) => n,
  generate: (random) =>
    retry(() => {
      const person = random() < 0.6;
      const name = letters(random, person ? 4 : 3);
      if (AVOID.test(name)) return null;
      const body =
        name +
        randomDate(random, 1950, 2005) +
        pick(random, "123456789ABCDEFGHIJKLMNPQRSTUV".split("")) +
        pick(random, "123456789ABCDEFGHIJKLMNPQRSTUVWXYZ".split(""));
      return body + rfcCheckDigit(body);
    }),
};

const CURP: DocumentDefinition = {
  type: "curp",
  name: {
    en: "Unique Population Registry Code (CURP)",
    es: "Clave Única de Registro de Población (CURP)",
  },
  example: "MAPR850315HDFRRN05",
  checksum: true,
  sources: [
    "https://www.gob.mx/curp/",
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mx/curp.py",
  ],
  note: "Birth date, sex (H/M), state and check digit are checked.",
  chars: /^[0-9A-Z]*$/,
  shape: /^[A-Z]{4}\d{6}[A-Z]{6}[0-9A-Z]\d$/,
  check: (n) => {
    if (n.length !== 18) return lengthError("A CURP", "18 characters");
    if (!/^[A-Z]{4}\d{6}[A-Z]{6}[0-9A-Z]\d$/.test(n))
      return fail(
        "invalid_format",
        "A CURP is 4 letters, 6 digits (YYMMDD), 6 letters, a digit or letter and a digit.",
      );
    if (n[10] !== "H" && n[10] !== "M")
      return fail("invalid_format", "Character 11 of a CURP (sex) must be H or M.");
    if (!(CURP_STATES as readonly string[]).includes(n.slice(11, 13)))
      return fail("invalid_format", `"${n.slice(11, 13)}" is not a CURP state code.`);
    const century = /\d/.test(n[16] as string) ? 1900 : 2000;
    const year = century + Number(n.slice(4, 6));
    if (!isValidDate(year, Number(n.slice(6, 8)), Number(n.slice(8, 10))))
      return fail("invalid_date", "The birth date in the CURP (YYMMDD) is not a real date.");
    if (curpCheckDigit(n) !== n[17]) return checksumError("CURP");
    return null;
  },
  format: (n) => n,
  generate: (random) =>
    retry(() => {
      const name =
        letters(random, 1, "BCDFGHJLMNPRSTVZ") + letters(random, 1, "AEIOU") + letters(random, 2);
      if (AVOID.test(name)) return null;
      const before2000 = random() < 0.7;
      const body =
        name +
        randomDate(random, before2000 ? 1950 : 2000, before2000 ? 1999 : 2010) +
        pick(random, ["H", "M"]) +
        pick(random, CURP_STATES) +
        letters(random, 3, "BCDFGHJKLMNPQRSTVWXYZ") +
        (before2000 ? randomDigits(random, 1, true) : letters(random, 1));
      return body + curpCheckDigit(body);
    }),
};

export const mx: CountryDefinition = {
  code: "MX",
  name: { en: "Mexico", es: "México" },
  documents: [RFC, CURP],
};
