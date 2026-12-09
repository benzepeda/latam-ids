// Imports the built library in any runtime (Node, Deno, Bun) and checks the basics.
import { VERSION, detect, format, isValid, list, mask, validate } from "../../dist/index.js";
import * as sv from "../../dist/sv.js";
import * as br from "../../dist/br.js";

const fail = (msg) => {
  console.error(`smoke test failed: ${msg}`);
  throw new Error(msg);
};

const dui = validate("01234567-8", { country: "sv", type: "dui" });
if (!dui.valid || dui.formatted !== "01234567-8") fail(`DUI: ${JSON.stringify(dui)}`);
if (isValid("01234567-9", { country: "SV", type: "dui" })) fail("wrong DUI accepted");
if (detect("12.345.678-5")[0]?.type !== "rut") fail("RUT not detected");
if (format("12345678909", { country: "BR", type: "cpf" }) !== "123.456.789-09") fail("CPF format");
if (mask("01234567-8", { country: "SV", type: "dui" }) !== "*****567-8") fail("mask");
if (list().length !== 37) fail("list");
if (!sv.isValid("01234567-8") || sv.COUNTRY !== "SV") fail("latam-ids/sv");
if (!br.isValid("12.ABC.345/01DE-35", { type: "cnpj" })) fail("alphanumeric CNPJ");

console.log(`latam-ids ${VERSION}: ESM smoke test passed`);
