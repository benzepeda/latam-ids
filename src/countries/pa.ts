/**
 * Panamá. Format only: no check digit is verified.
 *
 * Cédula (Tribunal Electoral): prefix-tomo-asiento, where the prefix is
 *   a province or comarca 1-13 (8-123-456), optionally followed by AV (registered before the
 *   current system, 8AV-123-456) or PI (indigenous population, 8PI-123-456), or
 *   PE (Panamanian born abroad), E (foreigner), N (naturalised).
 *   https://www.tribunal-electoral.gob.pa/
 *   Because tomo and asiento have variable length, the hyphens are significant and are kept in
 *   the normalized value (leading zeros of each part are dropped).
 * RUC (DGI): for people, the cédula; for companies, the registration numbers joined by hyphens
 *   (e.g. 1234567-1-123456). It comes with a 2-digit "dígito verificador" (DV) computed by the
 *   DGI. The DV algorithm is not published in a form we could verify against an official source,
 *   so the DV is accepted and kept but NOT checked.
 *   https://dgi.mef.gob.pa/Preguntas/ruc.php
 *   https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Panama-TIN.pdf
 */
import { fail, lengthError } from "../core/errors";
import { pick, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition, Random } from "../core/types";

const CEDULA_RE = /^(PE|E|N|(?:1[0-3]|[1-9])(?:AV|PI)?)-(\d{1,4})-(\d{1,6})$/;
const JURIDICA_RE = /^\d{1,10}-\d{1,5}-\d{1,7}$/;

/** Uppercase, any run of separators becomes one hyphen, leading zeros of each part dropped. */
export function normalizeParts(raw: string): string {
  const parts = raw
    .trim()
    .toUpperCase()
    .split(/[\s.\-‐‑–—_/]+/)
    .filter((p) => p !== "");
  return parts.map((p) => p.replace(/^0+(?=\d)/, "")).join("-");
}

const DV_RE = /[\s-]*D\.?\s*V\.?[\s:-]*(\d{1,2})\s*$/i;

function normalizeRuc(raw: string): string {
  const dv = DV_RE.exec(raw);
  const base = normalizeParts(dv ? raw.slice(0, dv.index) : raw);
  return dv ? `${base} DV ${dv[1]!.padStart(2, "0")}` : base;
}

const HYPHENS = "Panamanian numbers need their hyphens (8-123-456).";

function checkCedula(n: string) {
  if (!n.includes("-")) return fail("invalid_format", HYPHENS);
  const m = CEDULA_RE.exec(n);
  if (!m) {
    return /^[^-]+-\d+-\d+$/.test(n) && /^(?:PE|E|N|\d{1,2}(?:AV|PI)?)-/.test(n)
      ? lengthError(
          "The parts of a cédula",
          "a prefix 1-13, PE, E or N, up to 4 digits of tomo and up to 6 of asiento",
        )
      : fail(
          "invalid_format",
          "A cédula looks like 8-123-456, 8AV-123-456, PE-1-234, E-8-123456 or N-19-1234.",
        );
  }
  if (Number(m[2]) === 0 || Number(m[3]) === 0)
    return fail("invalid_format", "Tomo and asiento cannot be zero.");
  return null;
}

function randomCedula(random: Random): string {
  const prefix = pick(random, [
    String(randomInt(random, 1, 13)),
    String(randomInt(random, 1, 13)),
    String(randomInt(random, 1, 13)),
    `${randomInt(random, 1, 13)}AV`,
    `${randomInt(random, 1, 13)}PI`,
    "PE",
    "E",
    "N",
  ]);
  return `${prefix}-${randomInt(random, 1, 2999)}-${randomInt(random, 1, 99999)}`;
}

const CEDULA: DocumentDefinition = {
  type: "cedula",
  name: { en: "Identity card (cédula)", es: "Cédula de identidad personal" },
  example: "8-123-456",
  checksum: false,
  sources: ["https://www.tribunal-electoral.gob.pa/"],
  note: "No check digit exists. Hyphens are significant and kept in the normalized value.",
  chars: /^[0-9A-Z-]*$/,
  shape: CEDULA_RE,
  normalize: normalizeParts,
  check: checkCedula,
  format: (n) => n,
  generate: randomCedula,
};

const RUC: DocumentDefinition = {
  type: "ruc",
  name: { en: "Taxpayer Registry (RUC)", es: "Registro Único de Contribuyente (RUC)" },
  example: "1234567-1-123456 DV 12",
  checksum: false,
  sources: [
    "https://dgi.mef.gob.pa/Preguntas/ruc.php",
    "https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Panama-TIN.pdf",
  ],
  note: "The 2-digit DV is accepted and kept but not verified: no official algorithm could be confirmed.",
  chars: /^[0-9A-Z -]*$/,
  shape:
    /^(?:(?:PE|E|N|(?:1[0-3]|[1-9])(?:AV|PI)?)-\d{1,4}-\d{1,6}|\d{1,10}-\d{1,5}-\d{1,7})(?: DV \d{2})?$/,
  normalize: normalizeRuc,
  check: (n) => {
    const base = n.replace(/ DV \d{2}$/, "");
    if (/ DV /.test(base) || /\s/.test(base))
      return fail("invalid_format", "Write the DV at the end: 1234567-1-123456 DV 12.");
    if (JURIDICA_RE.test(base)) {
      if (/^0+-|-0+-|-0+$/.test(base))
        return fail("invalid_format", "The parts of a RUC cannot be zero.");
      return null;
    }
    return checkCedula(base);
  },
  format: (n) => n,
  generate: (random) => {
    const base =
      random() < 0.5
        ? randomCedula(random)
        : `${randomInt(random, 1, 999999999)}-${randomInt(random, 1, 9)}-${randomInt(random, 1, 2026)}`;
    return `${base} DV ${String(randomInt(random, 0, 99)).padStart(2, "0")}`;
  },
};

export const pa: CountryDefinition = {
  code: "PA",
  name: { en: "Panama", es: "Panamá" },
  documents: [CEDULA, RUC],
};
