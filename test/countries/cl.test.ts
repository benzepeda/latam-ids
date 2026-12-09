import { describeCountry } from "../helpers";

describeCountry("CL", {
  valid: [
    ["rut", "12.345.678-5", "123456785", "12.345.678-5"],
    ["rut", "123456785", "123456785", "12.345.678-5"],
    ["rut", "012.345.678-5", "123456785", "12.345.678-5"],
    ["rut", "10.055.433-k", "10055433K", "10.055.433-K"],
  ],
  invalid: [
    ["rut", "12.345.678-K", "invalid_checksum"],
    ["rut", "12.345.678-4", "invalid_checksum"],
    ["rut", "1.234-5", "invalid_length"],
    ["rut", "12K45678-5", "invalid_format"],
  ],
  detect: [
    ["12.345.678-5", "rut", true],
    ["10.055.433-K", "rut", true],
  ],
  mask: [
    ["rut", "12.345.678-5", undefined, "**.***.678-5"],
    ["rut", "12.345.678-5", 1, "**.***.***-5"],
  ],
});
