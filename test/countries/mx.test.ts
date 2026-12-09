import { describeCountry } from "../helpers";

describeCountry("MX", {
  valid: [
    ["rfc", "MAPR850315H50", "MAPR850315H50", "MAPR850315H50"],
    ["rfc", "mapr-850315-h50", "MAPR850315H50", "MAPR850315H50"],
    ["rfc", "ABC680524P73", "ABC680524P73", "ABC680524P73"],
    ["curp", "MAPR850315HDFRRN05", "MAPR850315HDFRRN05", "MAPR850315HDFRRN05"],
    ["curp", "mapr850315hdfrrn05", "MAPR850315HDFRRN05", "MAPR850315HDFRRN05"],
    ["curp", "MAPR050315HDFRRNA7", "MAPR050315HDFRRNA7", "MAPR050315HDFRRNA7"],
  ],
  invalid: [
    ["rfc", "MAPR850315H51", "invalid_checksum"],
    ["rfc", "MAPR851315H50", "invalid_date"],
    ["rfc", "MAPR850230H50", "invalid_date"],
    ["rfc", "MAPR850315W50", "invalid_format"],
    ["rfc", "MAPR850315H5", "invalid_format"],
    ["rfc", "MAP1850315H50", "invalid_format"],
    ["rfc", "MAPR850315", "invalid_length"],
    ["rfc", "MAPR850315H5$", "invalid_chars"],
    ["curp", "MAPR850315HDFRRN06", "invalid_checksum"],
    ["curp", "MAPR851315HDFRRN05", "invalid_date"],
    ["curp", "MAPR050229HDFRRNA7", "invalid_date"],
    ["curp", "MAPR850315XDFRRN05", "invalid_format"],
    ["curp", "MAPR850315HZZRRN05", "invalid_format"],
    ["curp", "MAPR850315HDFRRN5A", "invalid_format"],
    ["curp", "MAPR850315HDFRRN0", "invalid_length"],
  ],
  detect: [
    ["MAPR850315H50", "rfc", true],
    ["ABC680524P73", "rfc", true],
    ["MAPR850315HDFRRN05", "curp", true],
  ],
  mask: [
    ["rfc", "MAPR850315H50", undefined, "*********5H50"],
    ["curp", "MAPR850315HDFRRN05", 6, "************FRRN05"],
  ],
});
