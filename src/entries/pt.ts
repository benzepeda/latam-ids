/** latam-ids/pt: the latam-ids API bound to PT. Import only what you need. */
import { countryApi } from "../core/country";
import { pt } from "../countries/pt";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of PT. */
export type PTType = DocumentTypes["PT"];

const api = countryApi<PTType>(pt);

export const COUNTRY = "PT" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
