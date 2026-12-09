import { describe, expect, it } from "vitest";
import {
  digitsOf,
  luhnCheckDigit,
  luhnValid,
  mod,
  mod11Cycle7,
  weightedSum,
  weightsFromRight,
} from "../../src/core/checksum";

describe("checksum helpers", () => {
  it("digitsOf", () => expect(digitsOf("0915")).toEqual([0, 9, 1, 5]));

  it("weightedSum ignores extra values or weights", () => {
    expect(weightedSum([1, 2, 3], [3, 2, 1])).toBe(10);
    expect(weightedSum([1, 2, 3], [1])).toBe(1);
    expect(weightedSum([1], [1, 2, 3])).toBe(1);
  });

  it("mod is never negative", () => {
    expect(mod(-1, 11)).toBe(10);
    expect(mod(-22, 11)).toBe(0);
    expect(mod(23, 11)).toBe(1);
  });

  it("weightsFromRight", () => {
    expect(weightsFromRight(4)).toEqual([5, 4, 3, 2]);
    expect(weightsFromRight(8, 7)).toEqual([3, 2, 7, 6, 5, 4, 3, 2]);
  });

  it("mod11Cycle7 (Chile RUT)", () => {
    expect(mod11Cycle7("12345678")).toBe(5);
    expect(mod11Cycle7("10055433")).toBe(10);
  });

  it("Luhn", () => {
    expect(luhnCheckDigit("7992739871")).toBe(3);
    expect(luhnValid("79927398713")).toBe(true);
    expect(luhnValid("79927398710")).toBe(false);
    expect(luhnCheckDigit("0")).toBe(0);
  });
});
