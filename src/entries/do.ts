/** latam-ids/do: the latam-ids API bound to DO. Import only what you need. */
import { countryApi } from "../core/country";
import { do_ } from "../countries/do";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of DO. */
export type DOType = DocumentTypes["DO"];

const api = countryApi<DOType>(do_);

export const COUNTRY = "DO" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
