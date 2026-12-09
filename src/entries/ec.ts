/** latam-ids/ec: the latam-ids API bound to EC. Import only what you need. */
import { countryApi } from "../core/country";
import { ec } from "../countries/ec";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of EC. */
export type ECType = DocumentTypes["EC"];

const api = countryApi<ECType>(ec);

export const COUNTRY = "EC" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
