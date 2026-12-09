import { describeCountry } from "../helpers";

describeCountry("CO", {
  valid: [
    ["cc", "1.023.456.789", "1023456789", "1.023.456.789"],
    ["cc", "1023456789", "1023456789", "1.023.456.789"],
    ["cc", "123", "123", "123"],
    ["nit", "900.123.456-8", "9001234568", "900.123.456-8"],
    ["nit", "9001234568", "9001234568", "900.123.456-8"],
  ],
  invalid: [
    ["cc", "12", "invalid_length"],
    ["cc", "12345678901", "invalid_length"],
    ["cc", "0123", "invalid_format"],
    ["nit", "900.123.456-7", "invalid_checksum"],
    ["nit", "123456-7", "invalid_length"],
    ["nit", "000.000.000-0", "invalid_format"],
  ],
  detect: [
    ["1.023.456.789", "cc", true],
    ["900.123.456-8", "nit", true],
  ],
  mask: [
    ["cc", "1023456789", undefined, "*.***.**6.789"],
    ["nit", "9001234568", undefined, "***.***.456-8"],
  ],
});
