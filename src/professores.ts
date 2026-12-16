
// Núcleo do ARA 280: troca de práticas e materiais entre docentes, offline.
export const DATA_REF = "2026-12-16";
export interface Material { titulo: string; disciplina: string; serie: number; tipo: string;
  licenca: string; autor: string; avaliacao: number; usos: number; descricao?: string; token?: string }
export interface Turma { nome: string; disciplina: string; serie: number; alunos: number; necessidade?: string }
export interface Pratica { titulo: string; disciplina: string; autor: string; descricao: string; turmas_aplicadas?: number }
export interface Entrada { materiais: Material[]; turmas: Turma[]; praticas?: Pratica[] }

export function mascarar(texto: string): string {
  return String(texto)
    .replace(/\b(token|segredo|senha|api[_-]?key|chave)\s*[:=]\s*\S+/gi, "$1=••••")
    .replace(/\b[A-Za-z0-9_\-]{24,}\b/g, "••••");
}
const norm = (s: string): string => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
export const licencaAberta = (licenca: string): boolean => /^cc0|^cc by/i.test(licenca.trim());

export function pontuarEncaixe(m: Material, t: Turma): { nota: number; motivos: string[] } {
  let nota = 0; const motivos: string[] = [];
  if (norm(m.disciplina) === norm(t.disciplina)) { nota += 40; motivos.push("mesma disciplina"); }
  const dif = Math.abs(m.serie - t.serie);
  if (dif === 0) { nota += 30; motivos.push("mesma série"); }
  else if (dif === 1) { nota += 15; motivos.push("série vizinha (adaptável)"); }
  if (licencaAberta(m.licenca)) { nota += 20; motivos.push(`licença aberta (${m.licenca})`); }
  const avaliacao = Math.max(0, Math.min(5, m.avaliacao || 0));
  nota += Math.round(avaliacao * 2);
  if (avaliacao >= 4.5) motivos.push(`bem avaliado pelos colegas (${avaliacao})`);
  return { nota: Math.min(100, nota), motivos };
}

export function analisar(entrada: Entrada) {
  if (!entrada || !Array.isArray(entrada.materiais) || entrada.materiais.length === 0)
    throw new Error("informe ao menos 1 material em 'materiais'");
  if (!Array.isArray(entrada.turmas) || entrada.turmas.length === 0)
    throw new Error("informe ao menos 1 turma em 'turmas'");
  const materiais = entrada.materiais.map((m) => {
    if (!m.titulo?.trim()) throw new Error("cada material precisa de um título");
    const { token: _token, ...resto } = m;
    return { ...resto, titulo: mascarar(m.titulo), autor: mascarar(m.autor ?? ""),
      descricao: mascarar(m.descricao ?? ""), licenca_aberta: licencaAberta(m.licenca ?? "") };
  });
  const praticas = (entrada.praticas ?? []).map((p) => ({
    ...p, titulo: mascarar(p.titulo), autor: mascarar(p.autor ?? ""), descricao: mascarar(p.descricao ?? "") }));
  const dias = ["segunda", "terça", "quarta", "quinta", "sexta"];
  const alertas: string[] = [];
  const recomendacoes = entrada.turmas.map((turma, indice) => {
    const ranking = materiais.map((m) => ({ material: m.titulo, autor: m.autor, ...pontuarEncaixe(m, turma) }))
      .sort((a, b) => b.nota - a.nota || a.material.localeCompare(b.material));
    if (!ranking.length || ranking[0].nota < 50)
      alertas.push(`${turma.nome}: nenhum material com encaixe ≥ 50 — peça troca à rede.`);
    return { turma: mascarar(turma.nome), disciplina: turma.disciplina, serie: turma.serie,
      alunos: turma.alunos, necessidade: mascarar(turma.necessidade ?? ""),
      recomendados: ranking.slice(0, 2),
      plano: ranking.length ? `${dias[indice % dias.length]}: usar “${ranking[0].material}” com o ${turma.nome} e devolver avaliação ao autor.` : "" };
  });
  for (const m of materiais)
    if (!m.licenca_aberta) alertas.push(`“${m.titulo}”: licença “${m.licenca}” não é aberta — confirme antes de redistribuir.`);
  const porDisciplina: Record<string, number> = {};
  for (const m of materiais) porDisciplina[m.disciplina] = (porDisciplina[m.disciplina] ?? 0) + 1;
  const autores = [...new Set([...materiais.map((m) => m.autor), ...praticas.map((p) => p.autor)].filter(Boolean))].sort();
  return {
    agente: "ara280", data_referencia: DATA_REF, materiais, praticas, recomendacoes,
    resumo: {
      materiais: materiais.length, turmas: entrada.turmas.length, praticas: praticas.length,
      docentes: autores.length, licencas_abertas: materiais.filter((m) => m.licenca_aberta).length,
      usos_total: materiais.reduce((s, m) => s + (m.usos || 0), 0),
      melhor_encaixe: Math.max(0, ...recomendacoes.flatMap((r) => r.recomendados.map((x) => x.nota))),
      por_disciplina: porDisciplina,
    },
    alertas,
  };
}
export type Resultado = ReturnType<typeof analisar>;

