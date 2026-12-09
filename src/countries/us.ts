/**
 * United States. None of these numbers has a check digit; the rules are structural.
 *
 * SSN (Social Security Number, SSA): AAA-GG-SSSS. Never issued: area 000, 666 and 900-999,
 *   group 00, serial 0000. Since the SSN randomization of 25 June 2011 the area no longer
 *   encodes a state, so no other area is excluded.
 *   https://www.ssa.gov/employer/randomization.html
 *   https://www.ssa.gov/employer/verifySSN.htm
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/us/ssn.py
 * ITIN (Individual Taxpayer Identification Number, IRS): 9XX-XX-XXXX, starts with 9 and the
 *   4th-5th digits are 50-65, 70-88, 90-92 or 94-99 (IRS Publication 4757).
 *   https://www.irs.gov/pub/irs-pdf/p4757.pdf
 *   https://www.irs.gov/tin/itin/individual-taxpayer-identification-number-itin
 * EIN (Employer Identification Number, IRS): XX-XXXXXXX, the 2-digit prefix must be one the IRS
 *   assigns (list "How EINs are assigned and valid EIN prefixes", reviewed November 2026).
 *   https://www.irs.gov/businesses/small-businesses-self-employed/how-eins-are-assigned-and-valid-ein-prefixes
 */
import { fail, lengthError } from "../core/errors";
import { pad, pick, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

/** Valid EIN prefixes published by the IRS (all campuses, Internet and SBA). */
export const EIN_PREFIXES = [
  "01",
  "02",
  "03",
  "04",
  "05",
  "06",
  "10",
  "11",
  "12",
  "13",
  "14",
  "15",
  "16",
  "20",
  "21",
  "22",
  "23",
  "24",
  "25",
  "26",
  "27",
  "30",
  "31",
  "32",
  "33",
  "34",
  "35",
  "36",
  "37",
  "38",
  "39",
  "40",
  "41",
  "42",
  "43",
  "44",
  "45",
  "46",
  "47",
  "48",
  "50",
  "51",
  "52",
  "53",
  "54",
  "55",
  "56",
  "57",
  "58",
  "59",
  "60",
  "61",
  "62",
  "63",
  "64",
  "65",
  "66",
  "67",
  "68",
  "71",
  "72",
  "73",
  "74",
  "75",
  "76",
  "77",
  "80",
  "81",
  "82",
  "83",
  "84",
  "85",
  "86",
  "87",
  "88",
  "90",
  "91",
  "92",
  "93",
  "94",
  "95",
  "98",
  "99",
] as const;

const itinGroup = (g: number) =>
  (g >= 50 && g <= 65) || (g >= 70 && g <= 88) || (g >= 90 && g <= 92) || (g >= 94 && g <= 99);

const nineDigits = (what: string) => (n: string) =>
  n.length !== 9 ? lengthError(what, "9 digits") : null;

const formatSsn = (n: string) => `${n.slice(0, 3)}-${n.slice(3, 5)}-${n.slice(5)}`;

const SSN: DocumentDefinition = {
  type: "ssn",
  name: { en: "Social Security Number (SSN)", es: "Número de Seguro Social (SSN)" },
  example: "123-45-6789",
  checksum: false,
  sources: [
    "https://www.ssa.gov/employer/randomization.html",
    "https://www.ssa.gov/employer/verifySSN.htm",
  ],
  note: "No check digit exists: area 000, 666 and 900-999, group 00 and serial 0000 are never issued.",
  chars: /^[0-9]*$/,
  shape: /^\d{9}$/,
  check: (n) => {
    const length = nineDigits("An SSN")(n);
    if (length) return length;
    const area = n.slice(0, 3);
    if (area === "000" || area === "666" || area[0] === "9")
      return fail(
        "invalid_format",
        "The area of an SSN (first 3 digits) is never 000, 666 or 900-999.",
      );
    if (n.slice(3, 5) === "00")
      return fail("invalid_format", "The group of an SSN (digits 4-5) is never 00.");
    if (n.slice(5) === "0000")
      return fail("invalid_format", "The serial of an SSN (last 4 digits) is never 0000.");
    return null;
  },
  format: formatSsn,
  generate: (random) => {
    let area = randomInt(random, 1, 899);
    if (area === 666) area = 667;
    return pad(area, 3) + pad(randomInt(random, 1, 99)) + pad(randomInt(random, 1, 9999), 4);
  },
};

const ITIN: DocumentDefinition = {
  type: "itin",
  name: {
    en: "Individual Taxpayer Identification Number (ITIN)",
    es: "Número de Identificación Personal del Contribuyente (ITIN)",
  },
  example: "912-70-1234",
  checksum: false,
  sources: [
    "https://www.irs.gov/pub/irs-pdf/p4757.pdf",
    "https://www.irs.gov/tin/itin/individual-taxpayer-identification-number-itin",
  ],
  note: "No check digit exists: starts with 9 and digits 4-5 are 50-65, 70-88, 90-92 or 94-99. Valid does not mean unexpired.",
  chars: /^[0-9]*$/,
  shape: /^9\d{8}$/,
  check: (n) => {
    const length = nineDigits("An ITIN")(n);
    if (length) return length;
    if (n[0] !== "9") return fail("invalid_format", "An ITIN starts with 9.");
    if (!itinGroup(Number(n.slice(3, 5))))
      return fail("invalid_format", "Digits 4-5 of an ITIN are 50-65, 70-88, 90-92 or 94-99.");
    return null;
  },
  format: formatSsn,
  generate: (random) => {
    let group: number;
    do group = randomInt(random, 50, 99);
    while (!itinGroup(group));
    return "9" + pad(randomInt(random, 0, 99)) + pad(group) + pad(randomInt(random, 0, 9999), 4);
  },
};

const EIN: DocumentDefinition = {
  type: "ein",
  name: {
    en: "Employer Identification Number (EIN)",
    es: "Número de Identificación del Empleador (EIN)",
  },
  example: "12-3456789",
  checksum: false,
  sources: [
    "https://www.irs.gov/businesses/small-businesses-self-employed/how-eins-are-assigned-and-valid-ein-prefixes",
  ],
  note: "No check digit exists: the 2-digit prefix must be one the IRS assigns.",
  chars: /^[0-9]*$/,
  shape: /^\d{9}$/,
  check: (n) => {
    const length = nineDigits("An EIN")(n);
    if (length) return length;
    if (!(EIN_PREFIXES as readonly string[]).includes(n.slice(0, 2)))
      return fail("invalid_format", `${n.slice(0, 2)} is not a prefix the IRS assigns to EINs.`);
    return null;
  },
  format: (n) => `${n.slice(0, 2)}-${n.slice(2)}`,
  generate: (random) => pick(random, EIN_PREFIXES) + pad(randomInt(random, 0, 9999999), 7),
};

export const us: CountryDefinition = {
  code: "US",
  name: { en: "United States", es: "Estados Unidos" },
  documents: [SSN, ITIN, EIN],
};
