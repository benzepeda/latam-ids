import { describeCountry } from "../helpers";

describeCountry("UY", {
  valid: [
    ["ci", "1.234.567-2", "12345672", "1.234.567-2"],
    ["ci", "12345672", "12345672", "1.234.567-2"],
    ["ci", "123.456-1", "1234561", "123.456-1"],
    ["rut", "211234560019", "211234560019", "211234560019"],
    ["rut", "21 123456 001 9", "211234560019", "211234560019"],
  ],
  invalid: [
    ["ci", "1.234.567-3", "invalid_checksum"],
    ["ci", "123456", "invalid_length"],
    ["ci", "0000000-0", "invalid_format"],
    ["rut", "211234560018", "invalid_checksum"],
    ["rut", "231234560019", "invalid_format"],
    ["rut", "001234560019", "invalid_format"],
    ["rut", "210000000019", "invalid_format"],
    ["rut", "211234560029", "invalid_format"],
    ["rut", "21123456001", "invalid_length"],
  ],
  detect: [
    ["1.234.567-2", "ci", true],
    ["211234560019", "rut", true],
  ],
  mask: [
    ["ci", "12345672", undefined, "*.***.567-2"],
    ["rut", "211234560019", undefined, "********0019"],
  ],
});
