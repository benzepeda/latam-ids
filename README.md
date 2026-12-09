# latam-ids

**Validate, format and detect ID and tax numbers from Latin America, the US, Canada, Spain and Portugal.** It also normalizes and masks them. DUI, NIT, CUI, CURP, RFC, RUT, CPF, CNPJ (including the new alphanumeric one), CUIT, RUC, cédulas, SSN, ITIN, EIN, SIN, BN, DNI, NIE, NIF and more: 22 countries and 47 document types, in one small, dependency-free TypeScript library.

[![CI](https://github.com/benzepeda/latam-ids/actions/workflows/ci.yml/badge.svg)](https://github.com/benzepeda/latam-ids/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![Dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen.svg)
![Node 18+ · Deno · Bun · browsers](https://img.shields.io/badge/runs%20on-Node%2018%2B%20%C2%B7%20Deno%20%C2%B7%20Bun%20%C2%B7%20browsers-informational.svg)

**[Try it live](https://benzepeda.github.io/latam-ids/)** · [Leer en español](README.es.md)

## Why

Every sign-up, invoice or KYC form in Latin America (and in the US, Canada, Spain and Portugal) asks for a national ID or tax number, and each country writes, separates and checks them differently. latam-ids gives you one API for all of them, with the check-digit rules taken from official or widely documented sources, and honest about the ones that have no public check digit.

## Install

```sh
npm install github:benzepeda/latam-ids
```

It is installed straight from GitHub (it is not published on npm); the package builds itself on install. ESM, CommonJS and TypeScript types are included. **Zero runtime dependencies.** No Node-only APIs in the library, so it also runs in browsers, Deno, Bun and edge runtimes.

## Usage

```ts
import { validate, isValid, format, normalize, mask, detect } from "latam-ids";

validate("01234567-8", { country: "SV", type: "dui" });
validate("12.345.678-4", { country: "CL", type: "rut" });
isValid("MAPR850315HDFRRN05", { country: "MX", type: "curp" });
format("12345678909", { country: "BR", type: "cpf" });
normalize(" 20-12345678-6 ", { country: "AR", type: "cuit" });
mask("01234567-8", { country: "SV", type: "dui" });
detect("06140101901015", { country: "SV" });
```

Real output, line by line:

```js
{ country: "SV", type: "dui", valid: true, normalized: "012345678", formatted: "01234567-8", errors: [] }
{ country: "CL", type: "rut", valid: false, normalized: "123456784", formatted: null,
  errors: [{ code: "invalid_checksum", message: "The check digit of the RUT does not match." }] }
true
"123.456.789-09"
"20123456786"
"*****567-8"
[{ country: "SV", type: "nit", valid: true, formatted: "0614-010190-101-5", errors: [] }]
```

Import only one country to keep your bundle small (every sub-path is self-contained, about 10 KB):

```ts
import { isValid, format } from "latam-ids/sv";

isValid("01234567-8"); // true: the type is detected (DUI)
format("06140101901015", { type: "nit" }); // "0614-010190-101-5"
```

Sub-paths: `latam-ids/ar`, `bo`, `br`, `cl`, `co`, `cr`, `do`, `ec`, `gt`, `hn`, `mx`, `ni`, `pa`, `pe`, `py`, `sv`, `uy`, `ve`, and `latam-ids/us`, `ca`, `es`, `pt`.

## Countries and documents

All examples are synthetic: they were built with each document's own rules from invented numbers, and are not anyone's real document.

| Country                 | Document                                         | Type id           | Example (synthetic)      | Check digit |
| ----------------------- | ------------------------------------------------ | ----------------- | ------------------------ | :---------: |
| El Salvador (SV)        | Unique Identity Document (DUI)                   | `dui`             | `01234567-8`             |     yes     |
| El Salvador (SV)        | Tax Identification Number (NIT)                  | `nit`             | `0614-010190-101-5`      |     yes     |
| El Salvador (SV)        | Taxpayer Registration Number (NRC)               | `nrc`             | `123456-7`               |     no      |
| Guatemala (GT)          | Personal Identification Code (CUI / DPI)         | `cui`             | `1234 56789 0101`        |     yes     |
| Guatemala (GT)          | Tax Identification Number (NIT)                  | `nit`             | `1234567-9`              |     yes     |
| Honduras (HN)           | National Identification Document (DNI)           | `dni`             | `0801-1990-12345`        |     no      |
| Honduras (HN)           | National Tax Registry (RTN)                      | `rtn`             | `0801-1990-123456`       |     no      |
| Nicaragua (NI)          | Identity card (cédula)                           | `cedula`          | `001-010190-0001N`       |     yes     |
| Costa Rica (CR)         | Identity card (cédula física)                    | `cedula`          | `1-0234-0567`            |     no      |
| Costa Rica (CR)         | Legal entity ID (cédula jurídica)                | `cedula_juridica` | `3-101-123456`           |     no      |
| Costa Rica (CR)         | Foreign resident ID (DIMEX)                      | `dimex`           | `155812345678`           |     no      |
| Costa Rica (CR)         | Special Tax Identification Number (NITE)         | `nite`            | `4000123456`             |     no      |
| Panama (PA)             | Identity card (cédula)                           | `cedula`          | `8-123-456`              |     no      |
| Panama (PA)             | Taxpayer Registry (RUC)                          | `ruc`             | `1234567-1-123456 DV 12` |     no      |
| Mexico (MX)             | Federal Taxpayer Registry (RFC)                  | `rfc`             | `MAPR850315H50`          |     yes     |
| Mexico (MX)             | Unique Population Registry Code (CURP)           | `curp`            | `MAPR850315HDFRRN05`     |     yes     |
| Dominican Republic (DO) | Identity and electoral card (cédula)             | `cedula`          | `001-1234567-3`          |     yes     |
| Dominican Republic (DO) | National Taxpayer Registry (RNC)                 | `rnc`             | `1-01-23456-3`           |     yes     |
| Colombia (CO)           | Citizenship card (cédula de ciudadanía)          | `cc`              | `1.023.456.789`          |     no      |
| Colombia (CO)           | Tax Identification Number (NIT)                  | `nit`             | `900.123.456-8`          |     yes     |
| Venezuela (VE)          | Identity card (cédula)                           | `cedula`          | `V-12.345.678`           |     no      |
| Venezuela (VE)          | Tax Information Registry (RIF)                   | `rif`             | `J-12345678-4`           |     yes     |
| Ecuador (EC)            | Identity card (cédula)                           | `cedula`          | `171234567-5`            |     yes     |
| Ecuador (EC)            | Taxpayer Registry (RUC)                          | `ruc`             | `1791234561001`          |     yes     |
| Peru (PE)               | National Identity Document (DNI)                 | `dni`             | `12345678`               |     no      |
| Peru (PE)               | Taxpayer Registry (RUC)                          | `ruc`             | `20123456786`            |     yes     |
| Bolivia (BO)            | Identity card (CI)                               | `ci`              | `1234567`                |     no      |
| Bolivia (BO)            | Tax Identification Number (NIT)                  | `nit`             | `1023456789`             |     no      |
| Chile (CL)              | Tax / national ID (RUT / RUN)                    | `rut`             | `12.345.678-5`           |     yes     |
| Argentina (AR)          | National Identity Document (DNI)                 | `dni`             | `12.345.678`             |     no      |
| Argentina (AR)          | Tax / labour ID (CUIT / CUIL)                    | `cuit`            | `20-12345678-6`          |     yes     |
| Uruguay (UY)            | Identity card (CI)                               | `ci`              | `1.234.567-2`            |     yes     |
| Uruguay (UY)            | Tax Registry (RUT)                               | `rut`             | `211234560019`           |     yes     |
| Paraguay (PY)           | Identity card (CI)                               | `ci`              | `1.234.567`              |     no      |
| Paraguay (PY)           | Taxpayer Registry (RUC)                          | `ruc`             | `80012345-0`             |     yes     |
| Brazil (BR)             | Individual Taxpayer Registry (CPF)               | `cpf`             | `123.456.789-09`         |     yes     |
| Brazil (BR)             | Company Taxpayer Registry (CNPJ)                 | `cnpj`            | `12.ABC.345/01DE-35`     |     yes     |
| United States (US)      | Social Security Number (SSN)                     | `ssn`             | `123-45-6789`            |     no      |
| United States (US)      | Individual Taxpayer Identification Number (ITIN) | `itin`            | `912-70-1234`            |     no      |
| United States (US)      | Employer Identification Number (EIN)             | `ein`             | `12-3456789`             |     no      |
| Canada (CA)             | Social Insurance Number (SIN)                    | `sin`             | `123 456 782`            |     yes     |
| Canada (CA)             | Business Number (BN)                             | `bn`              | `123456782 RT 0001`      |     yes     |
| Spain (ES)              | National Identity Document (DNI)                 | `dni`             | `12345678Z`              |     yes     |
| Spain (ES)              | Foreigner Identity Number (NIE)                  | `nie`             | `X1234567L`              |     yes     |
| Spain (ES)              | Tax ID of legal entities (NIF, formerly CIF)     | `cif`             | `B12345674`              |     yes     |
| Portugal (PT)           | Tax Identification Number of a person (NIF)      | `nif`             | `123 456 789`            |     yes     |
| Portugal (PT)           | Legal entity Identification Number (NIPC)        | `nipc`            | `501 234 560`            |     yes     |

**Why some have no check digit.** The library only checks a check digit when the algorithm is published by the issuing agency or is widely documented and used (for example by [python-stdnum](https://github.com/arthurdejong/python-stdnum)). The documents marked "no" fall into two groups:

- **No check digit exists:** Costa Rica's cédula física, cédula jurídica, DIMEX and NITE; Argentina's DNI; Colombia's cédula de ciudadanía; Venezuela's cédula; the US SSN, ITIN and EIN. For the US numbers the SSA and IRS rules are applied: SSN area 000, 666 and 900-999, group 00 and serial 0000 are never issued; an ITIN starts with 9 and its 4th-5th digits are 50-65, 70-88, 90-92 or 94-99 (IRS Publication 4757); an EIN prefix must be one in the IRS list. For these, the length, the allowed characters and the structure (province, class, prefix…) are checked.
- **No public algorithm we could confirm:** Honduras's DNI and RTN, Bolivia's CI and NIT, Paraguay's CI, Peru's DNI (the extra character printed on the card is not part of the number), El Salvador's NRC and the DV of Panama's RUC. The DGI computes Panama's DV with an algorithm that is not published in a form we could check against an official source, so the DV is accepted and kept but not verified. Nothing is guessed.

**Spain and Portugal.** The control character of a Spanish entity NIF (formerly CIF) may be a digit or its letter: Orden EHA/451/2008 does not say which form each entity type uses and published sources conflict, so both are accepted. Portugal's NIF (people: 1, 2, 3, 45) and NIPC (entities: 5, 6, 70-72, 74-75, 77-79, 90, 91, 98, 99) are told apart by their prefix; that prefix list comes from a secondary source citing the tax authority, and prefix 8 (obsolete sole traders) is not accepted.

**Brazil's alphanumeric CNPJ.** Under Instrução Normativa RFB nº 2.229 (15 October 2024), new CNPJs are assigned with letters from **July 2026**. The first 12 positions may be `0-9` or `A-Z`, and the 2 check digits are still digits. Each character counts as its ASCII code minus 48 (`A` = 17 … `Z` = 42), with the usual module 11 weights. Existing numeric CNPJs stay valid and the mask does not change. The official example `12.ABC.345/01DE-35` is part of the test suite.

Three check-digit formulas are used by every public validator but are **not published by the agency itself**: El Salvador's DUI (RNPN), Guatemala's CUI (RENAP) and Nicaragua's cédula (CSE). They are implemented, and `list()` marks them with a note.

## API

All functions take the country as an ISO 3166-1 alpha-2 code (`"SV"` or `"sv"`) and the type as its id from the table (`"dui"` or `"DUI"`). TypeScript autocompletes both, and rejects a type that does not belong to the country. **Invalid input never throws**: you always get a result with `errors`. The functions throw only for a country or type that does not exist (a programming error).

### `validate(value, { country, type? })`

Returns `{ valid, country, type, normalized, formatted, errors }`.

- `normalized`: only the characters that matter: no dots, hyphens, slashes or spaces, uppercase.
- `formatted`: the official format with its separators, or `null` when the value is not valid.
- `errors`: `[]` when valid, otherwise one `{ code, message }`. `message` is English text for humans; use `code` in your logic.
- Without `type`, the most likely type in that country is detected. If nothing fits, `type` is `null` and the error is `unknown_type`.

Error codes (stable):

| Code               | Meaning                                                                                          |
| ------------------ | ------------------------------------------------------------------------------------------------ |
| `empty`            | Nothing was given.                                                                               |
| `invalid_chars`    | Characters that this document can never contain.                                                 |
| `invalid_length`   | Too short or too long.                                                                           |
| `invalid_format`   | Right length but wrong structure (prefix, province, class, letter where a digit goes…).          |
| `invalid_checksum` | The check digit does not match.                                                                  |
| `invalid_date`     | The date inside the number is not a real date (CURP, RFC, Nicaraguan cédula, Honduran DNI year). |
| `unknown_type`     | No `type` was given and the value does not look like any document of the country.                |

### `isValid(value, { country, type? })`

`true` or `false`.

### `normalize(value, { country, type? })`

Only the meaningful characters, uppercase: `"01234567-8"` → `"012345678"`. Leading zeros that are not significant are dropped (Guatemalan NIT, Chilean RUT). Costa Rican cédulas written as `1-234-567` are padded to `102340567`.

Panama is the one exception: its cédulas and RUCs have parts of variable length (`8-123-456`, `PE-1-234`), so the hyphens are part of the number and are kept (`08-0123-000456` → `8-123-456`).

### `format(value, { country, type? })`

The official format: DUI `01234567-8`, RUT `12.345.678-5`, CPF `123.456.789-09`, CNPJ `12.ABC.345/01DE-35`, CUI `1234 56789 0101`. If the value is not valid it returns the normalized value. `format(normalize(x))` is always equal to `format(x)`.

### `detect(value, { country? })`

A list of `{ country, type, valid, formatted, errors }` for every type whose shape fits the value, most likely first: valid ones first, then those with a verified check digit, then declaration order. With `country` it only looks inside that country. `"01234567-8"` in SV gives DUI and then NIT (a person's NIT is their DUI); 14 digits in SV gives NIT.

### `mask(value, { country, type?, visible = 4 })`

A version to show or log: all but the last `visible` letters and digits become `*`, separators stay: `*****567-8`. It never reveals more than half of the characters, whatever `visible` says.

### `list()`

Every supported document: `{ country, countryName: { en, es }, type, name: { en, es }, example, checksum, sources, note? }`.

### `generate({ country, type }, random?)`

A synthetic valid number in its official format, built from random digits with the document's own rules. Handy for tests, fixtures and demos. Pass your own `random` (a function returning numbers in [0, 1)) to make it reproducible. The number is valid by the rules but nobody's real document, and it is not checked against any registry.

### Types

`Country`, `DocumentType<"MX">` (`"rfc" | "curp"`), `DocumentTypes`, `ValidationResult`, `ValidationError`, `ErrorCode`, `DetectionCandidate`, `DocumentInfo` and the option types are exported.

## CLI

```sh
npx latam-ids <value> [--country sv] [--type dui] [--json]
```

Without `--type` the type is detected. Exit codes: `0` valid, `1` invalid, `2` wrong usage. `--list` prints every supported type.

```text
$ latam-ids 01234567-8 --country sv --type dui
✔ valid  SV · Unique Identity Document (DUI)
  normalized  012345678
  formatted   01234567-8
  masked      *****567-8

$ latam-ids 01234567-9 --country sv --type dui
✖ invalid  SV · Unique Identity Document (DUI)
  invalid_checksum  The check digit of the DUI does not match.
  normalized  012345679

$ latam-ids 12.345.678-5
✔ valid  CL · Tax / national ID (RUT / RUN)
  normalized  123456785
  formatted   12.345.678-5
  masked      **.***.678-5
  also possible: CR cedula, CO cc, BO ci, BO nit, US ssn, …

$ latam-ids 12.345.678-5 --country cl --json
{
  "country": "CL",
  "type": "rut",
  "valid": true,
  "normalized": "123456785",
  "formatted": "12.345.678-5",
  "errors": [],
  "masked": "**.***.678-5",
  "candidates": []
}
```

## Privacy

latam-ids does not store, log or send anything. It makes no network requests (the library has no I/O at all), and the [demo](https://benzepeda.github.io/latam-ids/) runs entirely in your browser with a Content-Security-Policy that blocks every connection. Use `mask()` before writing document numbers to logs.

## Limitations

- **Valid means possible, not real.** A valid result says the number is well formed and its check digit matches. It does not say the number was ever issued, that it is active, or who it belongs to. Only the issuing agency can tell you that.
- **Check digits catch typos, not all of them.** Luhn (DO cédula, Canada's SIN and BN, Spain's entity NIF), module 23 (Nicaragua, Spain's DNI and NIE) and the module 11 variants with `K` (or where 10 is never issued) catch every single-digit mistake. The module 10 schemes with even weights (DUI, CUI, CURP, Uruguayan CI) and the module 11 schemes folded into one digit (SV NIT, RNC, CO NIT, RIF, PE RUC, PY RUC, CPF, CNPJ, Portugal's NIF and NIPC) let a small share of single-digit changes through; the test suite measures it. Digits outside the check (Guatemala's department and municipality, Ecuador's establishment number, the program account of a Canadian BN) are only checked for range.
- **Old exceptions.** A few RFCs (Mexico) and Dominican cédulas and RNCs were issued long ago with a wrong check digit. Other libraries accept them through lists of real numbers. latam-ids ships no lists of real people's or companies' numbers, so those are reported as `invalid_checksum`.
- **Format-only documents** (see the table) accept any number of the right shape.
- **Panama's RUC DV** is accepted but not verified (see above).
- CURP sex is checked as `H` or `M`, the values in the published specification.

## Sources

Every country file in [`src/countries`](src/countries) explains its rules in a comment with these links.

| Country | Document        | Sources                                                                                                                                                                                                                         |
| ------- | --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SV      | dui             | <https://www.rnpn.gob.sv/><br><https://www.svcommunity.org/forum/programacioacuten/como-calcular-digito-verificador-del-dui-y-nit/msg951882/#msg951882>                                                                         |
| SV      | nit             | <https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/sv/nit.py><br><https://www.mh.gob.sv/>                                                                                                                        |
| SV      | nrc             | <https://www.mh.gob.sv/>                                                                                                                                                                                                        |
| GT      | cui             | <https://www.renap.gob.gt/sites/default/files/boletines-publicaciones/inforenap_163_-_08042021_-_que_es_el_cui.pdf><br><https://lu1tr0n.github.io/nationid/documents/gt.html>                                                   |
| GT      | nit             | <https://portal.sat.gob.gt/portal/descarga/6524/factura-electronica-fel/25542/fel-reglas-y-validaciones.pdf><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/gt/nit.py>                                    |
| HN      | dni             | <https://www.rnp.hn/>                                                                                                                                                                                                           |
| HN      | rtn             | <https://www.sar.gob.hn/>                                                                                                                                                                                                       |
| NI      | cedula          | <https://www.cse.gob.ni/><br><https://gist.github.com/buster95/468e8053d8dc02e98d726a01cc47f061>                                                                                                                                |
| CR      | cedula          | <https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm><br><https://www.tse.go.cr/>                                                                                                                                        |
| CR      | cedula_juridica | <https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm><br><https://rnpdigital.com/personas_juridicas/documentos/Consultas/Listado%20de%20Clases%20y%20Tipos%20Cedulas%20Juridicas.pdf>                                    |
| CR      | dimex           | <https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cr/cr.py>                                                                                     |
| CR      | nite            | <https://www.hacienda.go.cr/consultapagos/ayuda_cedulas.htm>                                                                                                                                                                    |
| PA      | cedula          | <https://www.tribunal-electoral.gob.pa/>                                                                                                                                                                                        |
| PA      | ruc             | <https://dgi.mef.gob.pa/Preguntas/ruc.php><br><https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Panama-TIN.pdf>                                                         |
| MX      | rfc             | <https://www.infomex.org.mx/jspsi/documentos/2005/seguimiento/06101/0610100162005_065.doc><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mx/rfc.py>                                                      |
| MX      | curp            | <https://www.gob.mx/curp/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/mx/curp.py>                                                                                                                     |
| DO      | cedula          | <https://jce.gob.do/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/cedula.py>                                                                                                                        |
| DO      | rnc             | <https://dgii.gov.do/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/do/rnc.py>                                                                                                                          |
| CO      | cc              | <https://www.registraduria.gov.co/>                                                                                                                                                                                             |
| CO      | nit             | <https://www.dian.gov.co/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/co/nit.py>                                                                                                                      |
| VE      | cedula          | <https://www.saime.gob.ve/>                                                                                                                                                                                                     |
| VE      | rif             | <https://www.seniat.gob.ve/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ve/rif.py>                                                                                                                    |
| EC      | cedula          | <https://www.registrocivil.gob.ec/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ec/ci.py>                                                                                                              |
| EC      | ruc             | <https://www.sri.gob.ec/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ec/ruc.py>                                                                                                                       |
| PE      | dni             | <https://www.gob.pe/235-documento-nacional-de-identidad-dni>                                                                                                                                                                    |
| PE      | ruc             | <https://www.sunat.gob.pe/legislacion/ruc/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pe/ruc.py>                                                                                                     |
| BO      | ci              | <https://www.segip.gob.bo/>                                                                                                                                                                                                     |
| BO      | nit             | <https://www.impuestos.gob.bo/>                                                                                                                                                                                                 |
| CL      | rut             | <https://www.sii.cl/><br><https://es.wikipedia.org/wiki/Rol_%C3%9Anico_Tributario><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/cl/rut.py>                                                              |
| AR      | dni             | <https://www.argentina.gob.ar/interior/renaper><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ar/dni.py>                                                                                                 |
| AR      | cuit            | <https://www.afip.gob.ar/><br><https://es.wikipedia.org/wiki/Clave_%C3%9Anica_de_Identificaci%C3%B3n_Tributaria><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ar/cuit.py>                               |
| UY      | ci              | <https://www.gub.uy/ministerio-interior/direccion-nacional-identificacion-civil><br><https://ciuy.readthedocs.io/en/stable/about.html>                                                                                          |
| UY      | rut             | <https://www.agesic.gub.uy/innovaportal/file/1634/1/modelo_de_datos.pdf><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/uy/rut.py>                                                                        |
| PY      | ci              | <https://www.identificaciones.gov.py/>                                                                                                                                                                                          |
| PY      | ruc             | <https://www.dnit.gov.py/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/py/ruc.py>                                                                                                                      |
| BR      | cpf             | <https://www.gov.br/receitafederal/pt-br/assuntos/orientacao-tributaria/cadastros/cpf>                                                                                                                                          |
| BR      | cnpj            | <https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/programas-e-atividades/cnpj-alfanumerico><br><https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/documentos-tecnicos/cnpj> |
| US      | ssn             | <https://www.ssa.gov/employer/randomization.html><br><https://www.ssa.gov/employer/verifySSN.htm>                                                                                                                               |
| US      | itin            | <https://www.irs.gov/pub/irs-pdf/p4757.pdf><br><https://www.irs.gov/tin/itin/individual-taxpayer-identification-number-itin>                                                                                                    |
| US      | ein             | <https://www.irs.gov/businesses/small-businesses-self-employed/how-eins-are-assigned-and-valid-ein-prefixes>                                                                                                                    |
| CA      | sin             | <https://www.canada.ca/en/employment-social-development/services/sin.html><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ca/sin.py>                                                                      |
| CA      | bn              | <https://www.canada.ca/en/services/taxes/business-number.html><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/ca/bn.py>                                                                                   |
| ES      | dni             | <https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/dni.py>             |
| ES      | nie             | <https://www.interior.gob.es/opencms/es/servicios-al-ciudadano/tramites-y-gestiones/dni/calculo-del-digito-de-control-del-nif-nie/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/nie.py>             |
| ES      | cif             | <https://www.boe.es/buscar/act.php?id=BOE-A-2008-3580><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/es/cif.py>                                                                                          |
| PT      | nif             | <https://www.portaldasfinancas.gov.pt/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pt/nif.py><br><https://pt.wikipedia.org/wiki/N%C3%BAmero_de_identifica%C3%A7%C3%A3o_fiscal>                        |
| PT      | nipc            | <https://www.portaldasfinancas.gov.pt/><br><https://github.com/arthurdejong/python-stdnum/blob/master/stdnum/pt/nif.py><br><https://pt.wikipedia.org/wiki/N%C3%BAmero_de_identifica%C3%A7%C3%A3o_fiscal>                        |

## Contributing

Corrections with a source and new countries are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). In short, to add a country:

1. Create `src/countries/{cc}.ts` with one `DocumentDefinition` per document (rules, format, a synthetic generator and sources in a header comment). Implement a check digit only with an official or widely documented source.
2. Register it in `src/countries/index.ts`, add its types to `DocumentTypes` in `src/types.ts`, add `src/entries/{cc}.ts`, the sub-path in `package.json` and the entry in `tsup.config.ts`.
3. Add `test/countries/{cc}.test.ts` using `describeCountry` (valid cases, one invalid case per error code, detection and masking). Use synthetic numbers or official examples only, never a real person's or company's number.
4. `npm run lint && npm test && npm run build`.

## License

[MIT](LICENSE) © Ben Zepeda
