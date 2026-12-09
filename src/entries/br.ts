/** latam-ids/br: the latam-ids API bound to BR. Import only what you need. */
import { countryApi } from "../core/country";
import { br } from "../countries/br";
import type { DocumentTypes } from "../types";

export type * from "../types";

/** Document types of BR. */
export type BRType = DocumentTypes["BR"];

const api = countryApi<BRType>(br);

export const COUNTRY = "BR" as const;
export const { validate, isValid, normalize, format, detect, mask, list, generate } = api;
