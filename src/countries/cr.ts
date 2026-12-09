/**
 * Costa Rica. None of these numbers has a check digit; the rules are structural.
 *
 * Identification types of the Ministerio de Hacienda (electronic invoicing):
 *   01 cédula física 9 digits, 02 cédula jurídica 10, 03 DIMEX 11 or 12, 04 NITE 10.
 *   https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm
 * Cédula física (TSE): province (1-9) + 4-digit volume (tomo) + 4-digit entry (asiento),
 *   written 1-0234-0567. The short forms 1-234-567 and 01-0234-0567 are accepted.
 * Cédula jurídica: class (2-5) + 3-digit type + 6-digit correlative, written 3-101-123456.
 *   Valid class/type pairs from the Registro Nacional and python-stdnum (stdnum/cr/cpj.py):
 *   https://rnpdigital.com/personas_juridicas/documentos/Consultas/Listado%20de%20Clases%20y%20Tipos%20Cedulas%20Juridicas.pdf
 * DIMEX (Documento de Identidad Migratorio para Extranjeros): 11 or 12 digits starting with 1.
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cr/cr.py
 * NITE (Número de Identificación Tributaria Especial): 10 digits.
 */
import { fail, lengthError } from "../core/errors";
import { stripSeparators } from "../core/normalize";
import { pad, pick, randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

const HACIENDA = "https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm";

const JURIDICA_TYPES: Record<string, readonly string[]> = {
  "2": ["100", "200", "300", "400"],
  "3": [
    "002",
    "003",
    "004",
    "005",
    "006",
    "007",
    "008",
    "009",
    "010",
    "011",
    "012",
    "013",
    "014",
    "101",
    "102",
    "103",
    "104",
    "105",
    "106",
    "107",
    "108",
    "109",
    "110",
  ],
  "4": ["000"],
  "5": ["001"],
};

/** Accepts 1-0234-0567, 1-234-567, 01-0234-0567, 102340567 and 0102340567. */
function normalizeFisica(raw: string): string {
  const parts = raw.trim().split(/[\s\-‐‑–—.]+/);
  let digits: string;
  if (parts.length === 3 && parts.every((p) => /^\d+$/.test(p))) {
    digits = String(Number(parts[0])) + parts[1]!.padStart(4, "0") + parts[2]!.padStart(4, "0");
  } else {
    digits = stripSeparators(raw);
  }
  return digits.length === 10 && digits.startsWith("0") ? digits.slice(1) : digits;
}

const FISICA: DocumentDefinition = {
  type: "cedula",
  name: { en: "Identity card (cédula física)", es: "Cédula de identidad (física)" },
  example: "1-0234-0567",
  checksum: false,
  sources: [HACIENDA, "https://www.tse.go.cr/"],
  note: "No check digit exists: province, length and digits are checked.",
  chars: /^[0-9]*$/,
  shape: /^[1-9]\d{8}$/,
  normalize: normalizeFisica,
  check: (n) => {
    if (n.length !== 9) return lengthError("A cédula física", "9 digits");
    if (n[0] === "0")
      return fail("invalid_format", "The province digit of a cédula goes from 1 to 9.");
    return null;
  },
  format: (n) => `${n[0]}-${n.slice(1, 5)}-${n.slice(5)}`,
  generate: (random) => String(randomInt(random, 1, 9)) + randomDigits(random, 8, true),
};

const JURIDICA: DocumentDefinition = {
  type: "cedula_juridica",
  name: { en: "Legal entity ID (cédula jurídica)", es: "Cédula jurídica" },
  example: "3-101-123456",
  checksum: false,
  sources: [
    HACIENDA,
    "https://rnpdigital.com/personas_juridicas/documentos/Consultas/Listado%20de%20Clases%20y%20Tipos%20Cedulas%20Juridicas.pdf",
  ],
  note: "No check digit exists: class, type and length are checked.",
  chars: /^[0-9]*$/,
  shape: /^[2-5]\d{9}$/,
  check: (n) => {
    if (n.length !== 10) return lengthError("A cédula jurídica", "10 digits");
    const types = JURIDICA_TYPES[n[0] as string];
    if (!types)
      return fail("invalid_format", "The class digit of a cédula jurídica goes from 2 to 5.");
    if (!types.includes(n.slice(1, 4)))
      return fail("invalid_format", `Type ${n.slice(1, 4)} does not exist for class ${n[0]}.`);
    return null;
  },
  format: (n) => `${n[0]}-${n.slice(1, 4)}-${n.slice(4)}`,
  generate: (random) => {
    const cls = pick(random, ["2", "3", "3", "3", "4", "5"]);
    return cls + pick(random, JURIDICA_TYPES[cls] as string[]) + randomDigits(random, 6, true);
  },
};

const DIMEX: DocumentDefinition = {
  type: "dimex",
  name: {
    en: "Foreign resident ID (DIMEX)",
    es: "Documento de Identidad Migratorio para Extranjeros (DIMEX)",
  },
  example: "155812345678",
  checksum: false,
  sources: [HACIENDA, "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cr/cr.py"],
  note: "No check digit exists: 11 or 12 digits starting with 1.",
  chars: /^[0-9]*$/,
  shape: /^1\d{10,11}$/,
  check: (n) => {
    if (n.length !== 11 && n.length !== 12) return lengthError("A DIMEX", "11 or 12 digits");
    if (n[0] !== "1") return fail("invalid_format", "A DIMEX starts with 1.");
    return null;
  },
  format: (n) => n,
  generate: (random) => "1" + pad(randomInt(random, 0, 99)) + randomDigits(random, 9, true),
};

const NITE: DocumentDefinition = {
  type: "nite",
  name: {
    en: "Special Tax Identification Number (NITE)",
    es: "Número de Identificación Tributaria Especial (NITE)",
  },
  example: "4000123456",
  checksum: false,
  sources: [HACIENDA],
  note: "No check digit exists: only 10 digits are checked.",
  chars: /^[0-9]*$/,
  shape: /^\d{10}$/,
  check: (n) => {
    if (n.length !== 10) return lengthError("A NITE", "10 digits");
    if (/^0+$/.test(n)) return fail("invalid_format", "A NITE cannot be all zeros.");
    return null;
  },
  format: (n) => n,
  generate: (random) => randomDigits(random, 10),
};

export const cr: CountryDefinition = {
  code: "CR",
  name: { en: "Costa Rica", es: "Costa Rica" },
  documents: [FISICA, JURIDICA, DIMEX, NITE],
};
