# Série "LÁ EM CASA" — bíblia dos personagens e roteiro do piloto

Série de animação 3D de bloco do canal Imagina Só (@imaginasoh), com a família que já aparece nos Shorts.
Episódios de **3–4 min em 16:9** (vídeo longo do YouTube); de cada episódio saem **3–4 Shorts verticais de ~35 s**
(ver "Short a partir do vídeo longo" no `CLAUDE.md`). Estilo: comédia de situação, com uma história principal,
uma secundária e piadas recorrentes. O nome vem do bordão da mãe ("a gente conversa **em casa**").

Status (30/11/2026): bíblia e piloto **APROVADOS pelo usuário**; vozes **adicionadas à conta** ("LEC - Davi", "LEC - Dona Rosa"...); piloto **narrado e montado** (ver "Como produzir um episódio").

## Personagens (nomes, visual no kit, bordões)

| Personagem | Quem é | No kit (`Boneco3D`) | Jeito | Bordão |
|---|---|---|---|---|
| **Davi** (11 anos) | o filho, o "você" dos Shorts | `tipo: "filho"`, boné azul | esperto, gamer, sempre arma um plano que dá errado | "Isso não tem como dar errado." (sempre dá) |
| **Dona Rosa** | a mãe, chefona da casa | `tipo: "mae"`, `coroa`, chinelo dourado | organizada, brava, mas no fundo a mais carinhosa | "A gente conversa em casa." / "Eu não vou falar duas vezes." |
| **Seu Jorge** | o pai | `tipo: "pai"`, bigode, `avental` | otimista, vive no churrasco, nunca resolve nada | "Calma que eu resolvo." (não resolve) |
| **Vó Cida** | a avó | `tipo: "avo"`, cadeira de balanço | mima o neto, a única que vence a mãe | "Deixa o menino!" |
| **Tio Nando** | o tio do pavê | `tipo: "pai"` + `oculos`, camisa amarela | piadista, aparece sem avisar, come tudo | "É pavê ou pacumê?" |

Piadas recorrentes da série: o chinelo que nunca erra, a louça que ninguém lava, o churrasco do Seu Jorge,
"deixa o menino!" vencendo a mãe, e o Tio Nando testando uma piada nova que ninguém ri.

Vozes escolhidas (30/11/2026; todas da biblioteca da ElevenLabs, sotaque brasileiro):

| Personagem | Voz | voice_id | Por quê |
|---|---|---|---|
| Davi | Jonas — Empathetic and Calm (jovem, "cartoonish and animated") | `IGmfzACCDHYu8YfQJuVi` | a mais "de desenho" e jovem em pt-BR (não há voz de criança brasileira na biblioteca) |
| Dona Rosa | Carla — Energetic and Confident | `mPDAoQyGzxBSkE0OAOKw` | firme e enérgica, dá bronca sem perder o calor |
| Seu Jorge | Lendário — Cheerful, Vibrant | `4za2kOXGgUd57HRSQ1fn` | adulto animado e otimista ("calma que eu resolvo") |
| Vó Cida | Edna — Warm, Motherly and Calm | `FrCDCQwye0euHmliGxP9` | idosa, doce e acolhedora ("deixa o menino!") |
| Tio Nando | Lax — Funny, Sarcastic and Smooth | `tS45q0QcrDHqHoaWdCDR` | engraçado e sarcástico, perfeito para o piadista |
| Narrador (vinheta) | Luciano Original (voz do usuário) | `BY2YHOQTNuJ2oMUKv3Kg` | mantém a identidade do canal |

As 5 vozes já estão na conta (adicionadas em 30/11/2026 como "LEC - <nome>"). Ajustes de cada voz (stability,
style, speed) ficam em `VOZES` de `ferramentas/narrar_dialogo.py`.

## Como produzir um episódio

1. **Roteiro em falas** (`docs/la-em-casa-epNN-falas.json`): cada cena é UMA fala com `quem`
   (`davi`, `mae`, `pai`, `avo`, `tio`, `narrador`, `todos` = coro das 5 vozes), `texto` (o que é dito),
   `pausa` (s de silêncio depois da fala, para gag visual sem fala) e `nota` (o que acontece na tela).
   `"resolucao": "1920x1080"`. Mostrar ao usuário e esperar aprovação antes de narrar (gasta ElevenLabs).
2. `python ferramentas/novo_projeto.py docs/la-em-casa-epNN-falas.json` → id do projeto.
3. `python ferramentas/narrar_dialogo.py <id>` → cada fala com a voz do personagem; timeline com `quem`,
   `fala` (s de áudio) e `dur` (= fala + 0,18 s + pausa). Renarrar só algumas: `... <id> 3 7` (índices 0-based).
