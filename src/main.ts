
import { readFileSync, writeFileSync } from "node:fs";
import { analisar, demo, formatar, graficoSvg } from "./professores.ts";
import { serve, PORTA } from "./servidor.ts";
const args = process.argv.slice(2);
const cmd = args[0] ?? "ajuda";
try {
  if (cmd === "--version") console.log("ara280 1.0.0");
  else if (cmd === "demo") process.stdout.write(formatar(demo()));
  else if (cmd === "analisar") {
    if (!args[1]) throw new Error("uso: ara280 analisar <arquivo.json>");
    process.stdout.write(formatar(analisar(JSON.parse(readFileSync(args[1], "utf8")))));
  } else if (cmd === "grafico") {
    const destino = args[1] ?? "assets/grafico.svg";
    writeFileSync(destino, graficoSvg());
    console.log(`gráfico escrito em ${destino}`);
  } else if (cmd === "serve") {
    const i = args.indexOf("--port");
    serve(i >= 0 ? Number(args[i + 1]) : PORTA);
  } else if (["ajuda", "-h", "--help"].includes(cmd))
    console.log("ARA 280 · Professores em Rede\nUso: ara280 demo | analisar <arquivo.json> | grafico [saida.svg] | serve [--port N] | --version");
  else throw new Error(`comando desconhecido: ${cmd}`);
} catch (e) {
  console.error(`erro: ${e instanceof Error ? e.message : String(e)}`);
  process.exit(1);
}
