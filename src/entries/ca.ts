/** latam-ids/ca: the latam-ids API bound to CA. Import only what you need. */
import { countryApi } from "../core/country";
import { ca } from "../countries/ca";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of CA. */
export type CAType = DocumentTypes["CA"];

const api = countryApi<CAType>(ca);

export const COUNTRY = "CA" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
