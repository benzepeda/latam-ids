# Contributing

Thanks for helping! Corrections with a source and new countries or documents are the most useful contributions.

## Ground rules

- **A source for every rule.** Link the issuing agency's page or regulation, or a widely used reference implementation, in the country file's header comment and in `sources`. Implement a check digit only when the algorithm is official or widely documented; otherwise validate format and length, set `checksum: false` and explain why in `note`.
- **No real documents.** Never put a real person's or company's number in code, tests, issues or pull requests (not even a famous company's). Use synthetic numbers from `generate()` or the examples the agency publishes.
- **Zero runtime dependencies** and no Node-only APIs in `src/` (except `src/cli.ts`).
- Invalid input must never throw; only unknown countries or types do.

## Setup

```sh
npm install
npm run lint     # tsc + eslint + prettier
npm test         # vitest with coverage (CI fails below 95 %)
npm run build    # tsup: ESM + CommonJS + types + browser build
npm run smoke    # imports the build with import and require
```

## Adding a country or document

1. Create `src/countries/{cc}.ts` (ISO 3166-1 alpha-2, lowercase) exporting a `CountryDefinition`. Each `DocumentDefinition` has its `type` id, names in English and Spanish, a synthetic `example` in official format, `checksum`, `sources`, the allowed `chars`, the `shape` used by `detect()`, `check()`, `format()` and `generate()`. Reuse `src/core` helpers (module 10/11, Luhn, dates).
2. Register the country in `src/countries/index.ts`, its types in `DocumentTypes` (`src/types.ts`), add `src/entries/{cc}.ts`, the `./{cc}` sub-path in `package.json` `exports` and the entry in `tsup.config.ts`.
3. Add `test/countries/{cc}.test.ts` with `describeCountry`: valid cases (normalized and formatted), at least one invalid case per error code that applies, detection and masking. The shared checks (generated numbers, `format(normalize(x))`, check-digit changes, sub-path API) run automatically.
4. Update the README tables (country table and sources) and `CHANGELOG.md`.

## Commits

Small commits with a prefix: `feat:`, `fix:`, `test:`, `docs:`, `chore:`, `ci:`.
