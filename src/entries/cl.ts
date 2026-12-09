/** latam-ids/cl: the latam-ids API bound to CL. Import only what you need. */
import { countryApi } from "../core/country";
import { cl } from "../countries/cl";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of CL. */
export type CLType = DocumentTypes["CL"];

const api = countryApi<CLType>(cl);

export const COUNTRY = "CL" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
