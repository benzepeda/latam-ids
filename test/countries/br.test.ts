import { describeCountry } from "../helpers";

describeCountry("BR", {
  valid: [
    ["cpf", "123.456.789-09", "12345678909", "123.456.789-09"],
    ["cpf", "12345678909", "12345678909", "123.456.789-09"],
    ["cnpj", "12.345.678/0001-95", "12345678000195", "12.345.678/0001-95"],
    ["cnpj", "12345678000195", "12345678000195", "12.345.678/0001-95"],
    // Official example of the alphanumeric CNPJ published by the Receita Federal.
    ["cnpj", "12.ABC.345/01DE-35", "12ABC34501DE35", "12.ABC.345/01DE-35"],
    ["cnpj", "12.abc.345/01de-35", "12ABC34501DE35", "12.ABC.345/01DE-35"],
  ],
  invalid: [
    ["cpf", "123.456.789-08", "invalid_checksum"],
    ["cpf", "111.111.111-11", "invalid_format"],
    ["cpf", "123.456.789-0", "invalid_length"],
    ["cnpj", "12.345.678/0001-96", "invalid_checksum"],
    ["cnpj", "12.ABC.345/01DE-36", "invalid_checksum"],
    ["cnpj", "12.ABC.345/01DE-3A", "invalid_format"],
    ["cnpj", "00.000.000/0000-00", "invalid_format"],
    ["cnpj", "12.345.678/0001", "invalid_length"],
  ],
  detect: [
    ["123.456.789-09", "cpf", true],
    ["12.345.678/0001-95", "cnpj", true],
    ["12.ABC.345/01DE-35", "cnpj", true],
  ],
  mask: [
    ["cpf", "12345678909", undefined, "***.***.*89-09"],
    ["cnpj", "12ABC34501DE35", undefined, "**.***.***/**DE-35"],
  ],
});
