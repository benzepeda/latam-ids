/** latam-ids/cr: the latam-ids API bound to CR. Import only what you need. */
import { countryApi } from "../core/country";
import { cr } from "../countries/cr";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of CR. */
export type CRType = DocumentTypes["CR"];

const api = countryApi<CRType>(cr);

export const COUNTRY = "CR" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
