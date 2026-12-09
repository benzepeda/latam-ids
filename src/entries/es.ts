/** latam-ids/es: the latam-ids API bound to ES. Import only what you need. */
import { countryApi } from "../core/country";
import { es } from "../countries/es";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of ES. */
export type ESType = DocumentTypes["ES"];

const api = countryApi<ESType>(es);

export const COUNTRY = "ES" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
