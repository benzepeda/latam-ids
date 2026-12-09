import { describeCountry } from "../helpers";

describeCountry("VE", {
  valid: [
    ["cedula", "V-12.345.678", "V12345678", "V-12.345.678"],
    ["cedula", "v12345678", "V12345678", "V-12.345.678"],
    ["cedula", "E-84.123.456", "E84123456", "E-84.123.456"],
    ["rif", "J-12345678-4", "J123456784", "J-12345678-4"],
    ["rif", "j123456784", "J123456784", "J-12345678-4"],
  ],
  invalid: [
    ["cedula", "12345678", "invalid_format"],
    ["cedula", "VE12345678", "invalid_format"],
    ["cedula", "V-1234", "invalid_length"],
    ["cedula", "V-01234567", "invalid_format"],
    ["cedula", "J-12345678", "invalid_chars"],
    ["rif", "J-12345678-5", "invalid_checksum"],
    ["rif", "J-1234567-4", "invalid_length"],
    ["rif", "JJ2345678-4", "invalid_format"],
    ["rif", "X-12345678-4", "invalid_chars"],
  ],
  detect: [
    ["V-12.345.678", "cedula", true],
    ["J-12345678-4", "rif", true],
  ],
  mask: [
    ["cedula", "V12345678", undefined, "*-**.**5.678"],
    ["rif", "J123456784", undefined, "*-*****678-4"],
  ],
});
