---
name: imagina-so
description: Gera um Short do canal Imagina Só (@imaginasoh) — "Imagina só se…/E se…" em 3D de bloco (bonecos de cubo com contorno, câmera dinâmica, gancho no 1º segundo, loop) com a família fixa do canal (mãe, pai, filho, avó) no VSCreatorApp — roteiro viral, narração ElevenLabs, montagem Remotion + three.js e texto do YouTube com SEO. Use quando o usuário chamar /imagina-so ou pedir um Short do Imagina Só / "estilo bloco 3D" passando um tema ("e se a sua força dobrasse a cada dia").
argument-hint: "<tema: 'e se…' ou situação hipotética>"
---

# Short Imagina Só (3D de bloco)

Projeto: `D:/Nova pasta/VSCreatorApp`. Responder em português. Pedido do usuário: **$ARGUMENTS**

Leia o `AGENTS.md`. Não altere os outros estilos (Dev Sobrevivente, RPG Code, Pixelândia, Refúgio 13).
Nunca recrie peça que já existe: confira a lista do kit abaixo antes de desenhar objeto ou personagem.

## Vídeos produzidos (referências de código)

| # | Tema | Arquivo (`remotion/src/imaginaso/`) | Comp | Formato | Use como base para |
|---|---|---|---|---|---|
| 01 | Mãe personagem de RPG | `MaeRpg3D.tsx` | `imagina-so-01-3d` | família, 1.15x, ~39 s | habilidades/poderes, luta lateral, laser, gelo |
| 02 | Mãe dona do Roblox | `MaeDona3D.tsx` | `imagina-so-02-3d` | família, 1.15x, ~34 s | regras/punições, chat 2D, virada com céu vermelho |
| 03 | Pai deu 10 mil Robux | `PaiRobux3D.tsx` | `imagina-so-03-3d` | história longa, **1.0x**, ~53 s | sequência longa, placar, fila de figurantes, noite no sofá |
| 04 | Velocidade dobra a cada dia | `Velocidade3D.tsx` | `imagina-so-04-3d` | **escalada DIA N**, 1.15x, ~49 s | HUD dia + medidor, rua que corre, céu, espaço |
| 05 | Avó controla o Roblox | `Avo3D.tsx` | `imagina-so-05-3d` | família, 1.15x, ~41 s | família inteira, batalha mãe × avó, TV, "jogo travado" |
| 06 | QI dobra todo dia | `QI3D.tsx` | `imagina-so-06-3d` | **escalada DIA N**, 1.15x, ~41 s | HUD de QI, lousa, robô, cachorro, portal, mãe acha o controle |
| 07 | QI infinito | `QIInfinito3D.tsx` | `imagina-so-07-3d` | família, 1.15x, ~36 s | robô escrevendo, spray de chocolate, pausa do tempo, foguete de papelão, clone perfeito |
| 08 | Mentiras viram realidade | `Mentiras3D.tsx` | `imagina-so-08-3d` | família, 1.15x, ~37 s | cachorro engole mochila, escola some, chuva de dinheiro, dinossauro rompe piscina, mãe gigante e limpeza |
| 09 | Mãe monstro de 99 Noites | `MaeFlorestaGameplay3D.tsx` | `imagina-so-09-3d` | gameplay, 1.15x, ~38 s | inventário, combustível, zona segura, mãe sopra fogueira e pai recusa resgate |
| 10 | Mãe motorista de Uber (v2) | `MaeUber3D.tsx` | `imagina-so-10-3d` | família, **1.05x**, ~38 s | 1º da série "Se a sua mãe fosse…"; **referência de comédia visual**: freada amassa, derrete/congela, barba de espera, cavalo de pau visto de cima, carro pulando no grave, estátua com passarinho, tribunal |
| 11 | E se a internet acabasse | `Internet3D.tsx` | `imagina-so-11-3d` | família, 1.05x, ~42 s | falando com quem assiste; Wi-Fi que quebra, roteador com contador, pai no telhado, vampiro no sol, avó de 40 min + estátua, jornal, mãe desmaia; callback 47× → 48× |
| 12 | E se os dinossauros não fossem extintos | `Dinos3D.tsx` | `imagina-so-12-3d` | família, 1.05x, ~42 s | T-rex na câmera (loop), asteroide no espaço, ônibus de pescoço comprido, raptor no sofá, T-rex rouba a picanha, fuga na escola, pterodátilo, T-rex obedece a mãe |
| 13 | E se a sua MÃE jogasse Roblox | `MaeJoga3D.tsx` | `imagina-so-13-3d` | formato B, 1.0x, ~32 s, 9 falas, **sem CTA, loop** | controle de cabeça pra baixo, boneco cai do mapa 3×, chat em MAIÚSCULAS, almoço do servidor, vestido + bolsa fugindo de zumbi, modo pro, placar 99×0, estátuas, 03:47, você manda ela dormir |
| 14 | Mãe professora V4 — roteiro do usuário | `MaeProfessoraV4.tsx` | `imagina-so-14-v4-3d` | ~38 s, 18 cenas, narrado | CHEAT na escola, EU MORO LÁ, prova surpresa, filho favorito e mora com a professora |
| 15 | Superpoderes com defeito | `PoderesDefeito3D.tsx` | `imagina-so-15-3d` | ~35 s, 11 cenas, narrado | invisibilidade com roupa, mochila no banheiro, pensamentos musicais, força quebra mesa, vendedor invisível |
| 16 | Dez segundos no futuro | `Futuro3D.tsx` | `imagina-so-16-3d` | ~34 s, 12 cenas, narrado | visões ciano, bola derruba suco, fuga para prova e desculpa antes da ligação |
| 17 | Lag na vida real | `LagNarrado3D.tsx` | `imagina-so-17-3d` | ~33 s, 11 cenas, narrado, SEM CTA | atrasos físicos e de voz, reiniciar devolve à segunda-feira, loop visual |
| 18 | E se o Natal fosse todo dia | `Natal3D.tsx` | `imagina-so-18-3d` | mãe no controle, 1.05x, ~32 s, **sem CTA, loop** | piada do pisca-pisca na fala 1; árvore que se monta, torre de presentes, louça ×365, meia por dia, pai Noel derretendo, panetone infinito, foto 300× com alguém piscando, mãe cancela o Natal |
| 19 | E se você virasse o Papai Noel | `PapaiNoel3D.tsx` | `imagina-so-19-3d` | formato A, 1.05x, ~36 s, **sem CTA, loop** | trenó no telhado, renas, lista de 2 bilhões, entalado no ar-condicionado, derrete a 38 °C, cachorro, carta, bateria 0%, dorme no trenó |
| 20 | Amigo secreto da família | `AmigoSecreto3D.tsx` | `imagina-so-20-3d` | família na ceia, 1.0x, ~35 s, **sem CTA, loop** | tirou o próprio nome, tio do pavê, avó entrega, meia repetida, primo, papel de 50, vale-abraço |
| 21 | Presente que realiza tudo que você fala | `PresenteMagico3D.tsx` | `imagina-so-21-3d` | formato A, 1.1x, ~36 s, **sem CTA, loop** | chuva de panetone, casa vira iglu, tio vira pavê, família some e volta |
| 22 | E se a sua VÓ fosse dona do TikTok | `VoTikTok3D.tsx` | `imagina-so-22-3d` | formato B com a **vó** no controle, 1.0x, ~35 s, **sem CTA, loop** | sala do kit `laemcasa/Kit.tsx` (`Sala3D`, `Atores`), trono + celular gigante na parede, BOM DIA com girassóis (abre e fecha o loop), bolos caindo, piscina na sala, live às 5h, chuva de "Amém", marmita na cara, áudio de 4:00, tudo congela |
| 23 | E se você pudesse PARAR O TEMPO | `PararTempo3D.tsx` | `imagina-so-23-3d` | padrão novo (Skylox), 1.05x, ~47 s, arco com virada, **sem CTA, loop** | selo fixo "⏸ TEMPO PARADO" (azul/verde/vermelho), filtro frio + onda de choque no estalo, `Congelados` (pai estátua `pedra` na churrasqueira, vizinhos no ar, pássaro e bola parados), chinelo dourado vindo na câmera, `Sala3D`+`Sofa3D` com xícara, calendário 2D de ⏸, montagem louça/roupa/cochilo (Zzz), lupa, "REGRA Nº 1", pai pisca e anda = loop |
| 24 | E se a sua MÃE te desse só 10 SEGUNDOS de CELULAR | `CelularDez3D.tsx` | `imagina-so-24-3d` | **1º no padrão novo (Skylox)**, 1.05x, ~45 s, **sem CTA, loop** | contador na tela o vídeo todo (`Contador`, vermelho no 4, verde no +10), cartão "SEGUNDO N", close no rosto com `exprSeq`, `Chave3D`, `VIVO`, quarto do `laemcasa/Kit.tsx` (`Quarto3D`), chefão de jogo (figurante `esc 2.4`), `Pizza3D` voando pela janela, multidão de figurantes, tela 2D do celular com botão "+10 SEGUNDOS", mãe voando em câmera lenta, pilhas de pratos |
| 36 | E se você pudesse VOAR | `VoarFeliz3D.tsx` | `imagina-so-36-3d` | formato A, 1.05x, ~38 s, **sem CTA, loop** | medidor fixo "🎈 ALTURA", teto no `QuartoVivo3D`, estoura o telhado, afunda na prova, nuvens + passarinho, avião, espaço, cratera no churrasco, de cabeça na pia |
| 37 | E se você NUNCA parasse de jogar | `NuncaParar3D.tsx` | `imagina-so-37-3d` | tema genérico do Skylox, 1.05x, ~33 s, **sem CTA, loop** | contador DIA N, sofá de frente com luz da TV, 47× almoço, teia + ninho, barba, mudança, zerou/parte 2, apagão, derrete no sol |
| 38 | E se a sua MÃE fosse a dona do YouTube | `MaeYoutube3D.tsx` | `imagina-so-38-3d` | formato B, 1.05x, ~32 s, **sem CTA, loop** | tela de player genérica (2D, sem logo) fixa no alto + reação 3D embaixo: anúncio 5 min "vai tomar banho", pular → arrumar o quarto, 22h já pra cama, curtir com cadeado → louça, comentário dela em todo vídeo, 1 visualização = mãe, deslike + cabelo bagunçado |
| 38 v2 | Mãe dona do YouTube (diálogo) | `MaeYoutubeV2.tsx` | `imagina-so-38-v2-3d` | roteiro vivo, narrador + voz da mãe, 1.1x, ~37 s, linha "Comenta banho" antes do loop | mesma cena da v1; boca da mãe nas falas dela, etiqueta "👑 MÃE" acima da legenda, cartão "💬 COMENTA: BANHO" |
| 39 | E se a sua MÃE te OBRIGASSE a jogar videogame? | `MaeObrigaJogar3D.tsx` | `imagina-so-39-3d` | formato B invertido (pesquisa 09/12: concorrente 92 mil com "mãe te obrigasse a jogar"), diálogo, ~36 s, "Comenta controle" + loop | sofá + videogame genérico; livro voa e vira controle; placa "REGRAS DA CASA" vira ao contrário; 5:00:00 obrigatórias; DIA 3 dedo no limite; castigo +2h de jogo; virada: mãe de óculos zera em 10 min |
| 40 | E se você visse a BARRA DE VIDA do seu PAI? | `PaiBarraVida3D.tsx` | `imagina-so-40-3d` | 1º do PAI no roteiro vivo (concorrente 11 mil com "pai tivesse barra de vida"), diálogo pai + mãe + narrador, ~34 s, "Comenta café" + loop | HUD 2D "❤️ PAI" fixo (cai/sobe com "−10%"/"+40% ☕"): dedinho, peça de brinquedo, "foi você, né?", café, cochilo, virada: mãe com a fatura "a gente precisa conversar" → 1% e pai vira estátua (`pedra`) |
| 41 | E se você tivesse o THE WORLD do DIO na vida real? | `TheWorld3D.tsx` | `imagina-so-41-3d` | formato A, diálogo mãe + Davi + pai, ~36 s, "Comenta pare" + loop; nomes do anime SÓ na fala/título (nada de personagem/espírito desenhado, sem bordões) | tempo parado = filtro CSS no canvas (inverte 0,25 s → cinza) + onda dourada 2D, `tMundo(t)` congela o mundo e só você se mexe; contador ⏱ 5s → 9s, DIA 1 cola (nome do colega), DIA 2 fila (até o diretor), virada: chinelo devolvido acerta o pai "PLOFT!" |
| 42 | E se você tivesse o INFINITO do Gojo na vida real? | `InfinitoGojo3D.tsx` | `imagina-so-42-3d` | 1º no formato Quase Possível: ~2:25, 29 falas (narrador + tio/mãe/vó), rival Caio Canhão, apelido "Peneira", aposta R$50, venda do Paraguai do tio, testes (chinelo/abraço da vó/garfo), treino, revanche no interclasse, rodapé "Pena que…" + pergunta (sem loop) | poder = bolha azul genérica (`Bolha`, `LIGADA` em intervalos, `vem()` para objeto na borda por bissecção); `Quadra3D` própria (gol, linhas, arquibancada com torcida); `CARDS` genérico 2D (placar, R$, apelido, selos); close de personagem atrás de outro bloqueia a câmera: tirar figurante ou abrir o plano |
| 43 | E se a sua MÃE fosse a sua DUPLA na final? | `MaeDupla3D.tsx` | `imagina-so-43-3d` | 1º no esqueleto pergunta→problema→resposta: fala 1 = final hoje 8 da noite + só sobrou a mãe; "só que" por rodada (parede, microfone aberto, pausar online); virada você cai 1×1; resposta na fala 11 (campeões); "Comenta chinelo" + loop; ~49 s | tela do jogo genérica em 2D (`TelaJogo`, bonecos de bloco em div, HUD de rodada, mira, chinelo voando); quando a tela 2D ocupa o topo, câmera `BAIXO` (alvo acima das cabeças) põe os personagens embaixo dela; chat 2D rindo |
| 44 | E se a sua VÓ nunca parasse de te dar COMIDA? | `VoComida3D.tsx` | `imagina-so-44-3d` | esqueleto: fala 1 = 3 dias na vó + mãe busca domingo + missão caber na calça; "só que" por dia (lanche 7h10, samambaia gordinha, pudim na cama); domingo calça não fecha, botão voa; resposta: calça 2 números maior; "Comenta pudim" + loop; diálogo vó; ~52 s | você engorda a cada dia (`largura(t)` no `amassa` [w,1,w]) + medidor 2D "👖 CALÇA"; `Pudim3D`/`Calca3D` locais; em close de personagem, objeto na mão vai baixo e de lado (senão cobre o rosto) |
| 45 | 10 segundos de Roblox | `RobloxDez3D.tsx` | `imagina-so-45-3d` | 1º com a regra de views (fórmula do #24): contador no canto 10→0, 9 mansão + meteoro, 7 milhão de Robux gasto num chapéu, 5 o mais forte + servidor inteiro, 3 nº 1; "E aí…" mãe desce do céu com coroa "MÃE · ADMIN", "banido!" você voa, banho; "comenta banido"; loop. Mundo do jogo de blocos genérico, sem logo |
| 46 | Controlar o clima | `ClimaControle3D.tsx` | `imagina-so-46-3d` | em CONVERSA (você x mãe): controle de 4 botões; neve só no quarto (monte na cabeça), chuva só na mochila (caderno), vento leva só o seu tênis pela janela, tempestade (véu escuro + raios); "E aí…" a mãe pega o controle: sol e "PROVA ÀS 7!". HUD com clima atual + "📝 PROVA 7H", legenda rosa na fala da mãe |
| 47 | Natal sem grana | `NatalSemGrana3D.tsx` | `imagina-so-47-3d` | 1º em CONVERSA (Davi x pai): R$ 0 + 3 h pro Natal; Noel de shopping paga 1 bala (puxam a barba), cachorro come o pudim da vó, rifa da TV entrega só a caixa; a caixa vira foguete e castelo. Relógio 21:00→00:00 e carteira no canto, legenda com cor de quem fala. Estrutura de especial de Natal de sitcom (só o esqueleto) |

MP4 e texto do YouTube de cada um em `exportacoes/imagina-so/` (`imagina-so-NN-*.mp4`, `imagina-so-NN-youtube.txt`).
Os EP07 a EP12 estão exportados e narrados; publicação confirmada no Studio em 27/11/2026. Do #10 vale a **v2** (`imagina-so-10-mae-motorista-uber-3d-v2.mp4`). Próximo número livre: **18**. #13 continua reservado e aguardando créditos. #14 V4 está narrado e exportado com o roteiro integral do usuário.

**#13 feito e exportado (30/11/2026)** — `exportacoes/imagina-so/imagina-so-13-mae-jogando-roblox-3d.mp4` (32,1 s, sem CTA, loop) e `imagina-so-13-youtube.txt` (com comentário fixado sugerido).

**Natal (dezembro de 2026):** prontos #18 (Natal todo dia), #19 (Papai Noel), #20 (amigo secreto) e #21 (presente mágico); publicar até ~20/12. Próximo número: **23** (#22 vó dona do TikTok feito em 01/12/2026: teste da vó no formato B; comparar views com os de mãe). **#18 Natal feito e exportado (30/11/2026)** — `exportacoes/imagina-so/imagina-so-18-natal-todo-dia-3d.mp4` (32,2 s, sem a pergunta final, em loop) e `imagina-so-18-youtube.txt`. Publicar em dezembro. Ideia de reserva para depois do #13: "E se a sua MÃE fosse a DIRETORA da escola?" (busca real "se minha mãe fosse a diretora"; abertura com o nome completo no alto-falante).

O EP09 revisado está narrado e exportado em `exportacoes/imagina-so/imagina-so-09-mae-99-noites-3d.mp4`. Projeto: `projetos/imagina-so-09-mae-monstro-da-floresta-mwutrfij`. Fonte ATIVA: `remotion/src/imaginaso/MaeFlorestaGameplay3D.tsx`; timeline real `timeline.json`. A versão antiga `MaeFloresta3D.tsx` não é a composição ativa. Publicação pendente; próximo episódio 13.

O usuário vai comparar a retenção do #03 (53 s) com os de ~40 s; até haver dado, prefira ~40 s.

**#14 V4 — final narrada** (27/11/2026): roteiro integral preservado em projetos/imagina-so-14-mae-professora-mwyy61os/roteiro.md. Fonte MaeProfessoraV4.tsx; comp imagina-so-14-v4-3d. Entrega exportacoes/imagina-so/imagina-so-14-mae-professora-3d-v4.mp4 (~38 s, Full HD). Mesma ElevenLabs, áudio real em 18 WAVs. Não renarrar. V1–V3 preservadas e substituídas; publicação pendente.

**#15 narrado e exportado** (27/11/2026): projeto projetos/imagina-so-15-superpoderes-com-defeito-mwz2iaro. Entrega exportacoes/imagina-so/imagina-so-15-superpoderes-com-defeito-3d.mp4. 35.44 s, Full HD, 11 cenas. Visual aprovado; mesma ElevenLabs em 1 bloco. Fonte PoderesDefeito3D.tsx, comp imagina-so-15-3d. Não renarrar. Usuário informou já utilizado; não refazer. Tema além de mãe; kit UniformeVazio3D, Pote3D, VasoSanitario3D e Mesa3D com quebra opcional.

**#16 narrado e exportado** (27/11/2026): projeto projetos/imagina-so-16-dez-segundos-no-futuro-mwz8r8v9. Entrega exportacoes/imagina-so/imagina-so-16-dez-segundos-no-futuro-3d.mp4. 33.88 s, Full HD, 12 cenas. Visual aprovado, mesma ElevenLabs em 1 bloco. Fonte Futuro3D.tsx, comp imagina-so-16-3d; áudio real em timeline.json. Pausa 0.65 s após a cena 11 para telefone e reação. Não renarrar. YouTube privado confirmado: https://studio.youtube.com/video/QefOmearoy8/edit; não reenviar. Próximo número livre 18. EP15 já utilizado e preservado.

**#17 narrado e exportado** (27/11/2026): projeto projetos/imagina-so-17-lag-na-vida-real-mwza4wli. Entrega exportacoes/imagina-so/imagina-so-17-lag-na-vida-real-3d.mp4. 32.75 s, Full HD, 11 cenas. Fonte LagNarrado3D.tsx, comp imagina-so-17-3d. Mesma voz ElevenLabs em 1 bloco, timeline real. Não renarrar. Final sem CTA e emenda visual. Publicação pendente; próximo livre 18. Prévia preservada.

## Série "Se a sua mãe fosse…"

Buscas reais no autocompletar: "se minha mãe fosse uber" (feito no #10), "…professora", "…psicóloga", "…policial", "…médica", "…caixa de supermercado". Um episódio por profissão, ~35 s, mãe com o adereço da profissão, regras de mãe aplicadas ao trabalho, virada no fim e pergunta de nota/relato. Interior de carro: câmera pelo para-brisa (`pos [7, 2.7, 0.3]`, alvo `[0, 2.2, 0]`) mostra mãe e filho de frente.

## Atualização solicitada em 27/11/2026

- **Final na piada, SEM pergunta nem CTA — o vídeo termina em LOOP. Regra fixa do usuário (30/11/2026):** na hora do "comenta aí" ou da pergunta final o público passa o vídeo e a retenção cai. Depois da última piada, ~1 s voltando ao mesmo quadro da abertura (câmera, personagens e estado iguais) e corta; referência `Natal3D.tsx` (`LOOP0`). Se ficar abaixo de 32 s, estique a reação final antes do corte. Histórico: começou como teste no EP17; não acrescentar pergunta para comentários, inscrição, curtida ou despedida depois do desfecho. Encerrar na última piada e preparar emenda visual para o início. Interação pode ficar na descrição/comentário fixado. É hipótese de retenção a avaliar, sem garantia de alcance. Esta atualização substitui a regra antiga de terminar sempre com pergunta + “Comenta aí!”.

## Formato definido pela análise de 30/11/2026 (vale para todo vídeo novo)

Detalhes e números em `docs/imagina-so-analise-2026-11-30.md`. Resumo:
- **Duração 33–38 s (alvo 35).** Os 4 vídeos acima de 6 mil views têm 34–38 s; os de 49–53 s ficaram no meio/baixo.
- **Dois formatos, alternando:**
  - **A — "Você com um poder que dá errado", começando NO MEIO da ação** (10 s no futuro: 10,3 mil; superpoderes com defeito: 6,7 mil).
    1ª frase já com o poder e a primeira falha ("Você acordou… e já…").
  - **B — "Mãe no controle de um universo conhecido"** (mãe dona do Roblox: 12 mil; mãe motorista de Uber: 6,3 mil).
  - Evitar pai/avó como protagonista e temas abstratos (internet, mentiras): ficaram em ~1,3–1,9 mil.
- **Abertura:** a 1ª frase já é a 1ª piada; o "E se…" fica no título.
- **Sem cena de pergunta / "Comenta aí" no fim — final em LOOP.** Para comentários, um **desafio específico** (estilo
  "Inventa um poder… quem responder escolhe o defeito", que gerou 78 comentários) vai no **comentário fixado e na descrição**.
- **Título curto**, 1–2 palavras em MAIÚSCULAS + emoji + #shorts (título longo com nome de jogo entre parênteses rendeu pouco).

## Padrão de vídeo novo — modelo Skylox (04/12/2026, vale para TODO vídeo a partir do #23)

Comparação com o canal @SkyloxStory (3,6 mi no top; curtida/view 2–3× a nossa). Análise completa, números e grades em
`docs/imagina-so-modelo-skylox.md`. Mantém o NOSSO visual (3D de bloco, família fixa); muda abertura, rosto, cor, legenda e arco.

1. **Quadro 0 = close no rosto** do protagonista em expressão extrema (`closeRosto(pos, { rotY })` → `<Camera {...} />`),
   fundo simples. Nada de plano aberto com personagem pequeno abrindo o vídeo.
2. **3–4 mudanças nos primeiros 3 s**: expressão a cada ~0,7 s (`exprSeq(t, [[0,"furiosa"],[0.7,"choque"],[1.4,"maniaca"]])`),
   zoom/corte, objeto entrando. Plano parado > 1,5 s na abertura é proibido.
3. **Rosto expressivo em toda fala**: use as expressões novas do `Boneco3D` (`choque`, `maniaca`, `furiosa`, `chorando`,
   `tonta`, `estrabica`, `desconfiada`, `apaixonada`, `orgulhosa`) + `suor`, `lagrimas`, `bochecha` (0..1).
   Folha de referência: comp `imagina-so-expressoes` (quadro 10 = grade; 90+ = close com exprSeq).
   As 4 antigas (`feliz/brava/medo/sono`) continuam iguais para não mudar vídeos prontos.
4. **Paleta viva** (`VIVO` em `Bloco3D.tsx`): `VIVO.ceu` no fundo, luzes `VIVO.luz`; personagem em cor que contraste.
   Evitar entardecer bege/marrom; noite só se a história pedir (`VIVO.ceuRoxo` = noite clara).
5. **Palavra-chave gigante** no meio: `<Chave3D chaves={chavesAuto(F)} />` (ou lista à mão com `W(k, "palavra")`),
   e a legenda de leitura menor embaixo: `<Legenda3D fala={F} fim={DUR} escala={0.72} />`. Sem banner repetindo a fala.
6. **Arco com virada**: regra/poder → subida (cada cena maior) → **"E aí…" aos ~85%** (revelação que muda o sentido)
   → desfecho que **reinicia** (loop). Não é lista de piadas soltas.
7. **Final com vitória ou ternura** de vez em quando (a mãe ensina, ganha por você, vocês dois juntos), não só bronca.
8. **Duração**: alternar 33–38 s (padrão) com **teste de 45–50 s quando houver arco**; comparar no Studio.
9. **Título**: `E se + PESSOA/COISA EM MAIÚSCULAS + emoji + #shorts`. Descrição: "🔁 Comenta LOOP se assistiu mais de uma vez" +
   desafio específico (só na descrição/comentário fixado).

**#23 "E se você pudesse PARAR O TEMPO? ⏸️"** — 1º no padrão novo, teste de ~45 s com arco. Roteiro em
`docs/imagina-so-roteiro-23-parar-o-tempo.json` (13 cenas: mãe imune ao tempo parado → virada "ela parava o tempo todo dia"
→ ensina o truque → regra "nunca contar pro seu pai" → o pai pisca e continua andando = loop com a cena 1).
**Feito e exportado (04/12/2026)**: projeto `projetos/imagina-so-23-parar-o-tempo-mx8wm6ji` (voz clonada + `eleven_v4`, 48 s → 47 s a 1.05x),
`exportacoes/imagina-so/imagina-so-23-parar-o-tempo-3d.mp4` + `imagina-so-23-youtube.txt`. Abertura: close no filho `desconfiada→maniaca→orgulhosa→choque` estalando os dedos.

**#24 "E se a sua MÃE te desse só 10 SEGUNDOS de CELULAR? ⏰"** — versão nossa da estrutura do vídeo mais visto do Skylox
(3,6 mi): contador na tela o vídeo todo, cada "segundo" uma conquista mais absurda, mãe volta no "Quatro…", botão "+10 segundos",
preço = lavar a louça por 10 anos, "de novo não!" → contador volta a 0:10 (loop). Roteiro `docs/imagina-so-roteiro-24-10-segundos-celular.json`;
plano visual cena a cena e o vídeo de referência destrinchado em `docs/imagina-so-modelo-skylox.md`.
**Feito e exportado (04/12/2026)**: projeto `projetos/imagina-so-24-10-segundos-de-celular-mx8vo62t`, voz clonada "Luciano Original" + `eleven_v4`,
`exportacoes/imagina-so/imagina-so-24-10-segundos-celular-3d.mp4` + `imagina-so-24-youtube.txt`. Próximo número livre: **25** → ver #25.
**#25 "E se você ganhasse R$ 1 cada vez que PISCASSE? 👁️💰"** — contador de dinheiro fixo no topo (vira 💰 + 🐷 poupança na
regra da mãe), "+R$ 1" a cada piscada, olho uva-passa, dias sem dormir, virada "E aí… a mãe sentou do seu lado" (cobertor + cafuné,
céu rosa), dorme 12 h e acorda com meio milhão guardado; loop: abre o olho e pisca → R$ 0. Fonte `RealPiscada3D.tsx`, comp `imagina-so-25-3d`,
roteiro `docs/imagina-so-roteiro-25-real-por-piscada.json`, projeto `projetos/imagina-so-25-1-real-por-piscada-mx98qo0q`.
**Feito e exportado (04/12/2026)**: `exportacoes/imagina-so/imagina-so-25-real-por-piscada-3d.mp4` (46,1 s) + `imagina-so-25-youtube.txt`.
Lição: popups "+R$" ficam abaixo do rosto (top ≥ 760); contador com `whiteSpace: nowrap`. Próximo número livre: **26** → ver #26.
**#26 "E se o seu MELHOR AMIGO se mudasse pra longe? 💔"** — 1º episódio de coração (versão nossa do "Best friend quit", 1,7 mi).
Contador fixo "📍 LÉO: 500 km" (499,99 km no aviãozinho, 499,8 km na esquina, 💔 vermelho no dia 10, ❤️ 0 km na chamada, 10 m no caminhão),
cartões DIA 1/2/10, telefone de lata + rolo de barbante, pai estica até a esquina, pombo da vó volta com fome, virada "E aí…" com o
tablet da mãe (Léo DENTRO da tela: boneco atrás de moldura vazada, `Tablet leo`), loop: caminhão de mudança na casa do lado.
Léo = `filho` com camisa verde e boné laranja (`LEO_ROUPA`). Fonte `MelhorAmigo3D.tsx`, comp `imagina-so-26-3d`, projeto
`projetos/imagina-so-26-melhor-amigo-se-mudou-mx9ahl7d`. **Feito e exportado (04/12/2026)**: `exportacoes/imagina-so/imagina-so-26-melhor-amigo-3d.mp4`
(42,3 s) + `imagina-so-26-youtube.txt`. Lição: plano por cima do ombro para uma tela — câmera alta e de lado, ninguém entre a câmera e a tela.
Próximo número livre: **27** → ver #27.
**#27 "E se o seu CACHORRO engolisse a sua MÃE? 🐶😱"** — versão nossa do "Pet swallowed your mom" (803 mil). O Bolinha engole a mãe
e manda na casa com a voz dela: medidor fixo "🏠 ARRUMAÇÃO" (barra 0% → 100%), faxina na barriga (bolhas), só brócolis, bom dia
pro carteiro, desliga a TV com a pata, pai na louça, virada "E aí, de noite…" (saudade do abraço), cócegas com pena → ATCHIM, mãe voa
e abraça o filho; loop: o Bolinha olha pra ela e abre a boca. Cachorro próprio do episódio `Bolinha` (barriga 0..1, boca, brava,
dorme, pata, treme; escala 1.8) em `CachorroMae3D.tsx`, comp `imagina-so-27-3d`, projeto `projetos/imagina-so-27-cachorro-engoliu-a-mae-mx9cwnnh`.
**Feito e exportado (04/12/2026)**: `exportacoes/imagina-so/imagina-so-27-cachorro-engoliu-mae-3d.mp4` (42,8 s) + `imagina-so-27-youtube.txt`.
Lição: cachorro na escala 1.8 pede close com distância ≥ 4,2 (`closeDog`) e planos abertos a ~10 de distância. Próximo número livre: **28** → ver #28.
**#28 "E se tudo que você DESENHASSE virasse REAL? ✏️"** — tema próprio (fora da lista do Skylox), padrão novo. Contador fixo
"✏️ DESENHOS VIVOS: n" (amarelo; ⚠️ vermelho no dragão; 0 depois da borracha; ❤️ 1 na família), desenhos com contorno grosso
(`G = 0.07`, cara de giz): sorvete pulando do papel, skate com foguete na rua (`Rua3D` com desloc), carro de 3 rodas mancando,
gato quadrado da vó, dragão de giz sem coleira (voa, come o bolo, queima a cortina, senta no sofá do pai), virada "E aí…" com a mãe
pegando o lápis (borracha gigante passa e apaga), família inteira no sofá (`Sofa3D` esc 1.3) e loop: você pega o lápis de novo.
Fonte `DesenhoReal3D.tsx`, comp `imagina-so-28-3d`, projeto `projetos/imagina-so-28-desenho-vira-real-mxd46c39`.
**Feito e exportado (07/12/2026)**: `exportacoes/imagina-so/imagina-so-28-desenho-real-3d.mp4` (39,8 s) + `imagina-so-28-youtube.txt`.
Lição: close da mãe com coroa precisa de câmera própria (alvo y 2.5, dist ≥ 5), o `closeRosto` corta a coroa. Próximo número livre: **29** → ver #29/#30.
**#29 "E se o ANO NOVO fosse na SUA casa? 🎆"** — EM ANDAMENTO (07/12/2026): narrado (projeto `projetos/imagina-so-29-ano-novo-na-sua-casa-mxd4lpv2`),
montado em `AnoNovo3D.tsx` (comp `imagina-so-29-3d`), rascunho renderizado e ainda NÃO revisado nem exportado. Painéis "👥 convidados" (4 → 400)
+ relógio (23:50 → 00:00), multidão barata `Gente`/`Multidao`, contagem gigante 10-9-8. Publicar 28–31/12. Cuidado: `W(10, "novo", 1)`
(o 1º "novo" é o de "Ano Novo").
**#30 "Um da sua família é um IMPOSTOR 🤖 — você descobre quem?"** — 1º formato MISTÉRIO (curiosidade + comentário). Cada fala deixa um
suspeito (mãe sorriu na segunda, pai pediu brócolis, vó não piscou, você acordou antes do despertador); a impostora é a VÓ, com pistas
só visuais (olhos vermelhos por 2 quadros no café e no último quadro, fumaça na orelha, silhueta de coque à noite, cabo rosa do tricô na
tomada, parafuso na cadeira de balanço). Painel fixo dos 4 suspeitos (ficam vermelhos ⚠️), selo SUSPEITO, cartão "❓" de 0,5 s no loop.
Resposta só no comentário fixado do dia seguinte (texto pronto no txt). Fonte `Impostor3D.tsx`, comp `imagina-so-30-3d`, projeto
`projetos/imagina-so-30-impostor-na-familia-mxd4tl7q`. **Feito e exportado (07/12/2026)**: `exportacoes/imagina-so/imagina-so-30-impostor-3d.mp4`
(30,4 s) + `imagina-so-30-youtube.txt`. Se render bem: parte 2 "O impostor voltou… e agora são 2". Próximo número livre: **31** → ver #31.
**#31 "Qual PORTA você abriria? 🚪 1, 2 ou 3"** — formato ESCOLHA + MISTÉRIO. Porta 1 = piscina de chocolate (amargo, o pai de boia
dentro), porta 2 = quarto de videogame (cada console ganha um caderno de lição), porta 3 nunca abre: a vó espia e foge, a porta treme com
luz roxa e alguém bate 3 vezes (TOC!). Placar fixo 🚪1 🚪2 🚪3 (❌ nas duas primeiras, ❓ piscando na 3), portas com número de 7 segmentos,
cartão "1 2 3" de 0,5 s e loop para o close da mãe com a chave. Fonte `QualPorta3D.tsx`, comp `imagina-so-31-3d`, projeto
`projetos/imagina-so-31-qual-porta-voce-abriria-mxd57a3n`. **Feito e exportado (07/12/2026)**: `exportacoes/imagina-so/imagina-so-31-qual-porta-3d.mp4`
(26,2 s) + `imagina-so-31-youtube.txt`. Parte 2 = revelar a porta 3 com os palpites mais curtidos. Lição: plano das 3 portas em 9:16 pede
portas a 2,05 de distância e câmera a ~10; parede alta (11) para o céu não aparecer. Próximo número livre: **32** → ver #32.
**#32 "E se você voltasse pro dia em que seus PAIS se conheceram? ⏪"** — tendência real (EN "What If You Got Stuck in the Year
Your Parents Met?", 635 mil em 3 dias, dados yt-dlp de 07/12/2026). Rebobinar com fita/VHS + câmera girando (`roll`) e ano 2026 → 1999,
praça de 1999 em sépia, pai jovem de cabelão + violão (câmera orbitando), mãe jovem de aparelho que ganha a coroa no "mandava",
sorvete em câmera lenta + quadro congelado (⏸, borda branca), você piscando/sumindo com barra "🧍 VOCÊ %", empurrão + SPLASH,
volta ⏩ para a sala e close da mãe desconfiada → loop no close do filho. Fonte `VoltaNoTempo3D.tsx`, comp `imagina-so-32-3d`, projeto
`projetos/imagina-so-32-dia-em-que-seus-pais-se-co-mxd7epsc`. **Feito e exportado (07/12/2026)**: `exportacoes/imagina-so/imagina-so-32-volta-no-tempo-3d.mp4`
(33,5 s) + `imagina-so-32-youtube.txt`. Lições: quadro congelado = `estado(CONGELA[0] - 0.001)` (sem o -0.001 recursão infinita);
personagem de perfil (rotY ±π/2) esconde o rosto atrás do cabelo → usar ±(π/2 − 0,75); nada de filho em primeiro plano nos planos abertos.
Próximo número livre: **33**.
**Kit VIVO 2 (07/12/2026, `remotion/src/imaginaso/KitVivo.tsx`)** — da comparação com o canal Vida de Bloco (2D, mesmo formato
"E se a sua mãe…", picos de 533 mil): título escrito no 1º quadro, fundos de raios, estrela de gibi, cenas em 1ª pessoa, interface de jogo,
cenários cheios e movimento exagerado. Peças: `CapaTitulo` (3–4 linhas no topo nos ~2,6 s iniciais e no loop; empurrar placar de ano/
contador para baixo enquanto aparece), `Raios2D` (vai ATRÁS do ThreeCanvas: nas falas de impacto não desenhar o cenário = "palco"),
`Estouro2D` (estrela + palavra/número gigante, substitui a `Faixa3D`), `Velocidade2D`, `POV2D` (mãos de bloco em 1ª pessoa, com
`tela` = celular), `StatusCelular`, `FaseHUD`, `LuzVivo` (chave + contorno rosa/ciano), `Fantasma3D`/`Rastro3D` (cópias
transparentes), `ChuvaObjetos3D`, `QuartoVivo3D` (quarto roxo cheio), `CEU_POR_DO_SOL`. 1º uso: **#32 v2** (`imagina-so-32-3d-v2`,
`exportacoes/imagina-so/imagina-so-32-volta-no-tempo-3d-v2.mp4`, mesma narração). **Usar o kit em todo Short novo a partir do #33.**
**#33 "E se você ficasse PRESO neste Short? ⏳"** (07/12/2026) — 1º Short no kit VIVO 2 desde o início e 1º metalinguagem: a
interface do Short desenhada dentro do Short (barra de progresso no rodapé e deitada no chão do quarto, cronômetro "⏳ Ns" regressivo,
botões 👍💬↗ à direita, @imaginasoh). Mãe = MODERADORA com o controle: pause (quadro congelado + ⏸), -10 s (rebobina com o filho andando
de costas + rastro), 2x (come o almoço em 1 s). Saída = o 👍 pulsando; 3-2-1, "ninguém curtiu a tempo" e o vídeo recomeça (o loop É a piada).
Projeto projetos/imagina-so-33-preso-dentro-deste-short-mxdfwg73, fala a 1,1x, `remotion/src/imaginaso/PresoNoShort3D.tsx` (comp
`imagina-so-33-3d`), entrega `exportacoes/imagina-so/imagina-so-33-preso-no-short-3d.mp4` (37,4 s) + `imagina-so-33-youtube.txt`.
`remotion/stills.mjs` aceita `VEL=1.1` (padrão 1,05).

