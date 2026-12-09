/** latam-ids/ni: the latam-ids API bound to NI. Import only what you need. */
import { countryApi } from "../core/country";
import { ni } from "../countries/ni";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of NI. */
export type NIType = DocumentTypes["NI"];

const api = countryApi<NIType>(ni);

export const COUNTRY = "NI" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
