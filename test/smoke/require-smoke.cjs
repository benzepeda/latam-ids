// Loads the CommonJS build with require() (Node).
const { VERSION, validate } = require("../../dist/index.cjs");
const cl = require("../../dist/cl.cjs");

if (!validate("12.345.678-5", { country: "CL", type: "rut" }).valid) throw new Error("RUT");
if (!cl.isValid("12.345.678-5")) throw new Error("latam-ids/cl");
console.log(`latam-ids ${VERSION}: CommonJS smoke test passed`);
