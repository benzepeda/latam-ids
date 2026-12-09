import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["test/**/*.test.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**/*.ts"],
      // Thin wrappers: src/cli.ts only wires process.argv/stdout into src/cli-run.ts,
      // and src/entries/*.ts only re-export a country (both are exercised by the smoke tests).
      exclude: ["src/cli.ts", "src/entries/**"],
      reporter: ["text", "lcov"],
      thresholds: {
        lines: 95,
        branches: 95,
        functions: 95,
        statements: 95,
      },
    },
  },
});
