import { describe, expect, it } from "vitest";
import { pad, pick, randomDigits, randomInt, retry, seeded } from "../../src/core/random";

describe("random helpers", () => {
  it("seeded generators are deterministic and in [0, 1)", () => {
    const a = seeded(5);
    const b = seeded(5);
    for (let i = 0; i < 100; i++) {
      const x = a();
      expect(x).toBe(b());
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThan(1);
    }
  });

  it("randomDigits never starts with 0 unless allowed", () => {
    expect(randomDigits(() => 0, 4)).toBe("1000");
    expect(randomDigits(() => 0, 4, true)).toBe("0000");
    expect(randomDigits(() => 0.999, 3)).toBe("999");
  });

  it("randomInt, pick and pad", () => {
    expect(randomInt(() => 0, 3, 7)).toBe(3);
    expect(randomInt(() => 0.999, 3, 7)).toBe(7);
    expect(pick(() => 0.5, ["a", "b", "c"])).toBe("b");
    expect(pad(7)).toBe("07");
    expect(pad(7, 3)).toBe("007");
  });

  it("retry calls again until a value comes back", () => {
    let calls = 0;
    expect(retry(() => (++calls < 3 ? null : "ok"))).toBe("ok");
    expect(calls).toBe(3);
  });
});
