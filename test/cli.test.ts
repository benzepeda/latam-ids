import { describe, expect, it } from "vitest";
import { USAGE, run } from "../src/cli-run";

function cli(args: string[], color = false) {
  const out: string[] = [];
  const err: string[] = [];
  const code = run(args, { out: (t) => out.push(t), err: (t) => err.push(t), color });
  return { code, out: out.join("\n"), err: err.join("\n") };
}

describe("cli", () => {
  it("valid DUI → exit 0 with normalized, formatted and masked", () => {
    const r = cli(["01234567-8", "--country", "sv", "--type", "dui"]);
    expect(r.code).toBe(0);
    expect(r.out).toContain("✔ valid  SV · Unique Identity Document (DUI)");
    expect(r.out).toContain("formatted   01234567-8");
    expect(r.out).toContain("masked      *****567-8");
    expect(r.out).not.toContain("also possible");
  });

  it("invalid DUI → exit 1 with the error code", () => {
    const r = cli(["01234567-9", "-c", "sv", "-t", "dui"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("✖ invalid");
    expect(r.out).toContain("invalid_checksum");
  });

  it("detects a Chilean RUT without --country", () => {
    const r = cli(["12.345.678-5"]);
    expect(r.code).toBe(0);
    expect(r.out).toContain("CL · Tax / national ID (RUT / RUN)");
    expect(r.out).toContain("also possible:");
    expect(r.out).toContain("…");
  });

  it("detects inside a country and lists the alternatives", () => {
    const r = cli(["--country=sv", "01234567-8"]);
    expect(r.code).toBe(0);
    expect(r.out).toContain("also possible: SV nit");
  });

  it("prints JSON", () => {
    const r = cli(["12.345.678-5", "--country", "cl", "--json"]);
    const json = JSON.parse(r.out);
    expect(json).toMatchObject({ valid: true, country: "CL", type: "rut", masked: "**.***.678-5" });
    expect(json.candidates).toEqual([]);
    const typed = JSON.parse(cli(["12.345.678-5", "-c", "cl", "-t", "rut", "--json"]).out);
    expect(typed.candidates).toBeUndefined();
  });

  it("reports values that look like nothing", () => {
    const r = cli(["hello"]);
    expect(r.code).toBe(1);
    expect(r.out).toContain("unknown_type");
    const json = JSON.parse(cli(["hello", "--json"]).out);
    expect(json).toMatchObject({ valid: false, type: null, masked: null, normalized: "HELLO" });
    expect(cli(["  "]).out).toContain("empty");
    expect(cli(["1", "-c", "sv"]).out).toContain("unknown_type");
  });

  it("colours the output when asked", () => {
    expect(cli(["01234567-8", "-c", "sv"], true).out).toContain("\u001b[32m");
    expect(cli(["01234567-9", "-c", "sv", "-t", "dui"], true).out).toContain("\u001b[31m");
  });

  it("usage errors → exit 2", () => {
    expect(cli([]).code).toBe(2);
    expect(cli(["1", "2"]).code).toBe(2);
    expect(cli(["1", "--nope"]).code).toBe(2);
    expect(cli(["1", "--country"]).code).toBe(2);
    expect(cli(["1", "--type"]).code).toBe(2);
    expect(cli(["1", "--type", "dui"]).err).toContain("--type needs --country");
    expect(cli(["1", "--country", "xx"]).err).toContain('unknown country "xx"');
    expect(cli(["1", "-c", "sv", "-t", "curp"]).code).toBe(2);
  });

  it("help, version and list", () => {
    expect(cli(["--help"])).toMatchObject({ code: 0, out: USAGE });
    expect(cli(["-v"]).out).toMatch(/^\d+\.\d+\.\d+$/);
    const listed = cli(["--list"]);
    expect(listed.code).toBe(0);
    expect(listed.out).toContain("SV  dui");
    expect(listed.out).toContain("format only");
    expect(JSON.parse(cli(["--list", "--json"]).out)).toHaveLength(40);
  });

  it("accepts negative-looking values as values", () => {
    expect(cli(["-1234"]).code).not.toBe(2);
  });
});
