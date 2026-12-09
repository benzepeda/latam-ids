# latam-ids

[![npm](https://img.shields.io/npm/v/latam-ids.svg)](https://www.npmjs.com/package/latam-ids)

**Valida, formatea y detecta documentos de identidad y fiscales de Latinoamérica, Estados Unidos, Canadá, España y Portugal.** También los normaliza y enmascara. DUI, NIT, CUI, CURP, RFC, RUT, CPF, CNPJ (también el nuevo alfanumérico), CUIT, RUC, cédulas, SSN, ITIN, EIN, SIN, BN, DNI, NIE, NIF y más: 22 países y 47 tipos de documento, en una librería TypeScript pequeña y sin dependencias.

**[Pruébala en vivo](https://benzepeda.github.io/latam-ids/)** · [Read in English](README.md) (documentación completa)

## Instalación

```sh
npm install latam-ids
```

Incluye ESM, CommonJS y tipos de TypeScript. Funciona en Node 18+, navegadores, Deno y Bun.

## Uso

```ts
import { validate, isValid, format, normalize, mask, detect } from "latam-ids";

validate("01234567-8", { country: "SV", type: "dui" });
// { country: "SV", type: "dui", valid: true, normalized: "012345678", formatted: "01234567-8", errors: [] }

isValid("12.345.678-4", { country: "CL", type: "rut" }); // false (invalid_checksum)
format("12345678909", { country: "BR", type: "cpf" }); // "123.456.789-09"
normalize(" 20-12345678-6 ", { country: "AR", type: "cuit" }); // "20123456786"
mask("01234567-8", { country: "SV", type: "dui" }); // "*****567-8"
detect("06140101901015", { country: "SV" })[0].type; // "nit"
```

Para importar un solo país: `import { isValid } from "latam-ids/sv"` (también `latam-ids/us`, `/ca`, `/es`, `/pt`).

- Una entrada inválida **nunca lanza excepciones**: el resultado trae `errors` con códigos estables (`empty`, `invalid_chars`, `invalid_length`, `invalid_format`, `invalid_checksum`, `invalid_date`, `unknown_type`). Solo lanza si el país o el tipo no existen.
- `list()` devuelve todos los documentos con nombre en inglés y español, un ejemplo, si tienen dígito verificador y las fuentes.
- `generate({ country, type })` crea un número sintético válido para pruebas y demos.

## CLI

```sh
npx latam-ids 01234567-8 --country sv --type dui
npx latam-ids 12.345.678-5          # sin --type, detecta el tipo
npx latam-ids 12.345.678-5 --json
```

Códigos de salida: `0` válido, `1` inválido, `2` uso incorrecto.

## Dígito verificador

Solo se verifica cuando el algoritmo lo publica el organismo emisor o está ampliamente documentado. **Sin verificador** (se valida formato, longitud y estructura): las cédulas de Costa Rica, el DNI de Argentina, la cédula de Colombia, la de Venezuela y el SSN, ITIN y EIN de Estados Unidos (no tienen; se aplican las reglas de la SSA y el IRS: áreas 000, 666 y 900-999, grupo 00 y serie 0000 nunca se emiten, rangos del ITIN y prefijos de EIN del IRS); el DNI y el RTN de Honduras, el CI y el NIT de Bolivia, el CI de Paraguay, el DNI de Perú, el NRC de El Salvador y el DV del RUC de Panamá (no hay un algoritmo público que se haya podido confirmar). Los verificadores del DUI, el CUI de Guatemala y la cédula de Nicaragua no los publica el organismo, pero son los que usan todos los validadores públicos.

En el NIF de personas jurídicas de España (antes CIF) el carácter de control puede ser dígito o letra: la Orden EHA/451/2008 no dice cuál usa cada tipo, así que se aceptan ambos. En Portugal, el NIF (personas: 1, 2, 3, 45) y el NIPC (entidades: 5, 6, 70-72, 74-75, 77-79, 90, 91, 98, 99) se distinguen por el prefijo, tomado de una fuente secundaria.

El **CNPJ alfanumérico** de Brasil (IN RFB nº 2.229/2024) se asigna desde **julio de 2026**: cada carácter vale su código ASCII menos 48 y se aplica el módulo 11 de siempre.

## Privacidad y límites

- No guarda ni envía nada: la librería no hace ninguna llamada de red y la demo corre solo en tu navegador.
- **Válido significa posible, no real**: no confirma que el número exista ni a quién pertenece.
- Algunos verificadores (módulo 10 con pesos pares, módulo 11 reducido a un dígito) no detectan todos los errores de un dígito.

La tabla de países (incluidos Estados Unidos, Canadá, España y Portugal), las fuentes y la referencia completa de la API están en el [README en inglés](README.md).

## Licencia

[MIT](LICENSE) © Ben Zepeda
