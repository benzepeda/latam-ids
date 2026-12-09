/** latam-ids/py: the latam-ids API bound to PY. Import only what you need. */
import { countryApi } from "../core/country";
import { py } from "../countries/py";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of PY. */
export type PYType = DocumentTypes["PY"];

const api = countryApi<PYType>(py);

export const COUNTRY = "PY" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
