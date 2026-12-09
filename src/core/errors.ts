import type { ErrorCode, ValidationError } from "./types";

/** Builds a ValidationError. */
export function fail(code: ErrorCode, message: string): ValidationError {
  return { code, message };
}

export const lengthError = (what: string, expected: string): ValidationError =>
  fail("invalid_length", `${what} must have ${expected}.`);

export const checksumError = (what: string): ValidationError =>
  fail("invalid_checksum", `The check digit of the ${what} does not match.`);
