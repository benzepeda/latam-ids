/** latam-ids/hn: the latam-ids API bound to HN. Import only what you need. */
import { countryApi } from "../core/country";
import { hn } from "../countries/hn";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of HN. */
export type HNType = DocumentTypes["HN"];

const api = countryApi<HNType>(hn);

export const COUNTRY = "HN" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
