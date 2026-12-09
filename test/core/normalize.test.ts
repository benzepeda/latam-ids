import { describe, expect, it } from "vitest";
import { groups, isDigits, isRepeated, stripSeparators, thousands } from "../../src/core/normalize";

describe("normalize helpers", () => {
  it("strips every usual separator and uppercases", () => {
    expect(stripSeparators(" 12.345.678-k ")).toBe("12345678K");
    expect(stripSeparators("12/AB c–d—e_f,g·h")).toBe("12ABCDEFGH");
    expect(stripSeparators("ñ&")).toBe("Ñ&");
  });

  it("isDigits", () => {
    expect(isDigits("0123")).toBe(true);
    expect(isDigits("")).toBe(false);
    expect(isDigits("12a")).toBe(false);
  });

  it("thousands", () => {
    expect(thousands("1")).toBe("1");
    expect(thousands("1234")).toBe("1.234");
    expect(thousands("1234567890")).toBe("1.234.567.890");
  });

  it("groups", () =>
    expect(groups("06140101901015", [4, 6, 3, 1])).toEqual(["0614", "010190", "101", "5"]));

  it("isRepeated", () => {
    expect(isRepeated("1111")).toBe(true);
    expect(isRepeated("1112")).toBe(false);
    expect(isRepeated("1")).toBe(false);
  });
});
