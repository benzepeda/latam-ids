import { describeCountry } from "../helpers";

describeCountry("BO", {
  valid: [
    ["ci", "1234567", "1234567", "1234567"],
    ["ci", "1234567 LP", "1234567", "1234567"],
    ["ci", "1234567-1A", "12345671A", "1234567-1A"],
    ["ci", "1234567-1a SC", "12345671A", "1234567-1A"],
    ["nit", "1023456789", "1023456789", "1023456789"],
  ],
  invalid: [
    ["ci", "123", "invalid_length"],
    ["ci", "12345678901", "invalid_length"],
    ["ci", "0123456", "invalid_format"],
    ["ci", "1234567-AA", "invalid_format"],
    ["nit", "1234", "invalid_length"],
    ["nit", "0123456", "invalid_format"],
  ],
  detect: [
    ["1234567-1A", "ci", true],
    ["1234567", "ci", true],
  ],
  mask: [
    ["ci", "1234567-1A", undefined, "*****67-1A"],
    ["nit", "1023456789", undefined, "******6789"],
  ],
});
