
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { criarServidor } from "../src/servidor.ts";
import { demoDados } from "../src/professores.ts";

const srv = criarServidor();
let base = "";
before(async () => {
  await new Promise<void>((resolve) => srv.listen(0, "127.0.0.1", resolve));
  base = `http://127.0.0.1:${(srv.address() as AddressInfo).port}`;
});
after(() => srv.close());

test("health, demo e página", async () => {
  assert.deepEqual(await (await fetch(`${base}/api/health`)).json(),
    { ok: true, agente: "ara280", porta: 2800 });
  assert.equal((await (await fetch(`${base}/api/demo`)).json()).agente, "ara280");
  assert.match(await (await fetch(`${base}/`)).text(), /Mural de materiais/);
});
test("POST /api/trocas", async () => {
  const resp = await fetch(`${base}/api/trocas`, { method: "POST",
    headers: { "Content-Type": "application/json" }, body: JSON.stringify(demoDados()) });
  assert.equal(resp.status, 200);
  assert.equal((await resp.json()).resumo.turmas, 3);
  const ruim = await fetch(`${base}/api/trocas`, { method: "POST", body: "{quebrado" });
  assert.equal(ruim.status, 400);
});
