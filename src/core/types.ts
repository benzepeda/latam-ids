/** Stable error codes. New codes may be added in minor versions; existing ones never change. */
export type ErrorCode =
  | "empty"
  | "invalid_chars"
  | "invalid_length"
  | "invalid_format"
  | "invalid_checksum"
  | "invalid_date"
  | "unknown_type";

export interface ValidationError {
  code: ErrorCode;
  /** Human-readable explanation in English. Do not parse it: use `code`. */
  message: string;
}

/** A random number source in [0, 1), like Math.random. */
export type Random = () => number;

/** Everything the library knows about one document type. */
export interface DocumentDefinition {
  /** Lowercase id, unique within the country (e.g. "dui", "nit"). */
  type: string;
  name: { en: string; es: string };
  /** A synthetic, valid example in its official format. */
  example: string;
  /** Whether a public check-digit algorithm is verified. */
  checksum: boolean;
  /** Where the rules come from (official pages first). */
  sources: string[];
  /** Optional caveat shown in list() and the README. */
  note?: string;
  /** Characters allowed in the normalized value. */
  chars: RegExp;
  /**
   * Shape used by detect(): a normalized value that matches it "looks like" this type,
   * even if its check digit or date is wrong.
   */
  shape: RegExp;
  /** Custom normalization; the default strips separators and uppercases. */
  normalize?: (raw: string) => string;
  /** Structural and checksum rules on the normalized value; null when valid. */
  check: (n: string) => ValidationError | null;
  /** Official presentation of a valid normalized value. */
  format: (n: string) => string;
  /** A synthetic valid number (normalized) built from random digits. */
  generate: (random: Random) => string;
}

export interface CountryDefinition {
  /** ISO 3166-1 alpha-2 code, uppercase. */
  code: string;
  name: { en: string; es: string };
  documents: DocumentDefinition[];
}

export interface ValidationResult {
  valid: boolean;
  /** ISO 3166-1 alpha-2, uppercase. */
  country: string;
  /** Document type id, or null when it could not be determined. */
  type: string | null;
  /** Only the meaningful characters (see normalize()). */
  normalized: string;
  /** Official format with separators, or null when the value is not valid. */
  formatted: string | null;
  errors: ValidationError[];
}

export interface DetectionCandidate {
  country: string;
  type: string;
  valid: boolean;
  formatted: string | null;
  errors: ValidationError[];
}

export interface DocumentInfo {
  country: string;
  countryName: { en: string; es: string };
  type: string;
  name: { en: string; es: string };
  example: string;
  checksum: boolean;
  sources: string[];
  note?: string;
}
