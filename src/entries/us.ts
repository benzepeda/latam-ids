/** latam-ids/us: the latam-ids API bound to US. Import only what you need. */
import { countryApi } from "../core/country";
import { us } from "../countries/us";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of US. */
export type USType = DocumentTypes["US"];

const api = countryApi<USType>(us);

export const COUNTRY = "US" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
