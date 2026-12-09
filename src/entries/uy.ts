/** latam-ids/uy: the latam-ids API bound to UY. Import only what you need. */
import { countryApi } from "../core/country";
import { uy } from "../countries/uy";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of UY. */
export type UYType = DocumentTypes["UY"];

const api = countryApi<UYType>(uy);

export const COUNTRY = "UY" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
