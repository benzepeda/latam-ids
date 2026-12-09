/**
 * Brasil.
 *
 * CPF (Receita Federal): 11 digits = 9 + 2 check digits, module 11 with weights 10..2 and 11..2;
 *   a remainder below 2 gives 0. Numbers with one repeated digit are not valid.
 *   Written 123.456.789-09.
 *   https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/cadastros/cpf
 * CNPJ (Receita Federal): 14 characters = 8 (root) + 4 (branch) + 2 check digits.
 *   Since July 2026 new CNPJs are alphanumeric (Instrução Normativa RFB nº 2.229, of 15 October
 *   2024): the first 12 positions may be digits or uppercase letters A-Z; the 2 check digits are
 *   always digits. Each character is converted to its ASCII code minus 48 (0-9 → 0-9,
 *   A → 17 … Z → 42), then the usual module 11: weights 5,4,3,2,9,8,7,6,5,4,3,2 for the first
 *   check digit and 6,5,4,3,2,9,8,7,6,5,4,3,2 for the second; a remainder below 2 gives 0.
 *   Existing numeric CNPJs stay valid and the mask XX.XXX.XXX/XXXX-XX does not change.
 *   https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico
 *   https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj
 *   https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/br/cnpj.py
 */
import { digitsOf, weightedSum } from "../core/checksum";
import { checksumError, fail, lengthError } from "../core/errors";
import { isRepeated } from "../core/normalize";
import { pick, randomDigits } from "../core/random";
import type { CountryDefinition, DocumentDefinition } from "../core/types";

const dv = (sum: number) => {
  const r = sum % 11;
  return r < 2 ? 0 : 11 - r;
};

export function cpfCheckDigits(body: string): string {
  const values = digitsOf(body);
  const d1 = dv(weightedSum(values, [10, 9, 8, 7, 6, 5, 4, 3, 2]));
  const d2 = dv(weightedSum([...values, d1], [11, 10, 9, 8, 7, 6, 5, 4, 3, 2]));
  return `${d1}${d2}`;
}

/** Works for numeric and alphanumeric CNPJs (value = ASCII code - 48). */
export function cnpjCheckDigits(body: string): string {
  const values = body.split("").map((c) => c.charCodeAt(0) - 48);
  const d1 = dv(weightedSum(values, [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]));
  const d2 = dv(weightedSum([...values, d1], [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]));
  return `${d1}${d2}`;
}

const CPF: DocumentDefinition = {
  type: "cpf",
  name: { en: "Individual Taxpayer Registry (CPF)", es: "Cadastro de Pessoas Físicas (CPF)" },
  example: "123.456.789-09",
  checksum: true,
  sources: ["https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/cadastros/cpf"],
  chars: /^[0-9]*$/,
  shape: /^\d{11}$/,
  check: (n) => {
    if (n.length !== 11) return lengthError("A CPF", "11 digits");
    if (isRepeated(n)) return fail("invalid_format", "A CPF cannot repeat one digit.");
    if (cpfCheckDigits(n.slice(0, 9)) !== n.slice(9)) return checksumError("CPF");
    return null;
  },
  format: (n) => `${n.slice(0, 3)}.${n.slice(3, 6)}.${n.slice(6, 9)}-${n.slice(9)}`,
  generate: (random) => {
    const body = randomDigits(random, 9, true);
    return body + cpfCheckDigits(body);
  },
};

const ALNUM = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const CNPJ: DocumentDefinition = {
  type: "cnpj",
  name: {
    en: "Company Taxpayer Registry (CNPJ)",
    es: "Cadastro Nacional da Pessoa Jurídica (CNPJ)",
  },
  example: "12.ABC.345/01DE-35",
  checksum: true,
  sources: [
    "https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico",
    "https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj",
  ],
  note: "Numeric and the new alphanumeric CNPJ (assigned from July 2026, IN RFB 2.229/2024).",
  chars: /^[0-9A-Z]*$/,
  shape: /^[0-9A-Z]{12}\d{2}$/,
  check: (n) => {
    if (n.length !== 14) return lengthError("A CNPJ", "14 characters");
    if (!/^[0-9A-Z]{12}\d{2}$/.test(n))
      return fail("invalid_format", "The last two characters of a CNPJ (check digits) are digits.");
    if (isRepeated(n)) return fail("invalid_format", "A CNPJ cannot repeat one character.");
    if (cnpjCheckDigits(n.slice(0, 12)) !== n.slice(12)) return checksumError("CNPJ");
    return null;
  },
  format: (n) =>
    `${n.slice(0, 2)}.${n.slice(2, 5)}.${n.slice(5, 8)}/${n.slice(8, 12)}-${n.slice(12)}`,
  generate: (random) => {
    const root =
      random() < 0.5
        ? randomDigits(random, 8)
        : Array.from({ length: 8 }, () => pick(random, ALNUM)).join("");
    const body = root + "0001";
    return body + cnpjCheckDigits(body);
  },
};

export const br: CountryDefinition = {
  code: "BR",
  name: { en: "Brazil", es: "Brasil" },
  documents: [CPF, CNPJ],
};
