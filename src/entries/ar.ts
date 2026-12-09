/** latam-ids/ar: the latam-ids API bound to AR. Import only what you need. */
import { countryApi } from "../core/country";
import { ar } from "../countries/ar";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of AR. */
export type ARType = DocumentTypes["AR"];

const api = countryApi<ARType>(ar);

export const COUNTRY = "AR" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
