/** latam-ids/gt: the latam-ids API bound to GT. Import only what you need. */
import { countryApi } from "../core/country";
import { gt } from "../countries/gt";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of GT. */
export type GTType = DocumentTypes["GT"];

const api = countryApi<GTType>(gt);

export const COUNTRY = "GT" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
