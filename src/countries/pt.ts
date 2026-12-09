/**
 * Portugal.
 *
 * NIF (Número de Identificação Fiscal, Autoridade Tributária) and NIPC (Número de Identificação de
 *   Pessoa Coletiva) share one 9-digit scheme: weights 9..2 over the first 8 digits,
 *   check = 11 - (sum mod 11), where 10 and 11 become 0.
 *   https://www.portaldasfinancas.gov.pt/
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pt/nif.py
 * The first digits say who holds it (secondary source, Portuguese Wikipedia, citing the AT):
 *   people: 1, 2, 3 (3 from June 2019), 45 (non-residents with final-withholding income);
 *   legal entities and others (NIPC): 5 legal persons, 6 public bodies, 70/74/75 undivided
 *   inheritances, 71 non-resident legal persons, 72 investment funds, 77 ex officio, 78 VAT refund
 *   non-residents, 79 Expo 98, 90/91 condominiums and irregular companies, 98 non-residents without
 *   a permanent establishment, 99 civil companies without legal personality.
 *   Prefix 8 (sole traders) is obsolete and not accepted.
 *   https://pt.wikipedia.org/wiki/N%C3%BAmero_de_identifica%C3%A7%C3%A3o_fiscal
 */
import { digitsOf, mod, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { pick, randomDigits } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

export function nifCheckDigit(body: string): string {
  return String(mod(11 - (weightedSum(digitsOf(body), [9, 8, 7, 6, 5, 4, 3, 2]) % 11), 11) % 10);
}

const PERSON = ["1", "2", "3", "45"];
const ENTITY = ["5", "6", "70", "71", "72", "74", "75", "77", "78", "79", "90", "91", "98", "99"];

const hasPrefix = (n: string, list: string[]) => list.some((p) => n.startsWith(p));

const SOURCES = [
  "https://www.portaldasfinancas.gov.pt/",
  "https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pt/nif.py",
  "https://pt.wikipedia.org/wiki/N%C3%BAmero_de_identifica%C3%A7%C3%A3o_fiscal",
];

function makeDoc(
  type: "nif" | "nipc",
  prefixes: string[],
  what: string,
  name: { en: string; es: string },
  example: string,
): DocumentDefinition {
  return {
    type,
    name,
    example,
    checksum: true,
    sources: SOURCES,
    note: `Prefixes accepted: ${prefixes.join(", ")} (list from a secondary source citing the AT).`,
    chars: /^[0-9]*$/,
    shape: new RegExp(`^(${prefixes.join("|")})\\d+$`),
    check: (n) => {
      if (n.length !== 9) return lengthError(`A ${what}`, "9 digits");
      if (!hasPrefix(n, prefixes))
        return fail("invalid_format", `A ${what} starts with ${prefixes.join(", ")}.`);
      if (nifCheckDigit(n.slice(0, 8)) !== n[8]) return checksumError(what);
      return null;
    },
    format: (n) => `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`,
    generate: (random) => {
      const prefix = pick(random, prefixes);
      const body = prefix + randomDigits(random, 8 - prefix.length, true);
      return body + nifCheckDigit(body);
    },
  };
}

const NIF = makeDoc(
  "nif",
  PERSON,
  "personal NIF",
  {
    en: "Tax Identification Number of a person (NIF)",
    es: "Número de Identificación Fiscal de persona (NIF)",
  },
  "123 456 789",
);

const NIPC = makeDoc(
  "nipc",
  ENTITY,
  "NIPC",
  {
    en: "Legal entity Identification Number (NIPC)",
    es: "Número de Identificación de Persona Colectiva (NIPC)",
  },
  "501 234 560",
);

export const pt: CountryDefinition = {
  code: "PT",
  name: { en: "Portugal", es: "Portugal" },
  documents: [NIF, NIPC],
};
