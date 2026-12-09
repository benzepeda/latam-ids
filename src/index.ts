/**
 * latam-ids: validate, normalize, format, mask and detect Latin American identity and tax
 * documents. Zero dependencies; works in Node 18+, Deno, Bun and browsers.
 */
import {
  createRegistry,
  detectIn,
  generateFor,
  getCountry,
  getDocument,
  listIn,
  maskResult,
  validateIn,
} from "./core/api";
import { ALL_COUNTRIES } from "./countries";
import type { DetectionCandidate, DocumentInfo, Random, ValidationResult } from "./core/types";
import type { CountryInput, DetectOptions, DocumentTypeInput, MaskOptions, Options } from "./types";

export type * from "./types";

export const VERSION = "0.1.0";

const registry = createRegistry(ALL_COUNTRIES);

function requireOptions(options: unknown): { country?: unknown; type?: unknown } {
  if (options === null || typeof options !== "object")
    throw new TypeError('latam-ids: pass an options object, e.g. { country: "SV", type: "dui" }.');
  return options as { country?: unknown; type?: unknown };
}

/**
 * Validates a document number. Invalid input never throws: the result carries the errors.
 * Throws only for a country or type that does not exist.
 */
export function validate<C extends CountryInput>(
  value: string,
  options: Options<C>,
): ValidationResult {
  const { country, type } = requireOptions(options);
  return validateIn(getCountry(registry, country), value, type);
}

/** True when the value is a valid document of that country (and type, if given). */
export function isValid<C extends CountryInput>(value: string, options: Options<C>): boolean {
  return validate(value, options).valid;
}

/** Only the characters that matter: no separators, uppercase (e.g. "01234567-8" → "012345678"). */
export function normalize<C extends CountryInput>(value: string, options: Options<C>): string {
  return validate(value, options).normalized;
}

/** The official format with separators; the normalized value if the input is not valid. */
export function format<C extends CountryInput>(value: string, options: Options<C>): string {
  const result = validate(value, options);
  return result.formatted ?? result.normalized;
}

/** Possible types for a value, most likely first, each with its own validity. */
export function detect(value: string, options: DetectOptions = {}): DetectionCandidate[] {
  const { country } = options ?? {};
  const countries =
    country === undefined || country === null
      ? registry.countries
      : [getCountry(registry, country)];
  return detectIn(countries, value);
}

/** A masked version to show or log: all but the last `visible` characters become "*". */
export function mask<C extends CountryInput>(value: string, options: MaskOptions<C>): string {
  const { visible = 4 } = options ?? {};
  return maskResult(validate(value, options), visible);
}

/** Every supported country and document type. */
export function list(): DocumentInfo[] {
  return listIn(registry.countries);
}

/**
 * A synthetic valid number in its official format, built from random digits with the document's
 * own rules. For tests and demos: it is not anyone's real document (and is not checked against
 * any registry).
 */
export function generate<C extends CountryInput>(
  options: { country: C; type: DocumentTypeInput<C> },
  random: Random = Math.random,
): string {
  const { country, type } = requireOptions(options);
  return generateFor(getDocument(getCountry(registry, country), type), random);
}
