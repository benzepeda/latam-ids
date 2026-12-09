/** latam-ids/pe: the latam-ids API bound to PE. Import only what you need. */
import { countryApi } from "../core/country";
import { pe } from "../countries/pe";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of PE. */
export type PEType = DocumentTypes["PE"];

const api = countryApi<PEType>(pe);

export const COUNTRY = "PE" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
