import { describeCountry } from "../helpers";

describeCountry("PE", {
  valid: [
    ["dni", "12345678", "12345678", "12345678"],
    ["dni", "12 345 678", "12345678", "12345678"],
    ["ruc", "20123456786", "20123456786", "20123456786"],
    ["ruc", "20-12345678-6", "20123456786", "20123456786"],
  ],
  invalid: [
    ["dni", "1234567", "invalid_length"],
    ["dni", "00000000", "invalid_format"],
    ["ruc", "20123456787", "invalid_checksum"],
    ["ruc", "30123456786", "invalid_format"],
    ["ruc", "2012345678", "invalid_length"],
  ],
  detect: [
    ["20123456786", "ruc", true],
    ["12345678", "dni", true],
  ],
  mask: [
    ["dni", "12345678", undefined, "****5678"],
    ["ruc", "20123456786", 3, "********786"],
  ],
});
