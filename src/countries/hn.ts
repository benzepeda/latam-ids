/**
 * Honduras.
 *
 * DNI (Documento Nacional de Identificación, RNP): 13 digits = 2-digit department (01-18) +
 *   2-digit municipality + 4-digit year of registration/birth + 5-digit correlative.
 *   No public check digit: format only.  https://www.rnp.hn/
 * RTN (Registro Tributario Nacional, SAR): 14 digits; for people it is the DNI plus one digit.
 *   No public check digit: format only.  https://www.sar.gob.hn/
 */
import { fail, lengthError } from "../core/errors";
import { pad, randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

function checkPlace(n: string, what: string) {
  const department = Number(n.slice(0, 2));
  if (department < 1 || department > 18)
    return fail(
      "invalid_format",
      `The first two digits of a ${what} (department) go from 01 to 18.`,
    );
  if (n.slice(2, 4) === "00")
    return fail("invalid_format", `The municipality code of a ${what} cannot be 00.`);
  return null;
}

const place = (random: () => number) =>
  pad(randomInt(random, 1, 18)) + pad(randomInt(random, 1, 20));

const DNI: DocumentDefinition = {
  type: "dni",
  name: {
    en: "National Identification Document (DNI)",
    es: "Documento Nacional de Identificación (DNI)",
  },
  example: "0801-1990-12345",
  checksum: false,
  sources: ["https://www.rnp.hn/"],
  note: "No public check digit: department, municipality, year and length are checked.",
  chars: /^[0-9]*$/,
  shape: /^\d{13}$/,
  check: (n) => {
    if (n.length !== 13) return lengthError("A DNI", "13 digits");
    const placeError = checkPlace(n, "DNI");
    if (placeError) return placeError;
    const year = Number(n.slice(4, 8));
    if (year < 1880 || year > new Date().getFullYear())
      return fail(
        "invalid_date",
        "Digits 5 to 8 of a DNI are a year that cannot be in the future.",
      );
    return null;
  },
  format: (n) => `${n.slice(0, 4)}-${n.slice(4, 8)}-${n.slice(8)}`,
  generate: (random) =>
    place(random) + String(randomInt(random, 1950, 2005)) + randomDigits(random, 5, true),
};

const RTN: DocumentDefinition = {
  type: "rtn",
  name: { en: "National Tax Registry (RTN)", es: "Registro Tributario Nacional (RTN)" },
  example: "0801-1990-123456",
  checksum: false,
  sources: ["https://www.sar.gob.hn/"],
  note: "No public check digit: department, municipality and length are checked.",
  chars: /^[0-9]*$/,
  shape: /^\d{14}$/,
  check: (n) => {
    if (n.length !== 14) return lengthError("An RTN", "14 digits");
    return checkPlace(n, "RTN");
  },
  format: (n) => `${n.slice(0, 4)}-${n.slice(4, 8)}-${n.slice(8)}`,
  generate: (random) =>
    place(random) + String(randomInt(random, 1950, 2005)) + randomDigits(random, 6, true),
};

export const hn: CountryDefinition = {
  code: "HN",
  name: { en: "Honduras", es: "Honduras" },
  documents: [DNI, RTN],
};
