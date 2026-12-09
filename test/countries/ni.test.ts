import { describe, expect, it } from "vitest";
import { describeCountry } from "../helpers";
import { cedulaLetter } from "../../src/countries/ni";

describeCountry("NI", {
  valid: [
    ["cedula", "001-010190-0001N", "0010101900001N", "001-010190-0001N"],
    ["cedula", "0010101900001n", "0010101900001N", "001-010190-0001N"],
    ["cedula", "001 010190 0001 N", "0010101900001N", "001-010190-0001N"],
  ],
  invalid: [
    ["cedula", "001-010190-0001A", "invalid_checksum"],
    ["cedula", "001-320190-0001N", "invalid_date"],
    ["cedula", "001-290201-0001N", "invalid_date"],
    ["cedula", "000-010190-0001N", "invalid_format"],
    ["cedula", "001-010190-00011", "invalid_format"],
    ["cedula", "001-010190-001N", "invalid_length"],
  ],
  detect: [
    ["001-010190-0001N", "cedula", true],
    ["001-010190-0001A", "cedula", false],
  ],
  mask: [["cedula", "001-010190-0001N", undefined, "***-******-*001N"]],
});

describe("NI check letter", () => {
  it("never uses I, Ñ, O or Z", () => {
    const seen = new Set<string>();
    for (let i = 0; i < 23 * 10; i++) seen.add(cedulaLetter(String(1000000000000 + i)));
    expect(seen.size).toBe(23);
    for (const c of "IÑOZ") expect(seen.has(c)).toBe(false);
  });
});