4. Montagem em `remotion/src/laemcasa/EpNN<Nome>.tsx` com o kit `remotion/src/laemcasa/Kit.tsx`:
   `Atores` (boca mexe sozinha em quem fala), sets `Sala3D`/`Quarto3D`/`Cozinha3D`/`Jogo3D` (+ `Mundo3D` = quintal),
   `Monitor3D`, `Legenda169` (cor da palavra = quem fala), `Selo`. Padrão do EP01: `estado(t)` por fala →
   `{local, cam, atores, objs}`; `FIM(k) = S[k] + fala` marca onde começa a gag da pausa.
5. Registrar em `remotion/src/Root.tsx` (`la-em-casa-epNN`, 1920x1080) e os Shorts verticais
   (`la-em-casa-epNN-short-N`, 1080x1920) a partir de trechos do episódio.
6. Conferir rascunho (`--scale=0.4 --muted`) + grade, renderizar e exportar em `exportacoes/la-em-casa/`.

Lição do piloto: o roteiro de ~270 palavras deu **2:33** (a estimativa de "620 palavras" estava errada).
Para 3–4 min, escrever ~380–450 palavras de fala + gags com `pausa`.

## Piloto — EP01 "A Mãe Admin" (~4 min, 16:9)

Ideia: expande o Short que mais deu certo (mãe dona do Roblox, 12 mil views). Davi dá admin pra mãe no servidor do
jogo dele "só por um segundo", e ela muda todas as regras. B-plot: Seu Jorge tenta fazer um churrasco "perfeito"
pra visita do Tio Nando. Marcas: o nome do jogo só na fala, nunca desenhado (o jogo é genérico, de blocos).

### Abertura antes da vinheta (0:00–0:15) — vira Short

- **DAVI** (no sofá, jogando): Pronto. Último nível. Só preciso de cinco minutos de silêncio.
- **DONA ROSA** (fora de quadro): DAVI! JÁ LAVOU A LOUÇA?
- **DAVI**: Quatro minutos.
- *(O chinelo dourado atravessa a sala em câmera lenta e acerta o controle. GAME OVER.)*
- **DAVI**: …Zero minutos.

### Vinheta (0:15–0:20)
*Família correndo para o sofá; o Tio Nando já está sentado no lugar de todo mundo, comendo pavê. "LÁ EM CASA".*

### Ato 1 — o problema (0:20–1:10)

- *(Quarto do Davi. Tela do jogo com o servidor dele cheio de jogadores.)*
- **DAVI**: Meu servidor tá bombando. Mil jogadores. Eu sou o dono.
- **DONA ROSA** (entrando): Que barulho é esse? Isso aí é o tal do jogo?
- **DAVI**: Mãe, é o MEU servidor. Aqui eu mando.
- **DONA ROSA**: Ah, é? Então me deixa ver como funciona.
- **DAVI**: Tá… vou te dar admin. Só por um segundo. Isso não tem como dar errado.
- *(A coroa sai da cabeça do Davi, voa e pousa na cabeça da Dona Rosa. Os olhos dela brilham.)*
- **DONA ROSA**: Hmmm. Interessante.
- *(Corte: cozinha. Seu Jorge de avental, segurando um espeto gigante.)*
- **SEU JORGE**: O Nando vem hoje. Vou fazer o churrasco perfeito. Calma que eu resolvo.
- *(A churrasqueira solta uma fumaça preta enorme.)*

### Ato 2 — piorando (1:10–2:40)

- *(No jogo, aparece um aviso gigante: NOVAS REGRAS DO SERVIDOR.)*
- **DONA ROSA**: Regra número um: o servidor fecha às dez da noite.
- **DAVI**: MÃE! Tem gente do Japão jogando!
- **DONA ROSA**: Então no Japão fecha às dez também.
- **DONA ROSA**: Regra dois: quem xingar no chat, vai lavar a louça. A louça daqui de casa.
- *(Fila de jogadores de blocos chegando na cozinha real, de avental, lavando pratos.)*
- **DAVI**: Mãe, isso nem é possível!
- **DONA ROSA**: No meu servidor é.
- **DONA ROSA**: Regra três: todo mundo de casaco. Tá frio.
- *(Mil jogadores de casaco e cachecol no deserto do jogo, suando.)*
- *(Campainha. Tio Nando entra.)*
- **TIO NANDO**: Cheguei! Ô Jorge, isso aí é pavê ou pacumê?
- **SEU JORGE**: É churrasco, Nando.
- **TIO NANDO**: Então é pra cumê!
- *(Silêncio. Um grilo canta. A Vó Cida dá uma risadinha de pena.)*
- **SEU JORGE**: Calma que eu resolvo… *(a picanha pega fogo)*
- **DAVI** (correndo até a sala): Vó! A mãe tomou meu servidor!
- **VÓ CIDA**: Ô, meu anjo. Deixa que a vó resolve.

### Ato 3 — o desastre e a virada (2:40–3:40)

