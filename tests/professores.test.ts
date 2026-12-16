
import { test } from "node:test";
import assert from "node:assert/strict";
import { analisar, demo, demoDados, formatar, graficoSvg, licencaAberta, mascarar, pontuarEncaixe } from "../src/professores.ts";

test("demo determinística e resumo", () => {
  assert.deepEqual(demo(), demo());
  assert.equal(formatar(demo()), formatar(demo()));
  assert.equal(demo().resumo.materiais, 6);
  assert.equal(demo().resumo.usos_total, 147);
  assert.equal(demo().resumo.melhor_encaixe, 100);
  assert.equal(demo().resumo.licencas_abertas, 5);
});
test("encaixe premia disciplina, série e licença aberta", () => {
  const dados = demoDados();
  const certo = pontuarEncaixe(dados.materiais[0], dados.turmas[0]);
  const errado = pontuarEncaixe(dados.materiais[4], dados.turmas[0]);
  assert.equal(certo.nota, 100);
  assert.ok(errado.nota < certo.nota);
  assert.ok(licencaAberta("CC BY-SA") && licencaAberta("CC0") && !licencaAberta("uso interno"));
});
test("recomendação e plano por turma", () => {
  const r = demo();
  assert.equal(r.recomendacoes[0].recomendados[0].material, "Frações com pizza de papel");
  assert.match(r.recomendacoes[0].plano, /segunda/);
  assert.ok(r.alertas.some((a) => a.includes("não é aberta")));
});
test("mascara segredo", () => {
  const dados = demoDados();
  dados.materiais[0].token = "abc123segredo";
  dados.materiais[0].descricao = "usar token=abc123segredo";
  const texto = JSON.stringify(analisar(dados));
  assert.ok(!texto.includes("abc123segredo"));
  assert.ok(!mascarar("senha=xyz").includes("xyz"));
});
test("exige materiais e turmas", () => {
  assert.throws(() => analisar({ materiais: [], turmas: [] }));
});
test("gráfico determinístico", () => {
  assert.equal(graficoSvg(), graficoSvg());
  assert.match(graficoSvg(), /Encaixe material/);
});
