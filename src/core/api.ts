import { fail } from "./errors";
import { stripSeparators } from "./normalize";
import type {
  CountryDefinition,
  DetectionCandidate,
  DocumentDefinition,
  DocumentInfo,
  Random,
  ValidationResult,
} from "./types";

export interface Registry {
  countries: CountryDefinition[];
  byCode: Map<string, CountryDefinition>;
}

export function createRegistry(countries: CountryDefinition[]): Registry {
  return { countries, byCode: new Map(countries.map((c) => [c.code, c])) };
}

const asText = (value: unknown): string =>
  value === null || value === undefined ? "" : String(value);

/** Finds a country; throws for codes that are not supported (a programming error). */
export function getCountry(registry: Registry, code: unknown): CountryDefinition {
  const key = asText(code).trim().toUpperCase();
  const country = registry.byCode.get(key);
  if (!country) {
    const known = registry.countries.map((c) => c.code).join(", ");
    throw new RangeError(`latam-ids: unknown country "${asText(code)}". Supported: ${known}.`);
  }
  return country;
}

/** Finds a document type; throws for types the country does not have. */
export function getDocument(country: CountryDefinition, type: unknown): DocumentDefinition {
  const key = asText(type).trim().toLowerCase();
  const doc = country.documents.find((d) => d.type === key);
  if (!doc) {
    const known = country.documents.map((d) => d.type).join(", ");
    throw new RangeError(
      `latam-ids: unknown type "${asText(type)}" for ${country.code}. Supported: ${known}.`,
    );
  }
  return doc;
}

export const normalizeFor = (doc: DocumentDefinition, raw: string): string =>
  doc.normalize ? doc.normalize(raw) : stripSeparators(raw);

/** Validates a value against one document definition. Never throws. */
export function check(country: string, doc: DocumentDefinition, value: unknown): ValidationResult {
  const raw = asText(value);
  const base = { country, type: doc.type };
  if (raw.trim() === "") {
    return {
      ...base,
      valid: false,
      normalized: "",
      formatted: null,
      errors: [fail("empty", "The value is empty.")],
    };
  }
  const normalized = normalizeFor(doc, raw);
  if (!doc.chars.test(normalized)) {
    return {
      ...base,
      valid: false,
      normalized,
      formatted: null,
      errors: [fail("invalid_chars", `The value has characters a ${doc.name.en} cannot have.`)],
    };
  }
  const error = doc.check(normalized);
  if (error) return { ...base, valid: false, normalized, formatted: null, errors: [error] };
  return { ...base, valid: true, normalized, formatted: doc.format(normalized), errors: [] };
}

/** All types whose shape matches the value, most likely first. */
export function detectIn(countries: CountryDefinition[], value: unknown): DetectionCandidate[] {
  const raw = asText(value);
  if (raw.trim() === "") return [];
  const found: Array<DetectionCandidate & { order: number; checksum: boolean }> = [];
  let order = 0;
  for (const country of countries) {
    for (const doc of country.documents) {
      order++;
      const normalized = normalizeFor(doc, raw);
      if (!doc.chars.test(normalized) || !doc.shape.test(normalized)) continue;
      const result = check(country.code, doc, raw);
      found.push({
        country: country.code,
        type: doc.type,
        valid: result.valid,
        formatted: result.formatted,
        errors: result.errors,
        order,
        checksum: doc.checksum,
      });
    }
  }
  // Valid first; among valid ones, a verified check digit is stronger evidence than a
  // length match; then the order in which countries and types are declared.
  found.sort(
    (a, b) =>
      Number(b.valid) - Number(a.valid) ||
      Number(b.valid && b.checksum) - Number(a.valid && a.checksum) ||
      a.order - b.order,
  );
  return found.map(({ country, type, valid, formatted, errors }) => ({
    country,
    type,
    valid,
    formatted,
    errors,
  }));
}

/** Validates with a known type, or detects the type inside the country. */
export function validateIn(
  country: CountryDefinition,
  value: unknown,
  type?: unknown,
): ValidationResult {
  if (type !== undefined && type !== null && type !== "") {
    return check(country.code, getDocument(country, type), value);
  }
  const best = detectIn([country], value)[0];
  if (best) return check(country.code, getDocument(country, best.type), value);
  const raw = asText(value);
  const empty = raw.trim() === "";
  return {
    valid: false,
    country: country.code,
    type: null,
    normalized: stripSeparators(raw),
    formatted: null,
    errors: [
      empty
        ? fail("empty", "The value is empty.")
        : fail(
            "unknown_type",
            `The value does not look like any ${country.name.en} document supported.`,
          ),
    ],
  };
}

/** Replaces all but the last `visible` letters/digits with "*", keeping separators. */
export function maskResult(result: ValidationResult, visible = 4): string {
  const text = result.formatted ?? result.normalized;
  const total = (text.match(/[0-9A-ZÑ&]/gi) ?? []).length;
  // Never reveal more than half of the characters, whatever `visible` says.
  const keep = Math.max(0, Math.min(Math.floor(visible), Math.floor(total / 2)));
  let seen = 0;
  return text.replace(/[0-9A-ZÑ&]/gi, (c) => (++seen > total - keep ? c : "*"));
}

export function listIn(countries: CountryDefinition[]): DocumentInfo[] {
  const out: DocumentInfo[] = [];
  for (const country of countries) {
    for (const doc of country.documents) {
      out.push({
        country: country.code,
        countryName: { ...country.name },
        type: doc.type,
        name: { ...doc.name },
        example: doc.example,
        checksum: doc.checksum,
        sources: [...doc.sources],
        ...(doc.note ? { note: doc.note } : {}),
      });
    }
  }
  return out;
}

/** A synthetic valid number, in its official format. */
export function generateFor(doc: DocumentDefinition, random: Random = Math.random): string {
  return doc.format(doc.generate(random));
}