export function demoDados(): Entrada {
  return {
    materiais: [
      { titulo: "Frações com pizza de papel", disciplina: "matemática", serie: 6, tipo: "atividade",
        licenca: "CC BY", autor: "Prof. Helena", avaliacao: 4.8, usos: 32, descricao: "Discos recortáveis para somar frações." },
      { titulo: "Leitura de mapas do bairro", disciplina: "geografia", serie: 7, tipo: "roteiro",
        licenca: "CC BY-SA", autor: "Prof. Rafael", avaliacao: 4.6, usos: 21, descricao: "Escala, legenda e orientação no entorno da escola." },
      { titulo: "Experimento do ciclo da água", disciplina: "ciências", serie: 5, tipo: "experimento",
        licenca: "CC BY", autor: "Prof. Marta", avaliacao: 4.9, usos: 27, descricao: "Terrário fechado com registro diário." },
      { titulo: "Crônica da rua da escola", disciplina: "português", serie: 7, tipo: "oficina de escrita",
        licenca: "CC BY-NC", autor: "Prof. Helena", avaliacao: 4.4, usos: 18, descricao: "Observação e escrita a partir da rua." },
      { titulo: "Linha do tempo ilustrada", disciplina: "história", serie: 8, tipo: "cartaz",
        licenca: "uso interno", autor: "Prof. Caio", avaliacao: 4.1, usos: 9, descricao: "Painel montado pela turma." },
      { titulo: "Jogos de tabuada em duplas", disciplina: "matemática", serie: 5, tipo: "jogo",
        licenca: "CC0", autor: "Prof. Marta", avaliacao: 4.7, usos: 40, descricao: "Cartas de multiplicação com autocorreção." },
    ],
    turmas: [
      { nome: "6º A", disciplina: "matemática", serie: 6, alunos: 28, necessidade: "frações equivalentes" },
      { nome: "7º B", disciplina: "geografia", serie: 7, alunos: 25, necessidade: "escala e legenda" },
      { nome: "5º C", disciplina: "ciências", serie: 5, alunos: 24, necessidade: "ciclo da água" },
    ],
    praticas: [
      { titulo: "Bilhete de saída em 3 linhas", disciplina: "geral", autor: "Prof. Helena",
        descricao: "Cada aluno escreve o que aprendeu, uma dúvida e um exemplo.", turmas_aplicadas: 6 },
      { titulo: "Duplas que se corrigem", disciplina: "matemática", autor: "Prof. Marta",
        descricao: "Correção cruzada com gabarito comentado antes da correção do professor.", turmas_aplicadas: 4 },
      { titulo: "Mapa falado do trajeto", disciplina: "geografia", autor: "Prof. Rafael",
        descricao: "Aluno narra o caminho de casa usando pontos cardeais.", turmas_aplicadas: 3 },
    ],
  };
}
export const demo = (): Resultado => analisar(demoDados());

export function formatar(r: Resultado): string {
  const linhas = [
    "ARA 280 · Professores em Rede — demo offline (dados fictícios)",
    `Data de referência: ${r.data_referencia} · ${r.resumo.materiais} materiais · ${r.resumo.turmas} turmas · ${r.resumo.praticas} práticas · ${r.resumo.docentes} docentes`,
    "", "Mural de materiais:",
  ];
  for (const m of r.materiais)
    linhas.push(`  - ${m.titulo} (${m.disciplina}, ${m.serie}º ano, ${m.tipo}) — ${m.autor}, licença ${m.licenca}, avaliação ${m.avaliacao}, ${m.usos} usos`);
  linhas.push("", "Encaixe material × turma e plano da semana:");
  for (const rec of r.recomendacoes) {
    const top = rec.recomendados[0];
    linhas.push(`  - ${rec.turma} (${rec.disciplina}, ${rec.alunos} alunos; necessidade: ${rec.necessidade}) → ${top.material}: ${top.nota}/100 — ${top.motivos.join("; ")}`);
    linhas.push(`    plano: ${rec.plano}`);
  }
  linhas.push("", "Práticas compartilhadas:");
  for (const p of r.praticas) linhas.push(`  - ${p.titulo} (${p.disciplina}) — ${p.autor}: ${p.descricao}`);
  if (r.alertas.length) linhas.push("", "Alertas:", ...r.alertas.map((a) => `  - ${a}`));
  return linhas.join("\n") + "\n";
}

export function graficoSvg(r: Resultado = demo()): string {
  const barras = r.recomendacoes.map((rec, i) => {
    const top = rec.recomendados[0]; const y = 92 + i * 64;
    const larg = Math.round(560 * top.nota / 100);
    const cor = i % 2 === 0 ? "#4ade80" : "#facc15";
    return `<text x="40" y="${y + 22}" font-family="sans-serif" font-size="17" fill="#f0fdf4">${rec.turma} · ${top.material}</text>` +
      `<rect x="40" y="${y + 32}" width="560" height="20" rx="10" fill="#14532d"/>` +
      `<rect x="40" y="${y + 32}" width="${larg}" height="20" rx="10" fill="${cor}"/>` +
      `<text x="${52 + larg}" y="${y + 48}" font-family="sans-serif" font-size="16" fill="#facc15">${top.nota}</text>`;
  }).join("");
  const altura = 140 + r.recomendacoes.length * 64;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="${altura}" viewBox="0 0 760 ${altura}">` +
    `<rect width="100%" height="100%" rx="24" fill="#0a261c"/>` +
    `<text x="40" y="52" font-family="sans-serif" font-size="26" font-weight="700" fill="#ffffff">Encaixe material × turma</text>` +
    `<text x="40" y="78" font-family="sans-serif" font-size="15" fill="#86efac">disciplina · série · licença · avaliação — demo do ARA 280</text>${barras}</svg>\n`;
}
