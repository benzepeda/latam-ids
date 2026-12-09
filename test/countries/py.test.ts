import { describeCountry } from "../helpers";

describeCountry("PY", {
  valid: [
    ["ci", "1.234.567", "1234567", "1.234.567"],
    ["ci", "1234567", "1234567", "1.234.567"],
    ["ruc", "80012345-0", "800123450", "80012345-0"],
    ["ruc", "800123450", "800123450", "80012345-0"],
  ],
  invalid: [
    ["ci", "1234", "invalid_length"],
    ["ci", "0123456", "invalid_format"],
    ["ruc", "80012345-1", "invalid_checksum"],
    ["ruc", "1234", "invalid_length"],
    ["ruc", "012345-6", "invalid_format"],
  ],
  detect: [
    ["80012345-0", "ruc", true],
    ["1.234.567", "ci", true],
  ],
  mask: [
    ["ci", "1234567", undefined, "*.***.567"],
    ["ruc", "800123450", undefined, "*****345-0"],
  ],
});
