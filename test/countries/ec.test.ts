import { describeCountry } from "../helpers";

describeCountry("EC", {
  valid: [
    ["cedula", "171234567-5", "1712345675", "171234567-5"],
    ["cedula", "1712345675", "1712345675", "171234567-5"],
    ["ruc", "1712345675001", "1712345675001", "1712345675001"],
    ["ruc", "1791234561001", "1791234561001", "1791234561001"],
    ["ruc", "1761234510001", "1761234510001", "1761234510001"],
  ],
  invalid: [
    ["cedula", "1712345676", "invalid_checksum"],
    ["cedula", "2512345675", "invalid_format"],
    ["cedula", "1772345675", "invalid_format"],
    ["cedula", "171234567", "invalid_length"],
    ["ruc", "1712345675000", "invalid_format"],
    ["ruc", "1712345676001", "invalid_checksum"],
    ["ruc", "1791234562001", "invalid_checksum"],
    ["ruc", "1791234561000", "invalid_format"],
    ["ruc", "1761234510000", "invalid_format"],
    ["ruc", "1771234561001", "invalid_format"],
    ["ruc", "2591234561001", "invalid_format"],
    ["ruc", "179123456100", "invalid_length"],
  ],
  detect: [
    ["171234567-5", "cedula", true],
    ["1791234561001", "ruc", true],
  ],
  // The check digit is at position 9 (public entities) or 10 (others): see the invalid cases.
  checkIndex: { ruc: -1 },
  mask: [
    ["cedula", "1712345675", undefined, "******567-5"],
    ["ruc", "1791234561001", undefined, "*********1001"],
  ],
});
