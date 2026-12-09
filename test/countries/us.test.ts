import { describe, expect, it } from "vitest";
import { describeCountry } from "../helpers";
import { EIN_PREFIXES } from "../../src/countries/us";

describeCountry("US", {
  valid: [
    ["ssn", "123-45-6789", "123456789", "123-45-6789"],
    ["ssn", "123 45 6789", "123456789", "123-45-6789"],
    ["ssn", "899-99-9999", "899999999", "899-99-9999"],
    ["itin", "912-70-1234", "912701234", "912-70-1234"],
    ["itin", "912-50-1234", "912501234", "912-50-1234"],
    ["itin", "999-99-9999", "999999999", "999-99-9999"],
    ["ein", "12-3456789", "123456789", "12-3456789"],
    ["ein", "311234567", "311234567", "31-1234567"],
  ],
  invalid: [
    ["ssn", "000-12-3456", "invalid_format"],
    ["ssn", "666-12-3456", "invalid_format"],
    ["ssn", "900-12-3456", "invalid_format"],
    ["ssn", "123-00-4567", "invalid_format"],
    ["ssn", "123-45-0000", "invalid_format"],
    ["ssn", "123-45-678", "invalid_length"],
    ["itin", "812-70-1234", "invalid_format"],
    ["itin", "912-66-1234", "invalid_format"],
    ["itin", "912-89-1234", "invalid_format"],
    ["itin", "912-93-1234", "invalid_format"],
    ["itin", "912-49-1234", "invalid_format"],
    ["itin", "912-70-123", "invalid_length"],
    ["ein", "07-1234567", "invalid_format"],
    ["ein", "00-1234567", "invalid_format"],
    ["ein", "12-345678", "invalid_length"],
  ],
  detect: [
    ["123-45-6789", "ssn", true],
    ["912-70-1234", "itin", true],
    ["000-12-3456", "ssn", false],
  ],
  mask: [
    ["ssn", "123-45-6789", undefined, "***-**-6789"],
    ["ein", "12-3456789", undefined, "**-***6789"],
  ],
});

describe("US EIN prefixes", () => {
  it("are the 83 two-digit prefixes the IRS lists, without 00, 07-09, 17-19, 28-29, 49, 69, 70, 78-79, 89, 96-97", () => {
    expect(EIN_PREFIXES).toHaveLength(83);
    for (const p of [
      "00",
      "07",
      "08",
      "09",
      "17",
      "18",
      "19",
      "28",
      "29",
      "49",
      "69",
      "70",
      "78",
      "79",
      "89",
      "96",
      "97",
    ])
      expect(EIN_PREFIXES).not.toContain(p);
  });
});
