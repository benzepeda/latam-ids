import { defineConfig } from "tsup";

const countries = [
  "ar",
  "bo",
  "br",
  "cl",
  "co",
  "cr",
  "do",
  "ec",
  "gt",
  "hn",
  "mx",
  "ni",
  "pa",
  "pe",
  "py",
  "sv",
  "uy",
  "ve",
  "us",
  "ca",
  "es",
  "pt",
];

const entry: Record<string, string> = { index: "src/index.ts" };
for (const cc of countries) entry[cc] = `src/entries/${cc}.ts`;

export default defineConfig([
  {
    // The library: "latam-ids" plus one sub-path per country, ESM + CommonJS + types.
    // No code splitting, so every entry file is self-contained.
    entry,
    format: ["esm", "cjs"],
    dts: true,
    platform: "neutral",
    target: "es2020",
    sourcemap: true,
    clean: false,
    splitting: false,
  },
  {
    // Browser global (window.LatamIds) used by the GitHub Pages demo.
    entry: { "latam-ids": "src/index.ts" },
    format: ["iife"],
    globalName: "LatamIds",
    platform: "browser",
    target: "es2020",
    minify: true,
    sourcemap: false,
    clean: false,
  },
  {
    // The command line tool (ESM only, Node).
    entry: { cli: "src/cli.ts" },
    format: ["esm"],
    platform: "node",
    target: "node18",
    banner: { js: "#!/usr/bin/env node" },
    sourcemap: false,
    clean: false,
    splitting: false,
  },
]);
