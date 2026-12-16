
export const PAGINA = `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>ARA 280 · Professores em Rede</title><style>
*{box-sizing:border-box}body{margin:0;font-family:system-ui,sans-serif;background:radial-gradient(900px 520px at 12% 0,#16653466,transparent),radial-gradient(800px 500px at 95% 100%,#a1620733,transparent),#0a261c;color:#f0fdf4}
main{max-width:1180px;margin:auto;padding:28px 20px 48px}header{display:flex;gap:18px;align-items:center;flex-wrap:wrap}
.logo{width:76px;height:76px;border-radius:22px;background:linear-gradient(135deg,#4ade80,#facc15);display:grid;place-items:center;font-size:30px;font-weight:800;color:#052e16}
h1{margin:0;font-size:clamp(28px,4vw,44px)}.sub{color:#86efac;margin:6px 0 0}
nav{display:flex;gap:10px;flex-wrap:wrap;margin:24px 0}nav button{border:1px solid #4ade8066;background:#ffffff12;color:#f0fdf4;padding:10px 18px;border-radius:999px;cursor:pointer;font-weight:700}
nav button.ativo{background:#4ade80;color:#052e16}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:14px}
.stat{background:#ffffff10;border:1px solid #4ade8044;border-radius:22px;padding:18px}.stat b{font-size:40px;color:#4ade80;display:block}
.stat:nth-child(even) b{color:#facc15}h2{margin:34px 0 14px}
.mural{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:18px}
.cartao{background:#faf8e8;color:#173a28;border-radius:10px;padding:22px;position:relative;box-shadow:0 14px 30px #00000055}
.cartao:before{content:"";position:absolute;top:-12px;left:50%;width:26px;height:26px;border-radius:50%;background:#facc15;transform:translateX(-50%)}
.cartao h3{margin:8px 0;font-size:22px}.tag{display:inline-block;background:#14532d;color:#f0fdf4;border-radius:999px;padding:3px 11px;font-size:13px;font-weight:700}
.mut{color:#bbf7d0}.cartao .mut{color:#4b6a58}.nota{font-size:32px;font-weight:800;color:#facc15}
textarea{width:100%;min-height:150px;border-radius:18px;border:1px solid #4ade8066;background:#07231a;color:#f0fdf4;padding:16px}
.acao{background:#facc15;border:0;border-radius:999px;padding:12px 22px;font-weight:800;cursor:pointer;margin-top:12px}
pre{white-space:pre-wrap;background:#07231a;border-radius:18px;padding:18px;overflow:auto}
</style></head><body><main>
<header><div class="logo">280</div><div><h1>Professores em Rede</h1>
<p class="sub">Quadro de giz digital: materiais, práticas e turmas trocando entre docentes.</p></div></header>
<nav><button class="ativo">Materiais</button><button>Práticas</button><button>Turmas</button><button>Trocas</button></nav>
<section class="stats" id="stats"></section>
<h2>Mural de materiais</h2><section class="mural" id="mural"></section>
<h2>Turmas e plano da semana</h2><section id="turmas"></section>
<h2>Práticas compartilhadas</h2><section class="mural" id="praticas"></section>
<h2>Montar a sua rede</h2><p class="mut">JSON com <code>materiais</code>, <code>turmas</code> e <code>praticas</code>. Segredos são mascarados.</p>
<textarea id="entrada" aria-label="JSON da rede de professores"></textarea>
<button class="acao" id="analisar">Analisar trocas</button><pre id="saida"></pre></main><script>
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function render(r){
 document.getElementById('stats').innerHTML=[[r.resumo.materiais,'materiais no mural'],[r.resumo.turmas,'turmas atendidas'],[r.resumo.licencas_abertas,'licenças abertas'],[r.resumo.melhor_encaixe,'melhor encaixe'],[r.resumo.praticas,'práticas'],[r.resumo.usos_total,'usos somados']].map(x=>'<div class="stat"><b>'+x[0]+'</b>'+x[1]+'</div>').join('');
 document.getElementById('mural').innerHTML=r.materiais.map(m=>'<article class="cartao"><span class="tag">'+esc(m.disciplina)+' · '+m.serie+'º ano</span><h3>'+esc(m.titulo)+'</h3><p class="mut">'+esc(m.autor)+' · '+esc(m.tipo)+' · licença '+esc(m.licenca)+'</p><p>'+esc(m.descricao)+'</p><p class="mut">Avaliação '+m.avaliacao+' · '+m.usos+' usos</p></article>').join('');
 document.getElementById('turmas').innerHTML=r.recomendacoes.map(rec=>{const top=rec.recomendados[0];return '<div class="stat" style="margin-bottom:12px"><span class="nota">'+top.nota+'/100</span> <b>'+esc(rec.turma)+'</b> ('+esc(rec.disciplina)+', '+rec.alunos+' alunos) → '+esc(top.material)+'<br><span class="mut">'+top.motivos.map(esc).join(' · ')+'<br>'+esc(rec.plano)+'</span></div>';}).join('');
 document.getElementById('praticas').innerHTML=r.praticas.map(p=>'<article class="cartao"><span class="tag">'+esc(p.disciplina)+'</span><h3>'+esc(p.titulo)+'</h3><p class="mut">'+esc(p.autor)+'</p><p>'+esc(p.descricao)+'</p></article>').join('');
}
fetch('/api/demo').then(r=>r.json()).then(render);
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{document.querySelectorAll('nav button').forEach(x=>x.classList.remove('ativo'));b.classList.add('ativo');});
document.getElementById('analisar').onclick=async()=>{
 const resp=await fetch('/api/trocas',{method:'POST',headers:{'Content-Type':'application/json'},body:document.getElementById('entrada').value});
 const r=await resp.json();document.getElementById('saida').textContent=JSON.stringify(r,null,2);if(resp.ok)render(r);};
</script></body></html>`;
