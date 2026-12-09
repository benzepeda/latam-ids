// Compile-time checks (run by `tsc --noEmit` in `npm run lint`) plus a trivial runtime test.
import { expect, it } from "vitest";
import { validate, type Country, type DocumentType } from "../src/index";
import * as sv from "../src/entries/sv";

// Never called: these lines only have to compile (or fail to compile where marked).
export function compileOnly(): void {
  validate("01234567-8", { country: "SV", type: "dui" });
  validate("01234567-8", { country: "sv", type: "DUI" });
  validate("12.345.678-5", { country: "CL" });
  // @ts-expect-error CURP is Mexican, not Salvadoran.
  validate("x", { country: "SV", type: "curp" });
  // @ts-expect-error Unknown country.
  validate("x", { country: "US" });
  sv.validate("01234567-8", { type: "nrc" });
  // @ts-expect-error Not a Salvadoran type.
  sv.validate("x", { type: "rut" });
}

const mexican: DocumentType<"MX">[] = ["rfc", "curp"];
const countries: Country[] = ["SV", "BR"];

it("type-level checks compile", () => {
  expect(mexican).toHaveLength(2);
  expect(countries).toHaveLength(2);
});
