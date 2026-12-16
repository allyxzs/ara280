
import { createServer } from "node:http";
import type { Server } from "node:http";
import { analisar, demo } from "./professores.ts";
import { PAGINA } from "./pagina.ts";
export const PORTA = 2800;
export function criarServidor(): Server {
  return createServer((req, res) => {
    const enviar = (codigo: number, corpo: string, tipo = "application/json; charset=utf-8") => {
      res.writeHead(codigo, { "Content-Type": tipo }); res.end(corpo);
    };
    if (req.method === "GET" && req.url === "/api/health")
      return enviar(200, JSON.stringify({ ok: true, agente: "ara280", porta: PORTA }));
    if (req.method === "GET" && req.url === "/api/demo")
      return enviar(200, JSON.stringify(demo()));
    if (req.method === "GET" && (req.url === "/" || req.url === "/index.html"))
      return enviar(200, PAGINA, "text/html; charset=utf-8");
    if (req.method === "POST" && req.url === "/api/trocas") {
      const partes: Buffer[] = [];
      req.on("data", (p: Buffer) => partes.push(p));
      req.on("end", () => {
        try { enviar(200, JSON.stringify(analisar(JSON.parse(Buffer.concat(partes).toString("utf8") || "{}")))); }
        catch (e) { enviar(400, JSON.stringify({ erro: e instanceof Error ? e.message : String(e) })); }
      });
      return;
    }
    return enviar(404, JSON.stringify({ erro: "rota não encontrada" }));
  });
}
export function serve(porta = PORTA): Server {
  const srv = criarServidor();
  srv.listen(porta, "127.0.0.1", () => console.log(`ARA 280 em http://127.0.0.1:${porta} (Ctrl+C para sair)`));
  return srv;
}
