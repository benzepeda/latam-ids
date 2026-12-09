import { describe, expect, it } from "vitest";
import * as latam from "../src/index";
import { countryApi } from "../src/core/country";
import { seeded } from "../src/core/random";
import { ALL_COUNTRIES } from "../src/countries";
import type { ErrorCode } from "../src/core/types";

export { seeded };

/**
 * Synthetic numbers for a type: built by the library's own generator from random (seeded)
 * bodies, so they are never real people's or companies' documents.
 */
export function synthetic(country: string, type: string, count: number, seed = 1): string[] {
  const random = seeded(seed);
  return Array.from({ length: count }, () =>
    latam.generate({ country: country as never, type: type as never }, random),
  );
}

export interface CountrySpec {
  /** [type, input, normalized, formatted] */
  valid: Array<[string, string, string, string]>;
  /** [type, input, expected error code] */
  invalid: Array<[string, string, ErrorCode]>;
  /** [input, expected best type, expected validity] */
  detect: Array<[string, string, boolean]>;
  /** [type, input, visible, expected] */
  mask: Array<[string, string, number | undefined, string]>;
  /** Index of the check character when it is not the last one (-1: varies, tested by hand). */
  checkIndex?: Record<string, number>;
}

/** Shared checks every country must pass, plus the country's own cases. */
export function describeCountry(code: string, spec: CountrySpec): void {
  const country = ALL_COUNTRIES.find((c) => c.code === code)!;
  const api = countryApi(country);
  const opts = (type: string) => ({ country: code as never, type: type as never });

  describe(`${code} (${country.name.en})`, () => {
    it.each(spec.valid)("%s %s is valid", (type, input, normalized, formatted) => {
      const r = latam.validate(input, opts(type));
      expect(r.errors).toEqual([]);
      expect(r).toMatchObject({ valid: true, country: code, type, normalized, formatted });
      expect(latam.isValid(input, opts(type))).toBe(true);
      expect(latam.normalize(input, opts(type))).toBe(normalized);
      expect(latam.format(input, opts(type))).toBe(formatted);
      expect(latam.format(normalized, opts(type))).toBe(formatted);
    });

    it.each(spec.invalid)("%s %s → %s", (type, input, code) => {
      const r = latam.validate(input, opts(type));
      expect(r.valid).toBe(false);
      expect(r.formatted).toBeNull();
      expect(r.errors.map((e) => e.code)).toEqual([code]);
      expect(r.errors[0]!.message.length).toBeGreaterThan(10);
      expect(latam.isValid(input, opts(type))).toBe(false);
    });

    it.each(spec.detect)("detects %s as %s", (input, type, valid) => {
      const found = latam.detect(input, { country: code as never });
      expect(found[0]).toMatchObject({ country: code, type, valid });
      // validate() without a type picks the same one.
      expect(latam.validate(input, { country: code as never })).toMatchObject({ type, valid });
    });

    it.each(spec.mask)("masks %s %s (visible %s)", (type, input, visible, expected) => {
      expect(latam.mask(input, { ...opts(type), visible })).toBe(expected);
    });

    for (const doc of country.documents) {
      describe(doc.type, () => {
        const samples = synthetic(code, doc.type, 150, code.charCodeAt(0) * 100 + doc.type.length);

        it("its example and synthetic numbers are valid", () => {
          expect(latam.isValid(doc.example, opts(doc.type))).toBe(true);
          expect(latam.format(doc.example, opts(doc.type))).toBe(doc.example);
          for (const s of samples) expect(latam.validate(s, opts(doc.type)).errors).toEqual([]);
        });

        it("format(normalize(x)) equals format(x)", () => {
          for (const s of [...samples, doc.example, ` ${doc.example.toLowerCase()} `]) {
            const n = latam.normalize(s, opts(doc.type));
            expect(latam.format(n, opts(doc.type))).toBe(latam.format(s, opts(doc.type)));
          }
        });

        it("rejects empty values and foreign characters", () => {
          expect(latam.validate("  ", opts(doc.type)).errors[0]!.code).toBe("empty");
          expect(latam.validate("12@34", opts(doc.type)).errors[0]!.code).toBe("invalid_chars");
        });

        it("never reveals more than half of a number when masking", () => {
          for (const s of samples.slice(0, 20)) {
            const masked = latam.mask(s, { ...opts(doc.type), visible: 99 });
            const total = masked.replace(/[^0-9A-ZÑ&*]/gi, "").length;
            const shown = masked.replace(/[^0-9A-ZÑ&]/gi, "").length;
            expect(shown).toBeLessThanOrEqual(Math.floor(total / 2));
          }
        });

        const at = spec.checkIndex?.[doc.type];
        if (doc.checksum && at !== -1) {
          it("a different check character makes it invalid", () => {
            for (const s of samples) {
              const n = latam.normalize(s, opts(doc.type));
              const i = at ?? n.length - 1;
              for (const c of "0123456789K") {
                if (c === n[i]) continue;
                expect(latam.isValid(n.slice(0, i) + c + n.slice(i + 1), opts(doc.type))).toBe(
                  false,
                );
              }
            }
          });
        }

        it("works the same through the country sub-path API", () => {
          const s = samples[0]!;
          expect(api.validate(s, { type: doc.type })).toEqual(latam.validate(s, opts(doc.type)));
          expect(api.isValid(s, { type: doc.type })).toBe(true);
          expect(api.normalize(s, { type: doc.type })).toBe(latam.normalize(s, opts(doc.type)));
          expect(api.format(s, { type: doc.type })).toBe(latam.format(s, opts(doc.type)));
          expect(api.mask(s, { type: doc.type })).toBe(latam.mask(s, opts(doc.type)));
          expect(api.detect(s)).toEqual(latam.detect(s, { country: code as never }));
          expect(api.validate(s)).toEqual(latam.validate(s, { country: code as never }));
          expect(api.isValid(api.generate({ type: doc.type }), { type: doc.type })).toBe(true);
        });
      });
    }

    it("reports unknown_type for values that fit no type", () => {
      const r = latam.validate("1", { country: code as never });
      expect(r).toMatchObject({ valid: false, type: null, country: code, formatted: null });
      expect(r.errors[0]!.code).toBe("unknown_type");
      expect(api.list().every((d) => d.country === code)).toBe(true);
      expect(api.code).toBe(code);
    });
  });
}
