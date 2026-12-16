# ARA 280 · Professores em Rede

![Demo do ARA 280](assets/demo.gif)

<img src="assets/logo.svg" width="96" alt="Logo do ARA 280">

> **O material bom circula, a prática boa também.**

Agente local para a sala dos professores: mural de materiais com licença e avaliação dos colegas, práticas compartilhadas e encaixe automático de cada material com as turmas (disciplina, série, licença aberta e avaliação), com plano da semana — sem subir material de ninguém para a nuvem.

![Print da interface](assets/print.png)

![Gráfico da demo](assets/grafico.svg)

## O que faz

- **Mural de materiais** com disciplina, série, autor, licença, avaliação e usos.
- **Encaixe material × turma** de 0 a 100 com motivos e plano semanal por turma.
- **Práticas compartilhadas** entre docentes e alertas de licença não aberta.
- Comando principal: `./bin/ara280 analisar exemplo/rede.json`.

## Exemplo conferido (demo determinística offline)

```text
ARA 280 · Professores em Rede — demo offline (dados fictícios)
Data de referência: 2026-12-16 · 6 materiais · 3 turmas · 3 práticas · 4 docentes

Mural de materiais:
  - Frações com pizza de papel (matemática, 6º ano, atividade) — Prof. Helena, licença CC BY, avaliação 4.8, 32 usos
  - Leitura de mapas do bairro (geografia, 7º ano, roteiro) — Prof. Rafael, licença CC BY-SA, avaliação 4.6, 21 usos
  - Experimento do ciclo da água (ciências, 5º ano, experimento) — Prof. Marta, licença CC BY, avaliação 4.9, 27 usos
  - Crônica da rua da escola (português, 7º ano, oficina de escrita) — Prof. Helena, licença CC BY-NC, avaliação 4.4, 18 usos
  - Linha do tempo ilustrada (história, 8º ano, cartaz) — Prof. Caio, licença uso interno, avaliação 4.1, 9 usos
  - Jogos de tabuada em duplas (matemática, 5º ano, jogo) — Prof. Marta, licença CC0, avaliação 4.7, 40 usos

Encaixe material × turma e plano da semana:
  - 6º A (matemática, 28 alunos; necessidade: frações equivalentes) → Frações com pizza de papel: 100/100 — mesma disciplina; mesma série; licença aberta (CC BY); bem avaliado pelos colegas (4.8)
    plano: segunda: usar “Frações com pizza de papel” com o 6º A e devolver avaliação ao autor.
  - 7º B (geografia, 25 alunos; necessidade: escala e legenda) → Leitura de mapas do bairro: 99/100 — mesma disciplina; mesma série; licença aberta (CC BY-SA); bem avaliado pelos colegas (4.6)
    plano: terça: usar “Leitura de mapas do bairro” com o 7º B e devolver avaliação ao autor.
  - 5º C (ciências, 24 alunos; necessidade: ciclo da água) → Experimento do ciclo da água: 100/100 — mesma disciplina; mesma série; licença aberta (CC BY); bem avaliado pelos colegas (4.9)
    plano: quarta: usar “Experimento do ciclo da água” com o 5º C e devolver avaliação ao autor.

Práticas compartilhadas:
  - Bilhete de saída em 3 linhas (geral) — Prof. Helena: Cada aluno escreve o que aprendeu, uma dúvida e um exemplo.
  - Duplas que se corrigem (matemática) — Prof. Marta: Correção cruzada com gabarito comentado antes da correção do professor.
  - Mapa falado do trajeto (geografia) — Prof. Rafael: Aluno narra o caminho de casa usando pontos cardeais.

Alertas:
  - “Linha do tempo ilustrada”: licença “uso interno” não é aberta — confirme antes de redistribuir.
```

## Como rodar

Só biblioteca padrão da linguagem, zero dependências de rede.

```sh
./bin/ara280 demo
./bin/ara280 --version
./bin/ara280 serve        # http://127.0.0.1:2800
make test
make check
```

## API local

- `GET /api/health` → `{"ok":true,"agente":"ara280","porta":2800}`
- `GET /api/demo` → resultado completo da demo em JSON
- `POST /api/trocas` → analisa o JSON enviado no corpo e devolve o resultado

## Privacidade

Local e privado: servidor só em `127.0.0.1:2800`, sem CDN, sem telemetria e sem rede externa. Comunicação externa só aconteceria com endereço ou credencial que o próprio usuário indicasse — por padrão tudo é análise/simulação local determinística offline. Segredos ou tokens na entrada são mascarados na saída e nunca ecoados por inteiro. Dados de exemplo são fictícios.


## Testes

`make check` roda a suíte, regenera o gráfico em temporário e confere byte a byte com `assets/grafico.svg`, além da demo e do comando principal no exemplo.

## Licença

MIT © 2026 allyxzs. Veja [LICENSE](LICENSE).
