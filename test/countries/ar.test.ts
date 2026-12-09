import { describe, expect, it } from "vitest";
import { describeCountry } from "../helpers";
import { isValid } from "../../src/index";

describeCountry("AR", {
  valid: [
    ["dni", "12.345.678", "12345678", "12.345.678"],
    ["dni", "1234567", "1234567", "1.234.567"],
    ["cuit", "20-12345678-6", "20123456786", "20-12345678-6"],
    ["cuit", "20123456786", "20123456786", "20-12345678-6"],
    ["cuit", "30-12345678-1", "30123456781", "30-12345678-1"],
    ["cuit", "23-10000148-9", "23100001489", "23-10000148-9"],
  ],
  invalid: [
    ["dni", "123456", "invalid_length"],
    ["dni", "01234567", "invalid_format"],
    ["cuit", "20-12345678-7", "invalid_checksum"],
    ["cuit", "21-12345678-6", "invalid_format"],
    ["cuit", "20-1234567-6", "invalid_length"],
  ],
  detect: [
    ["20-12345678-6", "cuit", true],
    ["12.345.678", "dni", true],
  ],
  mask: [
    ["dni", "12345678", undefined, "**.**5.678"],
    ["cuit", "20123456786", undefined, "**-*****678-6"],
  ],
});

describe("AR CUIT with a check result of 10", () => {
  it("is never valid with the original prefix (ARCA reissues it as 23)", () => {
    for (const d of "0123456789")
      expect(isValid(`2010000148${d}`, { country: "AR", type: "cuit" })).toBe(false);
  });
});
