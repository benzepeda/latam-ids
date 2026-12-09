import { describe, expect, it } from "vitest";
import {
  VERSION,
  detect,
  format,
  generate,
  isValid,
  list,
  mask,
  normalize,
  validate,
} from "../src/index";
import { seeded, synthetic } from "./helpers";
import pkg from "../package.json";

describe("validate()", () => {
  it("returns the documented shape", () => {
    expect(validate("01234567-8", { country: "SV", type: "dui" })).toEqual({
      valid: true,
      country: "SV",
      type: "dui",
      normalized: "012345678",
      formatted: "01234567-8",
      errors: [],
    });
  });

  it("accepts lower or upper case country and type", () => {
    expect(isValid("01234567-8", { country: "sv", type: "DUI" })).toBe(true);
    expect(isValid("01234567-8", { country: " sv ", type: "dui" } as never)).toBe(true);
  });

  it("does not throw for invalid input of any kind", () => {
    for (const value of ["", "   ", "x", "💥", "1".repeat(10_000), null, undefined, 12345678]) {
      expect(() => validate(value as never, { country: "SV", type: "dui" })).not.toThrow();
      expect(() => validate(value as never, { country: "SV" })).not.toThrow();
    }
    expect(validate(null as never, { country: "SV", type: "dui" }).errors[0]!.code).toBe("empty");
    expect(validate(null as never, { country: "SV" }).errors[0]!.code).toBe("empty");
    expect(validate(12345678 as never, { country: "AR", type: "dni" }).valid).toBe(true);
  });

  it("throws only for countries or types that do not exist", () => {
    expect(() => validate("1", { country: "XX" as never })).toThrow(/unknown country "XX"/);
    expect(() => validate("1", { country: "SV", type: "curp" as never })).toThrow(
      /unknown type "curp" for SV. Supported: dui, nit, nrc/,
    );
    expect(() => validate("1", undefined as never)).toThrow(TypeError);
    expect(() => validate("1", {} as never)).toThrow(/unknown country ""/);
  });

  it("treats an empty type as 'detect'", () => {
    expect(validate("01234567-8", { country: "SV", type: "" as never }).type).toBe("dui");
    expect(validate("01234567-8", { country: "SV", type: null as never }).type).toBe("dui");
  });

  it("is fast on very long input (no catastrophic regular expressions)", () => {
    const long = "1-".repeat(50_000) + "x";
    const started = Date.now();
    for (const d of list()) validate(long, { country: d.country as never, type: d.type as never });
    detect(long);
    expect(Date.now() - started).toBeLessThan(2000);
  });
});

describe("normalize() and format()", () => {
  it("normalize keeps only meaningful characters", () => {
    expect(normalize(" 12.345.678-k ", { country: "CL", type: "rut" })).toBe("12345678K");
    expect(normalize("123.456.789-09", { country: "BR" })).toBe("12345678909");
  });

  it("format returns the official format, or the normalized value when invalid", () => {
    expect(format("12345678909", { country: "BR", type: "cpf" })).toBe("123.456.789-09");
    expect(format("12345678900", { country: "BR", type: "cpf" })).toBe("12345678900");
  });
});

describe("detect()", () => {
  it("finds DUI for a DUI-shaped value in SV, before the 9-digit NIT", () => {
    const found = detect("01234567-8", { country: "SV" });
    expect(found.map((c) => c.type)).toEqual(["dui", "nit"]);
    expect(found[0]).toMatchObject({ country: "SV", valid: true, formatted: "01234567-8" });
  });

  it("finds NIT for 14 digits in SV", () => {
    expect(detect("06140101901015", { country: "sv" })[0]).toMatchObject({
      type: "nit",
      valid: true,
    });
  });

  it("without a country, puts valid numbers with a check digit first", () => {
    const found = detect("12.345.678-5");
    expect(found[0]).toMatchObject({ country: "CL", type: "rut", valid: true });
    const firstInvalid = found.findIndex((c) => !c.valid);
    expect(found.slice(firstInvalid).every((c) => !c.valid)).toBe(true);
  });

  it("returns an empty list for empty or unrecognisable values", () => {
    expect(detect("")).toEqual([]);
    expect(detect("hello world")).toEqual([]);
    expect(detect("1", { country: "SV" })).toEqual([]);
  });

  it("recognises every type's example in its own country", () => {
    for (const d of list()) {
      const found = detect(d.example, { country: d.country as never });
      expect(found.some((c) => c.type === d.type && c.valid)).toBe(true);
    }
  });

  it("throws for an unknown country", () => {
    expect(() => detect("1", { country: "XX" as never })).toThrow(RangeError);
    expect(detect("01234567-8", null as never).length).toBeGreaterThan(0);
  });
});

