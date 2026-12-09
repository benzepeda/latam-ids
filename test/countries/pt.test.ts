import { describeCountry } from "../helpers";

describeCountry("PT", {
  valid: [
    ["nif", "123 456 789", "123456789", "123 456 789"],
    ["nif", "123456789", "123456789", "123 456 789"],
    ["nif", "451234561", "451234561", "451 234 561"],
    ["nipc", "501 234 560", "501234560", "501 234 560"],
    ["nipc", "991234561", "991234561", "991 234 561"],
  ],
  invalid: [
    ["nif", "123456788", "invalid_checksum"],
    ["nif", "501234560", "invalid_format"],
    ["nif", "461234560", "invalid_format"],
    ["nif", "12345678", "invalid_length"],
    ["nipc", "501234561", "invalid_checksum"],
    ["nipc", "123456789", "invalid_format"],
    ["nipc", "800000000", "invalid_format"],
    ["nipc", "5012345600", "invalid_length"],
  ],
  detect: [
    ["123 456 789", "nif", true],
    ["501 234 560", "nipc", true],
  ],
  mask: [
    ["nif", "123456789", undefined, "*** **6 789"],
    ["nipc", "501234560", undefined, "*** **4 560"],
  ],
});