**#34 "E se a sua MÃE te desse só 10 SEGUNDOS pra arrumar o QUARTO? ⏰"** (07/12/2026) — continuação do formato do #24 (o mais visto do
canal, 26 mil; "10 segundos" está em 2 dos 3 primeiros lugares): contador na tela o vídeo todo, cartão "SEGUNDO N", cada segundo
uma faxina mais absurda (200 meias debaixo da cama, roupa pegando fogo, aspirou o gato, achou o controle, a vizinha bota óculos
escuros), maçaneta gira no "Quatro…", tudo no armário, armário treme e explode no "Um…", avalanche de meias engole a visita,
"mais 10 segundos!" → contador volta a 0:10 (loop). Projeto `projetos/imagina-so-34-10-segundos-pra-arrumar-o--mxdn2yv8`, 1.1x, ~45 s,
`QuartoDez3D.tsx`, comp `imagina-so-34-3d`, `QuartoVivo3D` + objetos próprios no arquivo (`Porta3D` com maçaneta, `Armario3D`
treme/estufa/explode, `Gato3D`, `Aspirador3D`, `Fogo3D`, `MonteMeias`, `OculosEscuros`, campo `extra` no ator para acessório na cabeça).
Exportado em `exportacoes/imagina-so/imagina-so-34-10-segundos-quarto-3d.mp4` + `imagina-so-34-youtube.txt`.
Lições: na cena com o boneco entre a câmera e o alvo ele tampa tudo; deixar o ator ≥ 1 unidade fora da linha câmera→alvo.
Close da mãe com coroa e título por cima: `closeRosto(..., { dist: 4.0–4.4, alto: -0.2 })`. Objeto pequeno na mão some no close:
desenhar solto na frente do peito. Estouro2D por cima do rosto esconde o acessório (tirei o 😎). Próximo número livre: **35** → ver #35.

