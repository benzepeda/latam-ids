/** latam-ids/sv: the latam-ids API bound to SV. Import only what you need. */
import { countryApi } from "../core/country";
import { sv } from "../countries/sv";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of SV. */
export type SVType = DocumentTypes["SV"];

const api = countryApi<SVType>(sv);

export const COUNTRY = "SV" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