- *(Vó Cida no computador, de óculos na ponta do nariz.)*
- **VÓ CIDA**: Como é que manda mensagem pra todo mundo?
- **DAVI**: Aperta ali, vó.
- *(No jogo, em letras gigantes: BOM DIA!!! 🌻🌻🌻 — e um áudio de 4 minutos.)*
- **DAVI**: Vó, você travou o servidor.
- *(Tudo congela: jogadores, chat, até a fumaça do churrasco de verdade.)*
- **DONA ROSA**: Quem travou o MEU servidor?!
- **VÓ CIDA**: Fui eu. E deixa o menino jogar.
- *(Confronto: mãe de coroa e chinelo × avó na cadeira de balanço. Barras de vida no topo.)*
- **DONA ROSA**: Mãe, ele tem lição pra fazer.
- **VÓ CIDA**: Deixa o menino!
- *(K.O. A coroa volta voando para a cabeça do Davi.)*
- **DAVI**: EU VOLTEI! Servidor aberto vinte e quatro horas!
- *(Mil jogadores comemoram… e todos saem do servidor ao mesmo tempo.)*
- **DAVI**: Ué. Cadê todo mundo?
- *(Tela: "1.000 JOGADORES FORAM COMER CHURRASCO NA CASA DO SEU JORGE".)*

### Final (3:40–4:00) — volta em loop para a abertura

- *(Quintal lotado de jogadores de blocos comendo. Seu Jorge, orgulhoso, de avental.)*
- **SEU JORGE**: Eu falei que resolvia.
- **TIO NANDO**: Jorge… isso aqui é pavê ou pacumê?
- **TODOS**: É PRA CUMÊ!
- *(Todo mundo ri pela primeira vez da piada. O Tio Nando chora de emoção.)*
- **DONA ROSA**: Ótimo. Agora quem vai lavar essa louça?
- *(Mil jogadores somem num poof. Só sobra o Davi, com uma montanha de pratos.)*
- **DAVI**: …Isso não tem como dar errado.
- *(O chinelo dourado vem na câmera — corta para o começo do episódio.)*

Tamanho: ~620 palavras de fala, ~3.400 caracteres (cabe na cota da ElevenLabs), ~3:45–4:00 de episódio.

### Shorts que saem do piloto (~35 s cada, verticais)
1. **Abertura do chinelo** (0:00–0:15) + "novas regras" → "E se a sua MÃE virasse ADMIN do seu jogo?"
2. **"Pavê ou pacumê?"** no churrasco → "Todo TIO num churrasco 😂"
3. **Vó Cida trava o servidor** com o "BOM DIA!!!" e o confronto mãe × avó → "Quando a VÓ entra no jogo 😂"
4. **Final do quintal + louça** → loop para o chinelo.

## Próximos episódios (ideias)
- **EP02 "Natal na casa da Vó"** — PRODUZIDO (01/12/2026): `docs/la-em-casa-ep02-falas.json` (45 falas, 3:08), `remotion/src/laemcasa/Ep02NatalVo.tsx`, comps `la-em-casa-ep02` + `la-em-casa-ep02-short-1..4`. Lições: na mesa da ceia os closes precisam ser ALTOS (câmera ~5,9, fov 34) para passar por cima dos gorros; o kit ganhou `Geladeira3D`, `CorteVertical`/`duracaoCorte` (Shorts genéricos) e `extra` nos atores (noel, gorro, disfarce).
- **EP03 "Sem internet"** — PRODUZIDO (04/12/2026), **1º episódio no padrão novo (modelo Skylox)**: `docs/la-em-casa-ep03-falas.json` (48 falas, 3:12),
  `remotion/src/laemcasa/Ep03SemInternet.tsx`, comps `la-em-casa-ep03` + `la-em-casa-ep03-short-1..4`, entrega em `exportacoes/la-em-casa/`.
  Padrão novo no 16:9: close no rosto no quadro 0 com `exprSeq` (cara nova a cada ~0,7 s), `VIVO` nas luzes, `Chave3D` em y 690 / tam 120
  (vertical: 1060 / 140) filtrada onde há faixa e com `dur: 1.6`, recurso fixo de tela (relógio do dia + barrinhas de Wi-Fi no canto direito),
  virada "E aí…" (narrador, montagem da tarde) aos ~80%, final carinhoso (ninguém olha a internet voltar) e loop (a última fala repete a primeira, mesmo close).
  O kit ganhou `suor`/`lagrimas`/`bochecha` no `Ator`. Lições: quem mexe num objeto na parede fica ATRÁS dele, de frente para a câmera
  (o pai de costas para o roteador não funcionava); em corrida lateral a câmera vai à FRENTE de quem corre; closes em grupo precisam de 1,5+ de folga lateral.
- **EP04 "O dia que o pai foi o chefe"** — Dona Rosa viaja e Seu Jorge "resolve" a casa sozinho.
- **EP05 "O chinelo sumiu"** — mistério: quem pegou o chinelo dourado? A casa entra em caos sem ele.
