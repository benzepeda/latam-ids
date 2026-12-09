import { detectIn, generateFor, getDocument, listIn, maskResult, validateIn } from "./api";
import type {
  CountryDefinition,
  DetectionCandidate,
  DocumentInfo,
  Random,
  ValidationResult,
} from "./types";

export interface CountryOptions<T extends string> {
  /** Omit it to let the library detect the type. */
  type?: T | Uppercase<T>;
}

export interface CountryApi<T extends string> {
  code: string;
  validate(value: string, options?: CountryOptions<T>): ValidationResult;
  isValid(value: string, options?: CountryOptions<T>): boolean;
  normalize(value: string, options?: CountryOptions<T>): string;
  format(value: string, options?: CountryOptions<T>): string;
  detect(value: string): DetectionCandidate[];
  mask(value: string, options?: CountryOptions<T> & { visible?: number }): string;
  list(): DocumentInfo[];
  generate(options: { type: T | Uppercase<T> }, random?: Random): string;
}

/** The same API as the main entry, bound to one country (for "latam-ids/sv" and friends). */
export function countryApi<T extends string>(country: CountryDefinition): CountryApi<T> {
  const validate = (value: string, options: CountryOptions<T> = {}) =>
    validateIn(country, value, options?.type);
  return {
    code: country.code,
    validate,
    isValid: (value, options) => validate(value, options).valid,
    normalize: (value, options) => validate(value, options).normalized,
    format: (value, options) => {
      const result = validate(value, options);
      return result.formatted ?? result.normalized;
    },
    detect: (value) => detectIn([country], value),
    mask: (value, options = {}) => maskResult(validate(value, options), options?.visible ?? 4),
    list: () => listIn([country]),
    generate: (options, random: Random = Math.random) =>
      generateFor(getDocument(country, options?.type), random),
  };
}
