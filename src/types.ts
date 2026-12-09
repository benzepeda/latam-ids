export type {
  DetectionCandidate,
  DocumentInfo,
  ErrorCode,
  Random,
  ValidationError,
  ValidationResult,
} from "./core/types";

/** Document types per country (ISO 3166-1 alpha-2). */
export interface DocumentTypes {
  AR: "dni" | "cuit";
  BO: "ci" | "nit";
  BR: "cpf" | "cnpj";
  CA: "sin" | "bn";
  CL: "rut";
  CO: "cc" | "nit";
  CR: "cedula" | "cedula_juridica" | "dimex" | "nite";
  DO: "cedula" | "rnc";
  EC: "cedula" | "ruc";
  ES: "dni" | "nie" | "cif";
  GT: "cui" | "nit";
  HN: "dni" | "rtn";
  MX: "rfc" | "curp";
  NI: "cedula";
  PA: "cedula" | "ruc";
  PE: "dni" | "ruc";
  PT: "nif" | "nipc";
  PY: "ci" | "ruc";
  SV: "dui" | "nit" | "nrc";
  US: "ssn" | "itin" | "ein";
  UY: "ci" | "rut";
  VE: "cedula" | "rif";
}

/** Supported countries, ISO 3166-1 alpha-2. */
export type Country = keyof DocumentTypes;

/** A country code in upper or lower case ("SV" or "sv"). */
export type CountryInput = Country | Lowercase<Country>;

/** Document types of a country. */
export type DocumentType<C extends CountryInput = CountryInput> = DocumentTypes[Uppercase<C> &
  Country];

/** A document type in lower or upper case ("dui" or "DUI"). */
export type DocumentTypeInput<C extends CountryInput = CountryInput> =
  DocumentType<C> | Uppercase<DocumentType<C>>;

export interface Options<C extends CountryInput = CountryInput> {
  country: C;
  /** Omit it to let the library detect the type inside the country. */
  type?: DocumentTypeInput<C>;
}

export interface DetectOptions {
  /** Limit detection to one country. */
  country?: CountryInput;
}

export interface MaskOptions<C extends CountryInput = CountryInput> extends Options<C> {
  /** How many trailing letters/digits stay visible (default 4, never more than half). */
  visible?: number;
}
