import { describeCountry } from "../helpers";

describeCountry("CR", {
  valid: [
    ["cedula", "1-0234-0567", "102340567", "1-0234-0567"],
    ["cedula", "1-234-567", "102340567", "1-0234-0567"],
    ["cedula", "01-0234-0567", "102340567", "1-0234-0567"],
    ["cedula", "0102340567", "102340567", "1-0234-0567"],
    ["cedula", "102340567", "102340567", "1-0234-0567"],
    ["cedula_juridica", "3-101-123456", "3101123456", "3-101-123456"],
    ["cedula_juridica", "2-100-042005", "2100042005", "2-100-042005"],
    ["cedula_juridica", "4-000-042138", "4000042138", "4-000-042138"],
    ["cedula_juridica", "5-001-042138", "5001042138", "5-001-042138"],
    ["dimex", "155812345678", "155812345678", "155812345678"],
    ["dimex", "15581234567", "15581234567", "15581234567"],
    ["nite", "4000123456", "4000123456", "4000123456"],
  ],
  invalid: [
    ["cedula", "12345678", "invalid_length"],
    ["cedula", "0-1234-5678", "invalid_format"],
    ["cedula_juridica", "3-999-123456", "invalid_format"],
    ["cedula_juridica", "6-101-123456", "invalid_format"],
    ["cedula_juridica", "3-101-12345", "invalid_length"],
    ["dimex", "255812345678", "invalid_format"],
    ["dimex", "1558123456", "invalid_length"],
    ["nite", "400012345", "invalid_length"],
    ["nite", "0000000000", "invalid_format"],
  ],
  detect: [
    ["1-0234-0567", "cedula", true],
    ["3-101-123456", "cedula_juridica", true],
    ["155812345678", "dimex", true],
  ],
  mask: [
    ["cedula", "1-0234-0567", undefined, "*-****-0567"],
    ["cedula_juridica", "3101123456", 3, "*-***-***456"],
  ],
});
