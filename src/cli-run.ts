import { VERSION, detect, list, mask, validate } from "./index";
import type { CountryInput, DetectionCandidate, ValidationResult } from "./index";

export interface CliIO {
  out: (text: string) => void;
  err: (text: string) => void;
  color: boolean;
}

export const USAGE = `Usage: latam-ids <value> [--country <cc>] [--type <type>] [--json]

Validates a Latin American identity or tax document number.
Without --type the type is detected (inside --country, if given).

Options:
  -c, --country <cc>   ISO 3166-1 alpha-2 code: sv, gt, mx, cl, br...
  -t, --type <type>    Document type of that country: dui, nit, curp, rut, cpf...
      --json           Print the result as JSON
      --list           List supported countries and types
  -h, --help           Show this help
  -v, --version        Show the version

Exit codes: 0 valid, 1 invalid, 2 wrong usage.`;

interface Parsed {
  value?: string;
  country?: string;
  type?: string;
  json: boolean;
  help: boolean;
  version: boolean;
  list: boolean;
}

function parse(argv: string[]): Parsed | string {
  const parsed: Parsed = { json: false, help: false, version: false, list: false };
  const values: string[] = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i] as string;
    const [flag, inline] = arg.startsWith("--") ? arg.split(/=(.*)/s, 2) : [arg, undefined];
    const takeValue = (): string | undefined => inline ?? argv[++i];
    switch (flag) {
      case "-c":
      case "--country": {
        const v = takeValue();
        if (!v) return `${flag} needs a value`;
        parsed.country = v;
        break;
      }
      case "-t":
      case "--type": {
        const v = takeValue();
        if (!v) return `${flag} needs a value`;
        parsed.type = v;
        break;
      }
      case "--json":
        parsed.json = true;
        break;
      case "--list":
        parsed.list = true;
        break;
      case "-h":
      case "--help":
        parsed.help = true;
        break;
      case "-v":
      case "--version":
        parsed.version = true;
        break;
      default:
        if (arg.startsWith("-") && arg.length > 1 && !/^-\d/.test(arg))
          return `unknown option ${arg}`;
        values.push(arg);
    }
  }
  if (values.length > 1) return "pass a single value (quote it if it has spaces)";
  parsed.value = values[0];
  return parsed;
}

const paint = (on: boolean, code: number, text: string) =>
  on ? `\u001b[${code}m${text}\u001b[0m` : text;

function describe(result: ValidationResult): string {
  const doc = list().find((d) => d.country === result.country && d.type === result.type);
  return doc ? `${result.country} · ${doc.name.en}` : result.country;
}

function textReport(
  result: ValidationResult,
  masked: string,
  others: DetectionCandidate[],
  color: boolean,
): string {
  const lines: string[] = [];
  if (result.valid) {
    lines.push(`${paint(color, 32, "✔ valid")}  ${describe(result)}`);
    lines.push(`  normalized  ${result.normalized}`);
    lines.push(`  formatted   ${result.formatted}`);
    lines.push(`  masked      ${masked}`);
  } else {
    lines.push(`${paint(color, 31, "✖ invalid")}  ${describe(result)}`);
    for (const e of result.errors) lines.push(`  ${paint(color, 33, e.code)}  ${e.message}`);
    if (result.normalized) lines.push(`  normalized  ${result.normalized}`);
  }
  if (others.length > 0) {
    const shown = others
      .slice(0, 5)
      .map((c) => `${c.country} ${c.type}${c.valid ? "" : " (invalid)"}`)
      .join(", ");
    lines.push(paint(color, 2, `  also possible: ${shown}${others.length > 5 ? ", …" : ""}`));
  }
  return lines.join("\n");
}

/** Runs the CLI and returns the exit code. */
export function run(argv: string[], io: CliIO): number {
  const parsed = parse(argv);
  if (typeof parsed === "string") {
    io.err(`latam-ids: ${parsed}\n\n${USAGE}`);
    return 2;
  }
  if (parsed.help) {
    io.out(USAGE);
    return 0;
  }
  if (parsed.version) {
    io.out(VERSION);
    return 0;
  }
  if (parsed.list) {
    const docs = list();
    if (parsed.json) io.out(JSON.stringify(docs, null, 2));
    else
      for (const d of docs)
        io.out(
          `${d.country}  ${d.type.padEnd(16)} ${d.example.padEnd(24)} ${d.checksum ? "check digit" : "format only"}`,
        );
    return 0;
  }
  if (parsed.value === undefined) {
    io.err(`latam-ids: missing value\n\n${USAGE}`);
    return 2;
  }
  if (parsed.type && !parsed.country) {
    io.err("latam-ids: --type needs --country");
    return 2;
  }

  let result: ValidationResult;
  let others: DetectionCandidate[] = [];
  try {
    if (parsed.country) {
      const options = { country: parsed.country as CountryInput, type: parsed.type as never };
      result = validate(parsed.value, options);
      if (!parsed.type)
        others = detect(parsed.value, { country: parsed.country as CountryInput }).slice(1);
    } else {
      const candidates = detect(parsed.value);
      const best = candidates[0];
      if (!best) {
        result = {
          valid: false,
          country: "",
          type: null,
          normalized:
            parsed.value.trim() === "" ? "" : parsed.value.replace(/[\s.\-/]/g, "").toUpperCase(),
          formatted: null,
          errors: [
            parsed.value.trim() === ""
              ? { code: "empty", message: "The value is empty." }
              : {
                  code: "unknown_type",
                  message: "The value does not look like any supported document.",
                },
          ],
        };
      } else {
        result = validate(parsed.value, {
          country: best.country as CountryInput,
          type: best.type as never,
        });
        others = candidates.slice(1);
      }
    }
  } catch (error) {
    io.err(String((error as Error).message));
    return 2;
  }

  const masked = result.type
    ? mask(parsed.value, { country: result.country as CountryInput, type: result.type as never })
    : "";
  if (parsed.json) {
    io.out(
      JSON.stringify(
        {
          ...result,
          masked: result.type ? masked : null,
          ...(parsed.type ? {} : { candidates: others }),
        },
        null,
        2,
      ),
    );
  } else {
    io.out(textReport(result, masked, others, io.color));
  }
  return result.valid ? 0 : 1;
}
