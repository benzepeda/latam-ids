# Changelog

All notable changes to this project are documented here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses
[Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.1.0] - 2026-12-09

### Added

- `validate()`, `isValid()`, `normalize()`, `format()`, `detect()`, `mask()`, `list()` and `generate()` with stable error codes; invalid input never throws.
- 22 countries and 47 document types: SV (DUI, NIT, NRC), GT (CUI, NIT), HN (DNI, RTN), NI (cédula), CR (cédula física, jurídica, DIMEX, NITE), PA (cédula, RUC), MX (RFC, CURP), DO (cédula, RNC), CO (cédula, NIT), VE (cédula, RIF), EC (cédula, RUC), PE (DNI, RUC), BO (CI, NIT), CL (RUT), AR (DNI, CUIT/CUIL), UY (CI, RUT), PY (CI, RUC), BR (CPF, CNPJ including the alphanumeric CNPJ assigned from July 2026), US (SSN, ITIN, EIN), CA (SIN, BN), ES (DNI, NIE, NIF) and PT (NIF, NIPC).
- United States: SSN, ITIN and EIN (SSA and IRS rules; no check digit exists).
- Canada: SIN and Business Number (Luhn check digit, RT/RP/RC/RM program accounts).
- Spain: DNI, NIE and entity NIF (formerly CIF) with control letter or digit.
- Portugal: NIF (people) and NIPC (entities) with module 11 check digit.
- Sub-path imports per country (`latam-ids/sv`, `latam-ids/us`, `latam-ids/es`, …) and TypeScript types that autocomplete country and document type.
- `latam-ids` CLI with text or JSON output and exit codes 0 / 1 / 2.
- Browser demo for GitHub Pages, bilingual (English / Spanish).
