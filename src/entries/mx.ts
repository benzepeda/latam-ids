/** latam-ids/mx: the latam-ids API bound to MX. Import only what you need. */
import { countryApi } from "../core/country";
import { mx } from "../countries/mx";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of MX. */
export type MXType = DocumentTypes["MX"];

const api = countryApi<MXType>(mx);

export const COUNTRY = "MX" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
