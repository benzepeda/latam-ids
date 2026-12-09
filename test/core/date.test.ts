import { describe, expect, it } from "vitest";
import { isValidDate, isValidShortDate } from "../../src/core/date";

describe("dates", () => {
  it("knows month lengths and leap years", () => {
    expect(isValidDate(2024, 2, 29)).toBe(true);
    expect(isValidDate(2023, 2, 29)).toBe(false);
    expect(isValidDate(1900, 2, 29)).toBe(false);
    expect(isValidDate(2000, 2, 29)).toBe(true);
    expect(isValidDate(2024, 4, 31)).toBe(false);
    expect(isValidDate(2024, 12, 31)).toBe(true);
    expect(isValidDate(2024, 13, 1)).toBe(false);
    expect(isValidDate(2024, 0, 1)).toBe(false);
    expect(isValidDate(2024, 1, 0)).toBe(false);
    expect(isValidDate(2024.5, 1, 1)).toBe(false);
  });

  it("checks YYMMDD in any of the given centuries", () => {
    expect(isValidShortDate("000229", [1900])).toBe(false);
    expect(isValidShortDate("000229", [1900, 2000])).toBe(true);
    expect(isValidShortDate("991332", [1900, 2000])).toBe(false);
  });
});
