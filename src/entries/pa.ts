/** latam-ids/pa: the latam-ids API bound to PA. Import only what you need. */
import { countryApi } from "../core/country";
import { pa } from "../countries/pa";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of PA. */
export type PAType = DocumentTypes["PA"];

const api = countryApi<PAType>(pa);

export const COUNTRY = "PA" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