describe("mask()", () => {
  it("keeps separators and the last characters", () => {
    expect(mask("01234567-8", { country: "SV", type: "dui" })).toBe("*****567-8");
    expect(mask("012345678", { country: "SV", type: "dui", visible: 0 })).toBe("********-*");
    expect(mask("01234567-8", { country: "SV" })).toBe("*****567-8");
  });

  it("masks invalid values too, on their normalized form", () => {
    expect(mask("01234567-9", { country: "SV", type: "dui" })).toBe("*****5679");
    expect(mask("", { country: "SV", type: "dui" })).toBe("");
  });

  it("handles odd visible values", () => {
    expect(mask("01234567-8", { country: "SV", type: "dui", visible: -3 })).toBe("********-*");
    expect(mask("01234567-8", { country: "SV", type: "dui", visible: 2.9 })).toBe("*******7-8");
  });
});

describe("list()", () => {
  const docs = list();

  it("covers 21 countries and 45 document types", () => {
    expect(new Set(docs.map((d) => d.country)).size).toBe(21);
    expect(docs).toHaveLength(45);
  });

  it("has names in English and Spanish, an example, a checksum flag and sources", () => {
    for (const d of docs) {
      expect(d.country).toMatch(/^[A-Z]{2}$/);
      expect(d.type).toMatch(/^[a-z_]+$/);
      expect(d.name.en.length).toBeGreaterThan(3);
      expect(d.name.es.length).toBeGreaterThan(3);
      expect(d.countryName.en.length).toBeGreaterThan(3);
      expect(typeof d.checksum).toBe("boolean");
      expect(d.sources.length).toBeGreaterThan(0);
      for (const s of d.sources) expect(s).toMatch(/^https:\/\//);
      expect(isValid(d.example, { country: d.country as never, type: d.type as never })).toBe(true);
      if (!d.checksum) expect(d.note).toBeTruthy();
    }
  });

  it("returns copies that callers cannot use to change the library", () => {
    const first = list();
    first[0]!.sources.push("https://example.com");
    first[0]!.name.en = "changed";
    expect(list()[0]!.sources).not.toContain("https://example.com");
    expect(list()[0]!.name.en).not.toBe("changed");
  });
});

describe("generate()", () => {
  it("creates valid, formatted numbers", () => {
    for (const d of list()) {
      const value = generate({ country: d.country as never, type: d.type as never }, seeded(3));
      const r = validate(value, { country: d.country as never, type: d.type as never });
      expect(r.valid).toBe(true);
      expect(r.formatted).toBe(value);
    }
    expect(isValid(generate({ country: "SV", type: "dui" }), { country: "SV", type: "dui" })).toBe(
      true,
    );
  });

  it("throws for unknown types", () => {
    expect(() => generate({ country: "SV", type: "x" as never })).toThrow(RangeError);
    expect(() => generate(undefined as never)).toThrow(TypeError);
  });
});

describe("single-digit changes", () => {
  // Strong check digits (module 11 with K or a 10-means-invalid rule, Luhn, module 23) catch every
  // single-digit substitution. The others have documented collisions: module 10 with even weights
  // (DUI, CUI, CURP, Uruguay CI), module 11 folded to one digit (two remainders share a digit:
  // SV NIT, RNC, CO NIT, RIF, PE RUC, PY RUC, CPF, CNPJ) and digits outside the checksum
  // (GT CUI department/municipality, EC RUC establishment).
  const strong = [
    "GT nit",
    "NI cedula",
    "MX rfc",
    "DO cedula",
    "EC cedula",
    "CL rut",
    "AR cuit",
    "UY rut",
    "CA sin",
    "ES dni",
    "ES nie",
    "ES cif",
  ];

  for (const d of list().filter((x) => x.checksum)) {
    const key = `${d.country} ${d.type}`;
    it(`${key}: ${strong.includes(key) ? "always" : "almost always"} detected`, () => {
      const o = { country: d.country as never, type: d.type as never };
      let total = 0;
      let missed = 0;
      for (const s of synthetic(d.country, d.type, 40, 99)) {
        const n = normalize(s, o);
        for (let i = 0; i < n.length; i++) {
          if (!/\d/.test(n[i]!)) continue;
          for (const x of "0123456789") {
            if (x === n[i]) continue;
            total++;
            if (isValid(n.slice(0, i) + x + n.slice(i + 1), o)) missed++;
          }
        }
      }
      if (strong.includes(key)) expect(missed).toBe(0);
      else expect(missed / total).toBeLessThan(0.3);
    });
  }
});

it("VERSION matches package.json", () => {
  expect(VERSION).toBe(pkg.version);
});
