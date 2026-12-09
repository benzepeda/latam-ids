import { describe, expect, it } from "vitest";
import { describeCountry } from "../helpers";
import { GT_MUNICIPALITIES } from "../../src/countries/gt";

describeCountry("GT", {
  valid: [
    ["cui", "1234 56789 0101", "1234567890101", "1234 56789 0101"],
    ["cui", "1234567890101", "1234567890101", "1234 56789 0101"],
    ["cui", "1234-56789-0101", "1234567890101", "1234 56789 0101"],
    ["nit", "1234567-9", "12345679", "1234567-9"],
    ["nit", "0001234567-9", "12345679", "1234567-9"],
    ["nit", "1007919-k", "1007919K", "1007919-K"],
  ],
  invalid: [
    ["cui", "1234 56789 2301", "invalid_format"],
    ["cui", "1234 56789 0000", "invalid_format"],
    ["cui", "1234 56789 0118", "invalid_format"],
    ["cui", "1234 56788 0101", "invalid_checksum"],
    ["cui", "1234 56789 010", "invalid_length"],
    ["nit", "1234567-8", "invalid_checksum"],
    ["nit", "1007919-9", "invalid_checksum"],
    ["nit", "12K4567-9", "invalid_format"],
    ["nit", "9", "invalid_length"],
    ["nit", "1234567890123", "invalid_length"],
  ],
  detect: [
    ["1234 56789 0101", "cui", true],
    ["1234567-9", "nit", true],
    ["1007919-K", "nit", true],
  ],
  checkIndex: { cui: 8 },
  mask: [
    ["cui", "1234567890101", undefined, "**** ***** 0101"],
    ["nit", "1234567-9", 3, "*****67-9"],
  ],
});

describe("GT municipalities", () => {
  it("cover the 22 departments and 340 municipalities", () => {
    expect(GT_MUNICIPALITIES).toHaveLength(22);
    expect(GT_MUNICIPALITIES.reduce((a, b) => a + b, 0)).toBe(340);
  });
});
