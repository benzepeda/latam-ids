import { describeCountry } from "../helpers";

describeCountry("ES", {
  valid: [
    ["dni", "12345678Z", "12345678Z", "12345678Z"],
    ["dni", "12345678-z", "12345678Z", "12345678Z"],
    ["nie", "X1234567L", "X1234567L", "X1234567L"],
    ["nie", "x-1234567-l", "X1234567L", "X1234567L"],
    ["cif", "B12345674", "B12345674", "B12345674"],
    ["cif", "B1234567D", "B1234567D", "B1234567D"],
    ["cif", "q-1234567-d", "Q1234567D", "Q1234567D"],
  ],
  invalid: [
    ["dni", "12345678A", "invalid_checksum"],
    ["dni", "1234567Z", "invalid_length"],
    ["dni", "1234567ZZ", "invalid_format"],
    ["nie", "X1234567A", "invalid_checksum"],
    ["nie", "A1234567L", "invalid_format"],
    ["nie", "X123456L", "invalid_length"],
    ["cif", "B12345675", "invalid_checksum"],
    ["cif", "B1234567E", "invalid_checksum"],
    ["cif", "I12345674", "invalid_format"],
    ["cif", "BB2345674", "invalid_format"],
    ["cif", "B1234567", "invalid_length"],
  ],
  detect: [
    ["12345678Z", "dni", true],
    ["X1234567L", "nie", true],
    ["B12345674", "cif", true],
  ],
  // The control of an entity NIF may be a digit or its letter: changes are tested by hand above.
  checkIndex: { cif: -1 },
  mask: [
    ["dni", "12345678Z", undefined, "*****678Z"],
    ["cif", "B12345674", undefined, "*****5674"],
  ],
});
