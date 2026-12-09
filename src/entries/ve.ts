/** latam-ids/ve: the latam-ids API bound to VE. Import only what you need. */
import { countryApi } from "../core/country";
import { ve } from "../countries/ve";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of VE. */
export type VEType = DocumentTypes["VE"];

const api = countryApi<VEType>(ve);

export const COUNTRY = "VE" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
