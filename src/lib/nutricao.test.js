import test from "node:test";
import assert from "node:assert/strict";
import { calcularMetas, validarBiometria, lerNumero, NIVEIS } from "./nutricao.js";
import { OBJETIVOS, PRODUTOS, obterRecomendados } from "../data/produtos.js";

const bio = { peso: "75", altura: "175", idade: "28", sexo: "M" };
const obj = (id) => OBJETIVOS.find((o) => o.id === id);
const niv = (id) => NIVEIS.find((n) => n.id === id);

test("Mifflin-St Jeor masculino e feminino", () => {
  assert.equal(calcularMetas({ ...bio, nivel: niv("leve"), objetivo: obj("energia") }).tmb, 1709);
  assert.equal(calcularMetas({ ...bio, sexo: "F", nivel: niv("leve"), objetivo: obj("energia") }).tmb, 1543);
});
test("TDEE, ajuste e proteína por objetivo", () => {
  const h = calcularMetas({ ...bio, nivel: niv("moderado"), objetivo: obj("hipertrofia") });
  assert.deepEqual([h.tdee, h.metaKcal, h.proteinaG], [2649, 2949, 150]);
  const d = calcularMetas({ ...bio, nivel: niv("moderado"), objetivo: obj("definicao") });
  assert.deepEqual([d.metaKcal, d.proteinaG], [2249, 135]);
  assert.equal(calcularMetas({ ...bio, nivel: niv("moderado"), objetivo: obj("energia") }).metaKcal, 2649);
});
test("meta nunca fica abaixo da TMB", () => {
  const r = calcularMetas({ peso: "40", altura: "150", idade: "30", sexo: "F", nivel: niv("leve"), objetivo: obj("definicao") });
  assert.ok(r.limitadaPelaTmb && r.metaKcal === r.tmb);
});
test("validação: vazio, limites, menores e decimal com vírgula", () => {
  assert.equal(Object.keys(validarBiometria(bio)).length, 0);
  assert.ok(validarBiometria({ ...bio, peso: "" }).peso);
  assert.ok(validarBiometria({ ...bio, idade: "17" }).idade);
  assert.ok(validarBiometria({ ...bio, altura: "300" }).altura);
  assert.ok(validarBiometria({ ...bio, sexo: "" }).sexo);
  assert.equal(lerNumero("70,5"), 70.5);
  assert.equal(lerNumero("1e3"), null);
  assert.throws(() => calcularMetas({ ...bio, peso: "abc", nivel: niv("leve"), objetivo: obj("energia") }), RangeError);
});
test("todos os objetivos têm 2+ produtos únicos e existentes", () => {
  for (const o of OBJETIVOS) {
    const r = obterRecomendados(o.id);
    assert.ok(r.length >= 2);
    assert.equal(new Set(r.map((x) => x.produto.id)).size, r.length);
    assert.equal(r.length, o.recomendacoes.length);
  }
  assert.ok(PRODUTOS.every((p) => p.nome && p.categoria));
});
