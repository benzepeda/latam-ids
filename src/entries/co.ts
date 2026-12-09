/** latam-ids/co: the latam-ids API bound to CO. Import only what you need. */
import { countryApi } from "../core/country";
import { co } from "../countries/co";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of CO. */
export type COType = DocumentTypes["CO"];

const api = countryApi<COType>(co);

export const COUNTRY = "CO" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
