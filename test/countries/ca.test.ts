import { describeCountry } from "../helpers";

describeCountry("CA", {
  valid: [
    ["sin", "123 456 782", "123456782", "123 456 782"],
    ["sin", "123-456-782", "123456782", "123 456 782"],
    ["bn", "123456782", "123456782", "123456782"],
    ["bn", "123456782 RT 0001", "123456782RT0001", "123456782 RT 0001"],
    ["bn", "123456782rc0002", "123456782RC0002", "123456782 RC 0002"],
  ],
  invalid: [
    ["sin", "123 456 783", "invalid_checksum"],
    ["sin", "023 456 785", "invalid_format"],
    ["sin", "823 456 789", "invalid_format"],
    ["sin", "123 456 78", "invalid_length"],
    ["bn", "123456783", "invalid_checksum"],
    ["bn", "123456783 RT 0001", "invalid_checksum"],
    ["bn", "123456782 RX 0001", "invalid_format"],
    ["bn", "123456782 RT 001", "invalid_length"],
    ["bn", "12345678A RT 0001", "invalid_format"],
    ["bn", "123456782 RT ABCD", "invalid_format"],
  ],
  detect: [
    ["123 456 782", "sin", true],
    ["123456782 RT 0001", "bn", true],
  ],
  // The check digit is the 9th; a program account may follow.
  checkIndex: { bn: 8 },
  mask: [
    ["sin", "123456782", undefined, "*** **6 782"],
    ["bn", "123456782RT0001", undefined, "********* ** 0001"],
  ],
});
