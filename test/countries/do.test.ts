import { describeCountry } from "../helpers";

describeCountry("DO", {
  valid: [
    ["cedula", "001-1234567-3", "00112345673", "001-1234567-3"],
    ["cedula", "00112345673", "00112345673", "001-1234567-3"],
    ["rnc", "1-01-23456-3", "101234563", "1-01-23456-3"],
    ["rnc", "101234563", "101234563", "1-01-23456-3"],
  ],
  invalid: [
    ["cedula", "001-1234567-4", "invalid_checksum"],
    ["cedula", "001-123456-3", "invalid_length"],
    ["cedula", "111-1111111-1", "invalid_format"],
    ["rnc", "1-01-23456-4", "invalid_checksum"],
    ["rnc", "1-01-2345-6", "invalid_length"],
    ["rnc", "000000000", "invalid_format"],
  ],
  detect: [
    ["001-1234567-3", "cedula", true],
    ["1-01-23456-3", "rnc", true],
  ],
  mask: [
    ["cedula", "00112345673", undefined, "***-****567-3"],
    ["rnc", "101234563", undefined, "*-**-**456-3"],
  ],
});
