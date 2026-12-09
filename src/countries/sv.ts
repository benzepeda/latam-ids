/**
 * El Salvador.
 *
 * DUI: 8 digits + 1 check digit. Weights 9..2 over the 8 digits; check = (10 - sum mod 10) mod 10.
 *   No official publication by the RNPN; the algorithm is widely documented by the community and
 *   used by python-stdnum's references and other open-source validators:
 *   https://www.svcommunity.org/forum/programacioacuten/como-calcular-digito-verificador-del-dui-y-nit/msg951882/#msg951882
 *   https://lu1tr0n.github.io/nationid/documents/sv.html
 * NIT: 14 digits (4 municipality + 6 date + 3 correlative + 1 check), algorithm from python-stdnum
 *   (stdnum/sv/nit.py), which cites the sources above. Since the DUI-NIT homologation
 *   (Decreto Legislativo 487, 2022) a person's NIT is their 9-digit DUI, validated with the DUI rule.
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sv/nit.py
 *   https://www.mh.gob.sv/
 * NRC: taxpayer registry number, up to 7 digits, no public check digit (format only).
 *   https://www.mh.gob.sv/
 */
import { digitsOf, mod, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { groups, isDigits, isRepeated } from "../core/normalize";
import { randomDigits, randomInt } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export function duiCheckDigit(body: string): string {
  const sum = weightedSum(digitsOf(body), [9, 8, 7, 6, 5, 4, 3, 2]);
  return String(mod(10 - (sum % 10), 10));
}

export function nitCheckDigit(body: string): string {
  const values = digitsOf(body);
  if (body.slice(10, 13) <= "100") {
    // Older numbers: weights 14..2, check = (sum mod 11) mod 10.
    const sum = weightedSum(values, [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2]);
    return String((sum % 11) % 10);
  }
  const sum = weightedSum(values, [2, 7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2]);
  return String(mod(-sum, 11) % 10);
}

const checkDui = (n: string, what = "DUI") => {
  if (n.length !== 9) return lengthError(`A ${what}`, "9 digits (8 + check digit)");
  if (isRepeated(n) && n[0] === "0")
    return fail("invalid_format", `A ${what} cannot be all zeros.`);
  if (duiCheckDigit(n.slice(0, 8)) !== n[8]) return checksumError(what);
  return null;
};

const formatDui = (n: string) => `${n.slice(0, 8)}-${n.slice(8)}`;

const DUI: DocumentDefinition = {
  type: "dui",
  name: { en: "Unique Identity Document (DUI)", es: "Documento Único de Identidad (DUI)" },
  example: "01234567-8",
  checksum: true,
  sources: [
    "https://www.rnpn.gob.sv/",
    "https://www.svcommunity.org/forum/programacioacuten/como-calcular-digito-verificador-del-dui-y-nit/msg951882/#msg951882",
  ],
  note: "The check-digit algorithm is not published by the RNPN; it is the one documented by the community and used by every open-source validator.",
  chars: /^[0-9]*$/,
  shape: /^\d{9}$/,
  check: (n) => checkDui(n),
  format: formatDui,
  generate: (random) => {
    const body = randomDigits(random, 8, true);
    return body + duiCheckDigit(body);
  },
};

const NIT: DocumentDefinition = {
  type: "nit",
  name: { en: "Tax Identification Number (NIT)", es: "Número de Identificación Tributaria (NIT)" },
  example: "0614-010190-101-5",
  checksum: true,
  sources: [
    "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sv/nit.py",
    "https://www.mh.gob.sv/",
  ],
  note: "Accepts the 14-digit NIT and, for people, the 9-digit DUI used as NIT since the DUI-NIT homologation.",
  chars: /^[0-9]*$/,
  shape: /^(\d{9}|\d{14})$/,
  check: (n) => {
    if (n.length === 9) return checkDui(n, "NIT (DUI)");
    if (n.length !== 14) return lengthError("A NIT", "14 digits, or 9 for a DUI used as NIT");
    if (!"019".includes(n[0] as string))
      return fail("invalid_format", "A 14-digit NIT starts with 0, 1 or 9.");
    if (nitCheckDigit(n) !== n[13]) return checksumError("NIT");
    return null;
  },
  format: (n) => (n.length === 9 ? formatDui(n) : groups(n, [4, 6, 3, 1]).join("-")),
  generate: (random) => {
    const muni = `0${randomDigits(random, 3, true)}`;
    const date =
      String(randomInt(random, 1, 28)).padStart(2, "0") +
      String(randomInt(random, 1, 12)).padStart(2, "0") +
      randomDigits(random, 2, true);
    const body = muni + date + String(randomInt(random, 1, 999)).padStart(3, "0");
    return body + nitCheckDigit(body);
  },
};

const NRC: DocumentDefinition = {
  type: "nrc",
  name: {
    en: "Taxpayer Registration Number (NRC)",
    es: "Número de Registro de Contribuyente (NRC)",
  },
  example: "123456-7",
  checksum: false,
  sources: ["https://www.mh.gob.sv/"],
  note: "No public check digit: only digits and length (1 to 7) are checked.",
  chars: /^[0-9]*$/,
  shape: /^\d{2,7}$/,
  check: (n) => {
    if (n.length < 1 || n.length > 7) return lengthError("An NRC", "1 to 7 digits");
    if (!isDigits(n) || /^0+$/.test(n)) return fail("invalid_format", "An NRC cannot be zero.");
    return null;
  },
  format: (n) => (n.length > 1 ? `${n.slice(0, -1)}-${n.slice(-1)}` : n),
  generate: (random) => randomDigits(random, randomInt(random, 5, 7)),
};

export const sv: CountryDefinition = {
  code: "SV",
  name: { en: "El Salvador", es: "El Salvador" },
  documents: [DUI, NIT, NRC],
};
