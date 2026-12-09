/** latam-ids/bo: the latam-ids API bound to BO. Import only what you need. */
import { countryApi } from "../core/country";
import { bo } from "../countries/bo";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of BO. */
export type BOType = DocumentTypes["BO"];

const api = countryApi<BOType>(bo);

export const COUNTRY = "BO" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