**#35 "E se a sua MÃE fosse a DONA do Minecraft? ⛏️"** (08/12/2026) — formato B (mãe no controle de universo conhecido, como o
Roblox do #02, 12 mil): uma regra nova por cena (HUD "📜 REGRA Nº N" + faixa com o texto da regra), mundo de blocos genérico
próprio (`MundoBlocos3D`: chão de blocos 2×2, morros, árvores, sol/lua de bloco, dia↔noite), mãe gigante atrás dos morros
(`MG` z −20, escala 5,5), monstro-bomba verde genérico (`Bomba3D`, nada da marca desenhado), baú + gema, lava com placa,
mansão com o quarto da tia brotando, zumbis lavando louça, virada "E aí… modo criativo" (HUD verde), ela tira o voo, PLOFT,
"desliga esse jogo!" → a tela fecha numa linha (TV antiga) → loop no close da abertura. Projeto
`projetos/imagina-so-35-mae-dona-do-minecraft-mxejufqo`, 1.05x, ~34 s, `MaeMinecraft3D.tsx`, comp `imagina-so-35-3d`.
Exportado em `exportacoes/imagina-so/imagina-so-35-mae-dona-minecraft-3d.mp4` + `imagina-so-35-youtube.txt`.
Lições: personagem gigante no fundo vira parede rosa nos planos baixos: mostrar só no plano aberto (fov 60) e nos closes
(`closeRosto(MG, { esc })`). Noite: além do céu, um véu 2D escuro por cima. Próximo número livre: **36** → ver #36.
**#36 "E se você pudesse VOAR? 🎈"** (08/12/2026) — formato A (você + poder com defeito; o #35 foi B): feliz = você sobe,
triste = despenca. Medidor fixo "🎈 ALTURA" (verde ⬆️ subindo, vermelho ⬇️ caindo; m → km), close batendo a cara no teto (teto
próprio sobre o `QuartoVivo3D`, `amassa`), palco `Raios2D` amarelo/azul na regra, mãe com bolo → estoura o telhado (`Mundo3D` + telhas),
prova surpresa afunda até o joelho (`SalaAula3D` + rachaduras), 10 → nuvens com passarinho, avião (`Aviao3D` girado π, você achatado
no nariz), videogame → espaço (`Terra3D`/`Lua3D`/`Estrelas3D`), áudio do pai com a piada do pavê → PLOFT na cratera do churrasco,
virada "E aí…" com a mãe e a lâmpada, "vai lavar a louça" → de cabeça na pia, "amanhã é sábado" → sobe = loop. Projeto
`projetos/imagina-so-36-voar-quando-feliz-mxev5lly`, 1.05x, ~38 s, `VoarFeliz3D.tsx`, comp `imagina-so-36-3d`, roteiro
`docs/imagina-so-roteiro-36-voar-feliz.json`. Exportado em `exportacoes/imagina-so/imagina-so-36-voar-feliz-3d.mp4` (só o MP4; o usuário pediu para não guardar o txt do YouTube).
Lições: objeto na mão da mãe no close vai ao lado do rosto (x +1, y 2) com câmera a 5,4; avião vindo para −x precisa de rotY π
(o nariz do `Aviao3D` é +x). Próximo número livre: **37** → ver #37.
**#37 "E se você NUNCA parasse de jogar? 🎮"** (08/12/2026) — tema GENÉRICO do Skylox ("never stopped playing", 790 mil) pedido
pelo usuário. Contador fixo "🎮 JOGANDO: N h → DIA N" (amarelo a partir do dia 30, "⚡ SEM LUZ" vermelho na virada), você no sofá de
FRENTE para a câmera com a TV atrás da câmera (`pointLight` ciano pisca no rosto), mãe na porta com a panela (`Tigela3D`) + balões
"🍲 ALMOÇO!" até 47×, teia + pele esverdeada + ninho com passarinho no boné, `barba` 0→1 aos 10 anos, caminhão de mudança
(`Caminhao`, agora exportado de `MelhorAmigo3D.tsx`) e sala vazia, ZEROU + troféu + confete (`ChuvaObjetos3D`), cartão "PARTE 2 ⏳ 300 HORAS",
apagão 2D, sai de casa e derrete no sol (TSSSS + fumaça), mãe lá fora "o almoço esfriou" → você corre de volta = loop. Projeto
`projetos/imagina-so-37-nunca-parar-de-jogar-mxez8xml`, 1.05x, 32,7 s, `NuncaParar3D.tsx`, comp `imagina-so-37-3d`, roteiro
`docs/imagina-so-roteiro-37-nunca-parar-de-jogar.json`. Exportado só o MP4: `exportacoes/imagina-so/imagina-so-37-nunca-parar-de-jogar-3d.mp4`.
Análise do Skylox em 08/12/2026: os Shorts dele caíram de 0,8–3,7 mi (fim de out.) para 17–60 mil (fim de nov.); o canal migrou para
vídeos longos "e se o MUNDO INTEIRO virasse X" (100–470 mil). Nosso canal: mediana ~1,5 mil, 7 de 32 estouraram (mãe no controle,
poder com defeito, mistério). Usuário prefere **só o MP4** em `exportacoes/` (texto do YouTube só na resposta). **Visual (análise QP 10/12/2026, vale do #45)**: máx. 2 textos na tela (legenda curta 1–3 palavras + 1 estouro/etiqueta); sem `Chave3D` junto da legenda; HUD pequeno fixo no canto para dia/contador/placar; etiqueta presa no objeto para números; câmera sempre andando (push-in ~5% por plano, 1 POV ou aéreo por vídeo); luz de clima e menos saturação; título só até 1,5 s. Cortes já estão no ritmo (12–17/min). Detalhes em `docs/imagina-so-modelo-quase-possivel.md`.

**Loop com PONTE, sem repetir a fala 1 (usuário, 11/12/2026, vale do #48)**: repetir a fala 1 no fim faz quem reassiste ouvir a mesma frase 2 vezes seguidas. A última fala termina "pedindo" a primeira (ex.: "E pensar que tudo começou quando a minha mãe falou…" → corta → fala 1 "Novidade: videogame agora custa um real por minuto."). Visual: o último plano já é o plano da abertura; corte seco logo após a ponte, sem pausa. Nos #45–#47 a fala 1 ainda se repete.

**Cada Short é ÚNICO (usuário, 11/12/2026)**: sem continuação, gancho, "parte 2" ou arco entre Shorts; cada um fecha em loop e pode ter estilo próprio (conversa, contagem, escolha, poder com defeito…). Variar estilos é desejado. A série com continuidade fica só no Lá em Casa (vídeo longo).

**Roteiro em CONVERSA (pedido do usuário, 11/12/2026, vale do #46)**: o roteiro com narrador contando uma lista de piadas soa disperso e com cara de IA. Escrever como **conversa entre a mãe e você (Davi)**: um fio só (a mãe conta/manda, você responde e tenta), cada fala reage à anterior, falas de 3–10 palavras com "tá, tá", "olha", "ih", "né". Narrador só na virada "E aí…" e no "comenta". Ex.: `docs/imagina-so-roteiro-45-v2-conversa.json`. Narrar com `narrar_dialogo.py` (vozes `mae`, `davi`).

**Views (análise 10/12/2026, vale do #45)**: voltar para **30–38 s** (~90–110 palavras); acima de 45 s e o formato 2+ min ficaram em ~1,2 mil. Fórmula que rende: MÃE + "10 SEGUNDOS"/limite absurdo sobre o que a criança ama (celular 27 mil, dona do Roblox 12 mil). Comentários vêm de jogo/escolha (IMPOSTOR 12,9 mil e 17 coment.; SUPERPODERES COM DEFEITO 87 coment.): desafio no título + escolha A/B no comentário fixado. Detalhes em `docs/imagina-so-analise-2026-12-10.md`.

Próximo número livre: **48**.

**Esqueleto obrigatório do roteiro (09/12/2026)**: pessoa no topo → 1ª fala com o que quer + o que atrapalha + prazo → um "só que" a cada degrau → maior problema logo antes do fim → resposta da pergunta inicial só nos últimos ~10%. Detalhes na skill `roteiro-vivo` (seção "Esqueleto") e em `docs/guia-roteiro-vivo.md`.

**Modelo Quase Possível (09/12/2026, pedido do usuário: "usar como exemplo para novos vídeos")** — `docs/imagina-so-modelo-quase-possivel.md`. Canal @quasepossivel: mediana 4,4 mil, top = poder de anime "na vida real" em Short longo de ~2:40 (~500 palavras, 1 narrador, 2ª pessoa). Arco: abre no clímax → "uma semana antes" → humilhação + apelido + aposta em R$ com rival brasileiro → origem absurda do poder (camelô, meteorito) → poder como PARÓDIA original feita de coisas brasileiras (nunca o personagem do anime) → "hora dos testes" (3–4 falhas) → treino → revanche → "o apelido troca de dono" → rodapé "Pena que…" → pergunta aberta. Usar a estrutura, nunca as piadas/roteiro deles. Temas na fila no doc.

**Pesquisa de temas (09/12/2026, yt-dlp):** nossos melhores = mãe + tela com tempo marcado (10 s de celular 27 mil, impostor 12 mil, 10 s no futuro 11 mil); concorrente BR de família + jogos rende com mãe + videogame e regra invertida ("nunca parasse de jogar" 540 mil, "mãe te obrigasse a jogar" 92 mil, "mãe parceira de duo" 69 mil). Fila: "E se você NUNCA parasse de jogar?" (formato A, escada de dias), "E se a sua mãe jogasse Minecraft?" (nome só na fala). Roteiros guardados em `docs/`: `imagina-so-roteiro-39-toda-vontade.json`, `-39-pausar-a-mae.json`, `-40-poderes-aranha.json` (renumerar ao usar). Diálogo: copiar `MaeYoutubeV2.tsx`/`MaeObrigaJogar3D.tsx` (corte do silêncio final de cada fala, `bocaMae`, `QuemFala`, cartão `Comenta`). Filho sentado no sofá: `pos y 0.95`, pernas `-PI/2`, objeto na mão em `y + 1.5, z + 0.75`.

#38 (mãe dona do YouTube, 09/12/2026): "tela do app" como componente 2D fixo (`Tela`, top 470) que muda de conteúdo por
cena, com o 3D de reação na metade de baixo (câmera `BAIXO`: alvo acima da cabeça) — bom molde para qualquer "mãe dona do
app X". Close de rosto com tela no alto precisa de `dist` ≥ 3,5 (senão a tela cobre a cabeça). Tirar o nome da marca das
palavras-chave (`chavesAuto` filtrado), para a marca ficar só na fala/título.

**Roteiro vivo (09/12/2026, decisão do usuário)**: a partir de agora todo roteiro passa pela skill `roteiro-vivo`
(`docs/guia-roteiro-vivo.md`): fala com "você", pergunta ao viewer, **a mãe fala com a voz dela** (`quem: "mae"`,
`narrar_dialogo.py`), apartes, frases curtas. **Pedido de comentário volta** como teste: UMA linha de ~2 s dentro da
piada ("Comenta banho se…") logo antes da fala final do loop — isso substitui a regra antiga "sem CTA no fim".
**LONGO 01 "E se você ficasse PRESO no dia em que seus pais se conheceram? ⏪"** (07/12/2026) — 1º vídeo longo do canal, 16:9,
~8:13 (60 cenas, 1.420 palavras, vel 1,05). Roteiro `docs/imagina-so-longo-01-preso-no-passado.json`, projeto
projetos/imagina-so-longo-01-preso-no-dia-em-que--mxddtm7s, montagem `remotion/src/imaginaso/PresoNoPassado16x9.tsx` (comp
`imagina-so-longo-01`, 1920x1080), entrega `exportacoes/imagina-so/imagina-so-longo-01-preso-no-passado.mp4` + `imagina-so-longo-01-youtube.txt`
(capítulos, 3 Shorts sugeridos para cortar). Estrutura que segura 8 min: prévia (3 cenas) → mundo normal → viagem → apresentações →
o erro → contagem regressiva visível (barra `VOCÊ %` + relógio até meia-noite) → 7 tentativas com HUD "TENTATIVA N" → clímax no escuro →
volta e virada final. Lições 16:9: `closeRosto` com fov 34 precisa de `dist × 1,55` (senão o rosto ocupa a tela toda); `Estouro2D` em
escala 0,62; balões em x ≥ 1300 para não cobrir a barra; `Velocidade2D`/`POV2D` são 9:16 (usar as cópias 16:9 do arquivo); em `W(k, palavra, n)`
contar TODAS as ocorrências na cena ("A sua mãe…", "a gaveta…", "A vó…" → "a" #2). Revisão por folha de contato: um still por cena com
um bundle só (`node remotion/stills.mjs <comp> <timeline.json> <saída> 0.55`), 3 folhas de 20.

**LONGO 02 "E se o MUNDO INTEIRO virasse ROBLOX? (7 dias)"** (09/12/2026), 16:9, ~4:32 (58 falas em DIÁLOGO: narrador, Davi, mãe, pai, vó, tio; vel 1,05). Ideia geral de um vídeo em inglês de outro canal, mas roteiro e piadas próprios (o usuário pediu "traduza": não traduzir roteiro alheio, adaptar só a premissa). Roteiro `docs/imagina-so-longo-02-mundo-virou-roblox.json`, projeto projetos/imagina-so-longo-01-e-se-o-mundo-virasse-mxga0d2j (o id saiu com "01"), montagem `remotion/src/imaginaso/Longo01MundoRoblox.tsx` (comp `imagina-so-longo-02-mundo-roblox`), entrega `exportacoes/imagina-so/imagina-so-longo-02-mundo-roblox.mp4`. Usa o kit 16:9 da Lá em Casa (`Atores` com boca automática, `Sala3D`/`Quarto3D`/`Cozinha3D`/`Jogo3D`, `Legenda169`) + `Mundo3D` e `SalaAula3D`. HUD de jogo fixo: selo "DIA N" com vinheta grande, barra de vida + "Davi_Noob_2014", ◈ moeda (sem logo), balão de chat da mãe, pop-up "SIM, POR FAVOR", hotbar, contagem "SERVIDOR DESLIGA EM Ns" (60 → 10 → 3). Virada: o cursor no céu era a vó jogando no tablet; senha "sopa". Lições: comp id `imagina-so-longo-01` já existia (checar `Root.tsx` antes de registrar); `Boneco3D` não tem cor de cabelo (peruca = `Caixa` por cima); sentado no sofá precisa do `Sofa3D` no `objs` (o `Sala3D` não tem sofá); close de quem está sentado no sofá com `dist ≥ 3,9`.
Rede da empresa derruba resposta grande da ElevenLabs (`RemoteDisconnected`): narre com `VSC_EL_BLOCO=220 python ferramentas/narrar.py <id>`.

## Diretrizes de retenção (análise do canal, 26/11/2026)

Vieram da análise de desempenho dos Shorts publicados (o usuário pediu para anotar). Valem para todo vídeo novo:

- **Formato enxuto: 32 s a 38 s.** Corte pausas e vá direto para a sequência rápida de situações engraçadas. Em roteiro, ~10–11 cenas curtas; acima de 40 s só com motivo.
- **"Mãe no controle" é o formato que mais retém.** Teste outros universos que o público conhece, com a mãe mandando: "E se a sua mãe fosse a dona da escola?", "E se a sua mãe fosse a criadora do Minecraft?" (marca só na fala/título, nunca desenhada). Os melhores até agora: mãe dona do Roblox (11 mil views) e mãe motorista de Uber (6,2 mil em 1 dia); pai e avó ficaram em ~1,3 mil.
- **A melhor piada nos primeiros 3 segundos.** Abra com uma regra absurda ou uma frase típica de mãe já na fala 1 (e a imagem mais exagerada junto), para levar quem continua assistindo para perto de 80%. Nada de apresentação antes da piada.

## O que deixa engraçado (lições do #10 v2)

- **A piada tem que estar na IMAGEM, não só na fala.** Para cada fala, ache o exagero físico de desenho animado: amassar, derreter, congelar, crescer barba esperando, virar estátua (passarinho pousa), carro pular no ritmo, tribunal com martelo. A legenda só confirma.
- **Primeiros 2 s = a gag mais física** (ex.: freada que amassa o filho), não uma apresentação.
- **Varie os planos**: no máximo 2 seguidos iguais; alterne close de reação, de cima, lateral e aberto.
- **Pouco texto ao mesmo tempo**: nada de banner repetindo o que a legenda diz. Banner/cartão só para o que a fala não diz (relógio, placar, nota, "CULPADO").
- **Fale com quem assiste** (preferência do usuário): "você", "seu pai", "sua mãe" em todas as falas; o filho na tela é o "você".
- **Callback**: repita no fim uma gag do começo com a mãe (ex.: 47× → 48×).
- **Sons de comédia** em cada gag (freio, buzina, grave, risco de disco, martelo, piu).

## Legenda (obrigatória)

- Fica sempre: muita gente assiste o Short **sem som**, e a legenda segura a retenção.
- `montarFala` monta **frases de até 6 palavras / 26 letras (2 linhas)** e junta blocos com menos de `LEGENDA_MIN` (1 s) na tela. Antes eram 1–3 palavras trocando a cada ~0,6 s, rápido demais para ler.
- Prefira narração a **1.05x** (1.15x deixa a leitura apertada). Confira num still se a frase quebra em 2 linhas sem sair da tela.

## A família fixa (personagens recorrentes)

- **Filho** (`tipo: "filho"`): boné azul. É o "você" dos vídeos. Skins: `casaco` (bege + cachecol), `trico` (blusa listrada), `disfarce` (óculos escuros + bigode).
- **Mãe** (`"mae"`): cabelo comprido, rosa. Desde o #02 usa `coroa`; arma = **chinelo dourado** (`Chinelo3D` na mão, brilho). Brava = `expr: "brava"`, `olhos` vermelhos.
- **Pai** (`"pai"`): bigode e barriga. Skin `social` (camisa, gravata, bermuda, meia e chinelo) + `avental`; vive no **churrasco** (`Churrasqueira3D`, dourada).
- **Avó** (`"avo"`): coque grisalho, óculos, xale lilás; **cadeira de balanço**; mima o neto, vence a mãe com "deixa o menino!".
- **Figurantes**: `tipo: "filho"` com `camisaCor`, `boneCor`, `calcaCor` (ver `FIGURANTES` em `PaiRobux3D.tsx`).
- Piadas que voltam: chinelo que nunca erra, **lavar a louça sem ela pedir**, pai no churrasco, mãe × avó. Use 1–2 por vídeo como gancho de série.

## 1. Roteiro (o que faz viralizar)

- **Interação (preferência do usuário):** Não depender de votação para continuar. Cada vídeo fecha a própria história. Estimule relatos e frases nos comentários; não prometa usar o mais votado nem espere apuração. Direção em `docs/imagina-so-direcao.md`.

- **Tema** com busca real: consulte o autocompletar do YouTube pt-BR antes com
  `python ferramentas/yt_sugestoes.py "e se a sua mãe" "se minha mãe fosse" "mãe vs"` (o `curl` com acento volta vazio no Git Bash do Windows).
  Temas com busca real ainda não feitos: série **"Se a sua mãe fosse…"** (professora, psicóloga, policial, médica, diretora, caixa de supermercado),
  "se a mãe fosse sincera", "mãe vs pai" / "mãe vs pai cozinhando" / "mãe vs pai dirigindo", "e se você pudesse parar o tempo" (+ "mãe descobriu que o tempo para"), "e se você pudesse ver 10 segundos no futuro", "e se você tivesse dinheiro infinito", "quando sua mãe te pega jogando de madrugada", "quando sua mãe pega seu celular", "coisas que toda mãe fala",
  "e se a sua força dobrasse", "e se a escola não existisse",  "e se o seu tempo de reação fosse 10 vezes mais rápido", "e se as crianças governassem o mundo".
  Nunca use personagem de outra obra (ex.: "mãe vs sukuna" é muito buscado, mas não pode).
- Pode citar Roblox/Robux no texto e no título, mas **nunca** desenhar marca, logo ou personagem real.
- Dois formatos:
  - **Família/situação** (#01, #02, #03, #05): 12–14 cenas, gancho → escalada → virada → recompensa → volta ao início (loop, sem pergunta).
  - **Escalada DIA N** (#04): "Dia 1: …", "Dia 4: …" com número dobrando e comparação **real** em cada cena (confira as contas e diga ao usuário).
- Uma ideia por cena, 6–14 palavras; números em dígitos (`10 mil`, `4 minutos`); horários falados por extenso ("às 10 da noite") para a ElevenLabs; unidades como "por hora" depois da 1ª vez. Sem `<`/`>`.
- Cena 1 = gancho com ação imediata. Última = piada que fecha a história, sem CTA falado; emenda para o começo, conforme atualização de 27/11/2026.
- Cada cena com **uma ação visual concreta** (algo voa, cai, congela, cresce, explode, poof).
- Mostre ao usuário a tabela **fala | o que aparece na tela** e espere o ok antes de narrar (custa ElevenLabs). Se ele pedir ideias, ofereça opções e reescreva.

Salve o JSON no scratchpad (`"resolucao": "1080x1920"`, nome `Imagina So NN - <tema>`) e rode:
```bash
python ferramentas/novo_projeto.py <roteiro.json>     # imprime o id
python ferramentas/narrar.py <id-do-projeto>           # ElevenLabs (ELEVENLABS_API_KEY do .env)
# se cair com RemoteDisconnected/timeout, rode o narrar.py de novo (o projeto já existe; não recrie)
```
Confira em `projetos/<id>/projeto.json`: voz `BY2YHOQTNuJ2oMUKv3Kg`, `eleven_v4`, 0.92. Depois leia os tempos de
`remotion/public/videos/<id>/timeline.json` (cenas e palavras).

## 2. Montagem

Peças prontas em `remotion/src/imaginaso/`:

| Arquivo | O quê |
|---|---|
| `Bloco3D.tsx` | `Caixa` (toon + contorno), `Camera`, `Boneco3D` (tipos `mae/filho/pai/avo`; `expr` `feliz/brava/medo/sono`; `bracoE/D [rotX, rotZ]`, `pernaE/D`, `cabeca`, `olhosBrilho`, `boca` (fala), `segura/seguraE`, `gelo`, `pele`, `coroa`, `casaco`, `trico`, `disfarce`, `social`, `avental`, `oculos`, `barba` 0..1, `pedra` (estátua cinza), `gorro` (gorro de Natal), `noel` (roupa de Papai Noel), `vestido` (cor do vestido de festa), cores; `amassa` = escala [x,y,z] no grupo do ator para esticar/achatar), `Mundo3D` (pátio + casa), `Aura`, `Poeira`, `Brilhos`, `Laser`, `Chinelo3D`, `Controle3D`, `Tigela3D`, `Coracao3D`, `Pia3D`, `tremor`. **Novos (04/12):** expressões `choque/maniaca/furiosa/chorando/tonta/estrabica/desconfiada/apaixonada/orgulhosa`, `suor`, `lagrimas`, `bochecha`; `exprSeq` (troca de cara no tempo); `closeRosto` (câmera em close); `VIVO` (paleta viva) |
| `Objetos3D.tsx` | `Trono3D`, `Relogio3D` (h decimal), `Brocolis3D`, `Cadeado3D`, `Lupa3D`, `Livro3D`, `Moeda3D`, `Poof3D`, `Porquinho3D`, `Pergaminho3D`, `Churrasqueira3D` (dourada), `Trofeu3D`, `Explosao3D`, `Holofote3D`, `Sofa3D`, `Espeto3D`, `CadeiraBalanco3D`, `Bolo3D` (inteiro/fatia), `Monstro3D` (cobertor), `Xicara3D`, `TV3D`, `Nota3D`, `Celular3D`, `Casaco3D`, `Lousa3D` (cheia, ✓), `Robo3D`, `Cachorro3D` (fala), `Portal3D`, `Lampada3D`, `Lapis3D`, `Mesa3D`, `Caderno3D`, `Spray3D`, `Botao3D`, `Mochila3D`, `Tradutor3D`, `FoguetePapelao3D`, `Bandeja3D`, `Esfregao3D`, `Balde3D`, `Marmita3D`, `Salgadinho3D`, `Martelo3D`, `Passaro3D` (voando), `Teia3D`, `WifiIcone3D` (`quebra` 0..1), `Roteador3D` (luzes; `morto`), `Antena3D`, `Jornal3D`, `Foto3D`, `Sanduiche3D`, `ArvoreNatal3D` (`cresce`, `acesa`), `PiscaPisca3D` (espiral, `acesa`), `Meia3D`, `Panetone3D` (`fatia`), `Presente3D` (`aberta`), `BolaNatal3D`, `Bolsa3D`, `Zumbi3D` (`passo`), `TVJogo3D` (tela de jogo de blocos; `caindo`), `Treno3D`, `Rena3D` (`come`, `nariz`), `Pave3D` (`rosto`, `boca` — o tio vira pavê), `Iglu3D`, `ArCondicionado3D` |
| `Cenarios3D.tsx` | `Rua3D` (mundo que corre com `desloc`, janelas quebráveis), `Nuvens3D`, `Onibus3D`, `Guepardo3D`, `CarroCorrida3D`, `Aviao3D`, `Estrelas3D`, `Terra3D`, `Lua3D`, `Riscos3D` (velocidade da luz), `ConeSom3D`, `Anel3D`, `Rastro3D`, `Cacos3D`, `Dinossauro3D` (T-rex, frente +z; `boca`, `andando`, `pisao`), `PescocoLongo3D` (frente +x, costas planas y≈3.5 para passageiros), `Raptor3D`, `Pterodatilo3D`, `Asteroide3D`, `Escola3D`, `Piscina3D`, `Onda3D`, `CarroFamilia3D` (vidros transparentes, só o banco do motorista na frente; motorista x 0.75 z −0.5, banco de trás x −1.0 z 0.5; `janela`), `Mercado3D` |
| `EscolaInterior3D.tsx` | `SalaAula3D`, `CarteiraEscolar3D`, `CadeiraEscolar3D`, `Carimbo3D`, `ZeroNota3D`, `CopoEscola3D`, `HistoricoJogo3D`, `PilhaPratos3D` |
| `Floresta3D.tsx` | `Floresta3D`, `ArvoreFloresta3D`, `Fogueira3D`, `Lanterna3D`, `FeixeLanterna3D`, `PortaoMadeira3D`, `BancoTronco3D` |
| `Sobrevivencia3D.tsx` | `Machado3D`, `Lenha3D`, `Tenda3D`, `AcampamentoGameplay3D`, `GalhosCoroa3D`, `CavernaResgate3D` |
| `Ceia3D.tsx` | `MesaCeia3D` (mesa da ceia + árvore) e `LUGARES` (voce, mae, pai, avo, tio, primo em volta da mesa). Câmeras: plano geral **de cima** (`[0.6, 9, 6.2]`), close de uma pessoa **alto e na direção em que ela olha** (`close()` em `AmigoSecreto3D.tsx`); quem senta do lado da câmera some no plano de frente |
| `Camada2D.tsx` | `montarFala(tl, {vel, inicio})` → `S[k]` (início da cena), `W(k, "palavra", n)` (instante da palavra, sem acento/pontuação), `Legenda3D`, `Faixa3D` (banners), `Balao3D` (digitado), `Sobe3D`, `Flash`, `Marca3D`. **Novos (04/12):** `Chave3D` + `chavesAuto(F)` (palavra-chave gigante colorida no centro), `Legenda3D escala` |

Passos:
1. Copie o vídeo publicado mais parecido (tabela acima) para `<Nome>3D.tsx`; troque o import da timeline, `PASTA` e o nome do export.
2. `montarFala(tl, { vel: 1.05, inicio: 0.35 })` (1.0 se o usuário quiser ~1 min). Marcos com `W(k, "palavra")`.
3. `estado(t)` por cena (`cenaDe(t)`): câmera, atores (`{ tipo, a: Ator }`), objetos, `noite`/`escuro`.
   - **corte a cada ~1–1,5 s** (troca de plano numa palavra-chave);
   - quadro 0: objeto voando na câmera + flash + tremor; fim: algo vindo na câmera (loop com o começo);
   - painéis 2D (contadores, placar, chat, player de áudio) como componentes locais no arquivo do vídeo.
4. `BANNERS` (y 230–560; 60–130 px), `SONS` (sfx em `public/sfx/`: whoosh, impacto, aura, plim, pop, erro, contagem, tecla, freio, buzina, grave, risco, martelo, piu; `musica.wav` em loop a 0.14). Sons novos → `ferramentas/gerar_sfx.py` (síntese numpy) e rodar.
5. Registre em `remotion/src/Root.tsx`: import + `<Composition id="imagina-so-NN-3d" … durationInFrames={Math.round(DUR * 30)} />`.
6. Peça nova (objeto/cenário/personagem): acrescente em `Objetos3D.tsx`/`Cenarios3D.tsx`/`Boneco3D` com a paleta `C3`, contorno da `Caixa` e sem marcas — nunca duplique dentro do arquivo do vídeo.

Convenções e armadilhas (todas já aconteceram):
- Braço erguido/à frente: `rotX` **negativo** (−2.6 erguido, −1.3 à frente); para fora: esquerdo `rotZ` negativo, direito positivo; braços cruzados: `bracoE [-1.45, 0.95]`, `bracoD [-1.45, -0.95]`.
- Sentado: `pernaE/D = -PI/2` e o ator em y ≈ 0.17–0.22 sobre trono/cadeira/sofá.
- Deitado de barriga para cima: `rot: [-PI/2, 0, 0]`. Voando de super-herói para +x: `rotY: PI/2` + `rot: [0, 0, -PI/2]` — o corpo fica à **direita** dos pés (centro ≈ x + 1.5): mire a câmera ali.
- Objeto na mão gira junto com o braço: compense com `rot` (ex.: braço −1.3 → objeto `rot [1.3, 0, 0]`).
- O HUD/banners ocupam o terço de cima da tela: mire a câmera **mais alto** (alvo y ≈ 2.2–2.6) e afaste (8–12 unidades para dois personagens; a largura visível é ~0,47 × a distância).
- Câmera na sala com sofá (#13): TV no canto (`[-3, 0, -3.2]`, `rotY 0.6`), nunca entre a câmera e a família; câmeras a ≥ 5 unidades do sofá (`[3.6, 4.6, -6.4]` → alvo `[0, 1.7, 1.2]`).
- Câmera não pode atravessar objetos (TV, grelha na frente do rosto): suba ou desloque a câmera.
- Luz pontual forte lava o rosto: aura `intensity` ≤ 1.2. Olhos vermelhos (`olhos`) leem como **vilão** — use só para brava/chefe; empolgação = `Brilhos`.
- Texto amarelo sobre fundo amarelo some: contorno (`WebkitTextStroke`).

## 3. Conferir (obrigatório olhar as imagens)

```bash
cd remotion && node node_modules/typescript/bin/tsc -p .
node node_modules/@remotion/cli/remotion-cli.js render src/index.ts imagina-so-NN-3d jobs/<id>/rascunho.mp4 --gl=angle --scale=0.4 --muted
```
Monte a grade de conferência (2 quadros por cena, 40% e 88%), **na raiz do projeto**:
```bash
python ferramentas/imagina_so_grade.py <id-do-projeto> remotion/jobs/<id>/rascunho.mp4 <vel>
```
Ele imprime "quadro → cena" e salva `grade0.png`, `grade1.png`… ao lado do rascunho. **Abra os PNGs e olhe**
(no Codex, anexe/abra as imagens; se não conseguir ver imagens, peça ao usuário para conferir as grades antes do render final).
Na grade, procure:
personagem cortado, câmera perto/dentro de objeto, objeto escondido atrás da casa, legenda estourando,
rosto lavado de luz. Ajuste e confira só o trecho (`--frames=a-b` ou `still … --frame=N --scale=0.4`).

Render final (sempre `--gl=angle` por causa do three.js):
```bash
node node_modules/@remotion/cli/remotion-cli.js render src/index.ts imagina-so-NN-3d out/imagina-so-NN-3d.mp4 --gl=angle
```
Obs.: o `npm` do PATH está quebrado; para instalar pacotes use
`node "/c/Program Files/nodejs/node_modules/npm/bin/npm-cli.js" i ...`.

## 4. Entregar

- Copiar para `exportacoes/imagina-so/imagina-so-NN-<tema>-3d.mp4` (pasta fora do git) e escrever
  `exportacoes/imagina-so/imagina-so-NN-youtube.txt`: TÍTULO `E se … 😱 Imagina só #shorts` (frase exata do
  autocompletar quando existir), DESCRIÇÃO (resumo + "💬 … Comenta aí!" — o convite fica SÓ na descrição, nunca no vídeo — + "🔔 Inscreva-se no Imagina Só…" + hashtags),
  TAGS (buscas reais do autocompletar). Nunca `<` ou `>`.
- Ao refazer um vídeo já exportado, salve como `…-v2.mp4` (não apague a v1) e diga ao usuário qual publicar.
- Atualize a tabela de vídeos desta skill **e** a cópia (`.claude/skills/imagina-so/SKILL.md` ↔ `.agents/skills/imagina-so/SKILL.md`; a do Codex só troca `CLAUDE.md` por `AGENTS.md`).
- Responder com o caminho do vídeo e o texto do YouTube pronto para copiar.
- Não commitar nem publicar sem o usuário pedir.

## Série "LÁ EM CASA" (piloto produzido)

Série de episódios de 3–4 min em 16:9 com a família do Imagina Só (Davi, Dona Rosa, Seu Jorge, Vó Cida, Tio Nando), e Shorts cortados de cada episódio. Bíblia dos personagens, bordões e roteiro do piloto "A Mãe Admin": `docs/serie-la-em-casa.md`. Nomes e piloto APROVADOS (30/11/2026); as 5 vozes já estão na conta ElevenLabs ("LEC - Davi" etc.). Fluxo: roteiro em falas (`quem`/`texto`/`pausa`/`nota`, ex. `docs/la-em-casa-ep01-falas.json`) → `novo_projeto.py` → `python ferramentas/narrar_dialogo.py <id>` (cada fala com a voz do personagem; `todos` = coro) → montagem em `remotion/src/laemcasa/` com o kit `Kit.tsx` (sets, atores com boca automática, legenda 16:9) → comp `la-em-casa-epNN` (1920x1080) + Shorts verticais `la-em-casa-epNN-short-N`. Passo a passo e lições em "Como produzir um episódio" no doc. ~270 palavras de fala = ~2:30; ~370 palavras = ~3:10. EP01 (A Mãe Admin) e EP02 (Natal na casa da Vó) prontos.
