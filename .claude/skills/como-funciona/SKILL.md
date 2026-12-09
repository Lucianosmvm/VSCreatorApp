---
name: como-funciona
description: Gera um Short do canal COMO FUNCIONA (máquinas e objetos por dentro em 3D raio-X) no VSCreatorApp — carcaça de vidro com contorno azul, peças de metal, fluido/energia brilhando, 4 etapas em loop de 12 s, título fixo, etiquetas que seguem as peças, sem narração, montado em Remotion + three.js. Use quando o usuário chamar /como-funciona ou pedir "como funciona X por dentro" / um vídeo do canal Como Funciona passando a máquina ou objeto.
argument-hint: "<máquina ou objeto: 'carburador', 'turbo', 'descarga do vaso'>"
---

# Short COMO FUNCIONA (raio-X 3D)

Canal novo (criado em 08/12/2026), inspirado no formato "COMO FUNCIONA X POR DENTRO?" (Short de 10 s com 709 mil views).
**Tudo animado por nós**: nunca repostar animação de outro canal (strike e "conteúdo reutilizado" sem monetização).
Sem Blender: o usuário aprovou o estilo Remotion + three.js (o Blender foi testado e descartado).

## Formato (fixo)

- 1080x1920, 30 fps, **12 s em loop**: o último quadro volta ao primeiro (mesma câmera, peças em repouso).
- **4 etapas de 3 s** (ou 4 tempos do ciclo da máquina), cada uma com cor própria:
  número em círculo + NOME gigante + frase curta embaixo (top 1440) + barra de progresso de 4 segmentos.
- **Título fixo no topo** (top 110): "COMO FUNCIONA O" / **NOME EM AMARELO #ffd23f** / "POR DENTRO? <emoji>".
- Marca d'água "⚙️ COMO FUNCIONA" no canto (top 40).
- Fundo `radial-gradient(#1c2a4a → #0b1020)` + `gridHelper` escuro no chão.
- **Raio-X**: carcaça `meshPhysicalMaterial` transparente (opacidade 0.06–0.13, clearcoat) + `EdgesGeometry` azul `#7fd3ff`;
  peças de metal `meshStandardMaterial` metalness 0.85; o que "flui" (mistura, corrente, água, ar) são esferinhas
  emissivas que correm por trilhas/dutos, com `pointLight` da mesma cor.
- Peças que escondem o mecanismo ficam transparentes na etapa em que ele aparece (ex.: teclas a 25% na etapa da borracha).
- **Etiquetas** projetadas com a mesma câmera do 3D (`projetar` com `THREE.PerspectiveCamera` + `vector.project`):
  bolinha na peça + linha + caixinha colorida; caixa presa dentro da tela (30 px da borda, y entre 380 e 1380).
- **Câmera**: quadros-chave `{t, pos, alvo}` com `smoothstep`; o último = o primeiro. Começa no plano aberto, aproxima
  da peça de cada etapa. Em transição longa, passar **por cima** (y alto) para não atravessar peças.
- Fato-surpresa na 2ª metade da etapa 4, no lugar da frase ("na vida real, tudo isso leva 0,005 segundo ⚡").
- **Som**: só efeitos de `public/sfx/` (whoosh, impacto, fogo, tecla, risco…). Som característico sintetizado com numpy
  quando fizer sentido (ex.: `sfx/nota-do.wav`, nota Dó de piano com harmônicos e decaimento). Sem música de terceiros.

## Fluxo

1. Pesquisar como a máquina funciona de verdade e dividir em **4 etapas** visuais (o que se mexe, o que flui, em que ordem).
2. Criar `remotion/src/comofunciona/<Nome>.tsx` copiando a estrutura de `Teclado.tsx` (etapas, quadros de câmera, peças,
   `Pulso`/partículas, `Etiqueta`, camada 2D) e registrar em `remotion/src/Root.tsx` como `como-funciona-NN-<slug>`.
3. Typecheck: `cd remotion && node node_modules/typescript/bin/tsc -p .`
4. Stills (o `stills.mjs` exige uma timeline qualquer; usar nome:segundos):
   `cd remotion && node stills.mjs como-funciona-NN-<slug> public/videos/<qualquer>/timeline.json out/stNN 0.6 a:0.3 b:2.0 c:4.5 d:7.5 e:10.5 f:11.8`
   e montar folha de contato com PIL. Conferir: peça inteira no plano aberto, etiquetas dentro da tela e longe do título,
   câmera sem atravessar peça, clarões sem estourar o branco.
5. Render: `cd remotion && node node_modules/@remotion/cli/remotion-cli.js render src/index.ts como-funciona-NN-<slug> out/como-funciona-NN-<slug>.mp4 --gl=angle`
6. Exportar para `exportacoes/como-funciona/como-funciona-NN-<slug>.mp4` + `como-funciona-NN-youtube.txt`
   (TÍTULO "COMO FUNCIONA O X POR DENTRO? <emoji> #shorts" + 2 alternativas, DESCRIÇÃO com as 4 etapas numeradas e
   um fato com número, TAGS, COMENTÁRIO FIXADO com votação do próximo). `exportacoes/` é ignorado: `git add -f` no txt.
7. Atualizar a tabela abaixo (nas duas cópias da skill: `.claude/skills` e `.agents/skills`).

## Vídeos

| # | Tema | Arquivo | Comp | Etapas |
|---|---|---|---|---|
| 01 | Motor 4 tempos | `Motor4T.tsx` | `como-funciona-01-motor-4t` | admissão / compressão / explosão / escape (1 ciclo = 2 voltas do virabrequim); biela e virabrequim de verdade, válvulas com came, mistura verde → laranja → fumaça cinza |
| 02 | Teclado musical | `Teclado.tsx` | `como-funciona-02-teclado` | tecla / contato (borracha + pastilha de carbono) / processador / alto-falante (cone vibra, ondas, nota Dó real) |
| 03 | Câmbio do carro | `Cambio.tsx` | `como-funciona-03-cambio` | motor (engrenagens sempre encaixadas, giram soltas, roda parada) / embreagem (pedal, platô solta o disco) / engate (luva desliza e prende a 1ª) / roda (força passa pela 1ª); som de motor sintetizado `sfx/motor-cambio.wav` |
| 04 | Turbo | `Turbo.tsx` | `como-funciona-04-turbo` (+ `-narrado`, 45 s) | escape (gás quente sopra a turbina) / turbina (mesmo eixo gira o compressor) / compressor (ar fresco, intercooler) / motor (explosões mais fortes) + válvula "psssh"; motores com pistões, canos `TubeGeometry` com partículas `getPointAt`, rotores com pás torcidas; sons `turbo.wav`, `turbo-narrado.wav`, `psssh.wav` |
| 05 | Freio ABS | `FreioABS.tsx` | `como-funciona-05-abs` (+ `-narrado`, 48 s, principal) | freada (pedal → cilindro mestre → fluido → pastilhas) / travou (pista andando, roda parada, marca preta e fumaça, sensor sem sinal) / módulo ABS (válvula solta a pressão) / roda gira (aperta-solta, pedal treme); velocímetros 2D CARRO x RODA; som `abs.wav`, `abs-narrado.wav` |
| 06 | Ar-condicionado | `ArCondicionado.tsx` | `como-funciona-06-ar-condicionado` (+ `-narrado`, 38 s, principal) | evaporador (gás gelado puxa o calor do quarto, ar quente entra/ar gelado sai) / compressor (espreme, gás a 70°C, brilho vermelho) / condensador (hélice joga o calor pra rua) / válvula (expande e gela, geadinha); gás muda de cor ao longo de 5 trechos de cano; som `ar.wav`, `ar-narrado.wav` |
| 07 | Caneta esferográfica | `Caneta.tsx` | `como-funciona-07-caneta` (+ `-narrado`, 45 s, principal) | tinta (carga cheia, quase pasta) / bolinha (metal com pintinhas pra ver o giro, presa na ponta de latão) / gira (papel pautado anda, risco azul em onda cresce, gotas de tinta descem até a bolinha) / ar (furinho no corpo, ar desce na carga); tampa ao lado com furo no topo para a virada; som `caneta.wav`, `caneta-narrado.wav` |
| 08 | Controlador do pulverizador | `Pulverizador.tsx` | `como-funciona-08-pulverizador` (só narrada, 43 s) | velocidade (satélite → antena GPS) / fluxômetro (turbina no cano conta litros) / controlador (ECU recebe os 2 sinais) / válvula (esfera gira e abre) + painel 2D fixo km/h · L/min · L/ha (vermelho quando a dose cai, no mistério) + virada corte de seções (faixa já pulverizada, bicos ficam vermelhos); som `pulverizador-narrado.wav` |
| 09 | Turbina de avião | `TurbinaAviao.tsx` | `como-funciona-09-turbina-aviao` (só narrada, 47 s) | fan (carro ao lado pra escala; ar azul que dá a volta = ~80% do empurrão) / compressor (8 fileiras, ar 40x) / combustão (bicos borrifando, anel de fogo, termômetro 2D até 1.500°C, pá ampliada com furinhos soltando capa de ar frio) / turbina (mesmo eixo brilha até o fan) + virada reverso (capa traseira desliza, grade rosa, ar sai pra frente); som `turbina-aviao-narrado.wav` (rugido + assobio sintetizados) |
| 10 | Roteador Wi-Fi | `Roteador.tsx` | `como-funciona-10-roteador` (só narrado, ~50 s) | cabo (pacotes = envelopes com endereço entram pela porta WAN) / processador (lê o endereço; NAT: 1 endereço pra rua, .2/.3/.4 por aparelho, lista de anotações 2D) / rádio (ondas em anel saindo das 2 antenas) / celular (junta os pacotes, vídeo aparece, "0,005 s"); virada: lista enche, trava, desligar apaga (`ligado(t)` apaga LEDs, pacotes e luz) e religa; pacote branco antes do processador, cor do aparelho depois |

Lições: plano aberto 9:16 precisa de distância ~16 para uma peça de ~8 de altura caber abaixo do título; teclado
(largo) pede câmera alta olhando de cima. Explosão: `pointLight` ≤ 30 e véu 2D ≤ 0,22 para não estourar.

Câmbio (#03): `geoEngrenagem(r, n, larg)` faz engrenagem de dentes retos com eixo em X (ExtrudeGeometry + `rotateY`);
para engrenar, mesmo módulo (r = 0,045·n), a de cima com base −π/2 e a de baixo com π/2 − π/n, e a de baixo gira
−ang·nA/nB. Giro variável: `integrar(w, período, t0)` soma a velocidade e corrige no último segundo para o ângulo final
cair num múltiplo do período (loop sem pulo). Peça comprida na horizontal: câmera em diagonal (~45°) e distância ~19.

**Versão narrada** (#03, a pedido do usuário): voz do Imagina Só (`BY2YHOQTNuJ2oMUKv3Kg`, `eleven_v4`, modo faixa,
herdada pelo `novo_projeto.py`). Roteiro de 5 falas (gancho + 1 por etapa) em `docs/como-funciona-roteiro-NN-*.json`,
aprovado antes ("Aprovado, narra"), depois `VSC_EL_BLOCO=220 python ferramentas/narrar.py <id>`. No TSX, a animação de
12 s é esticada para seguir a fala (`animDe(tv)`: gancho = 0..0,8 s do plano aberto, fala k = etapa k), a frase da etapa
vira legenda com a palavra falada em amarelo, voz com `playbackRate` 1,1, som do motor regerado no tempo novo
(`sfx/motor-cambio-narrado.wav`). Número por extenso na fala ("três vezes e meia") e em dígito na tela ("3,5x").
Comp `como-funciona-03-cambio-narrado`: versão final de **~47 s** (usuário quer média de 45 s, roteiro com curiosidade:
gancho "você usa todo dia e nunca viu", mistério "giram mas a roda não mexe. Como?", recompensa e virada final "o motor
morre" com tremor + véu vermelho). 9 falas em `docs/como-funciona-roteiro-03-cambio-v2.json`. `MAPA` liga cada evento da
animação à palavra dita (`em(fala, "palavra")`), câmera própria `QUADROS_N` com closes por fala, etiquetas próprias
(`etiquetasN`), legenda em pedaços de até 7 palavras. ~140 palavras de fala = ~47 s com vel 1,1.

## Mercado (análise de 08/12/2026, yt-dlp, 24 temas PT x EN)

O vácuo é **"o carro por dentro"**: Shorts em inglês com 25–27 mi de views (câmbio/embreagem, turbo) e quase nenhum
Short em português (câmbio 3 mil, turbo 0, carburador 0). Freio ABS: 2,3 mi EN x 231 mil PT. Ar-condicionado: 2,3 mi EN,
0 PT. Objetos de casa (zíper, caneta, geladeira) têm pouca procura até em inglês; coração/corpo é saturado. Ordem
recomendada: 03 câmbio → 04 turbo → 05 freio ABS → carburador → ar-condicionado → motor de moto.

Turbo (#04): closes da versão narrada saem ~38% mais longe que os da versão de 12 s (`afasta(q, 1.38)`), senão peças
cobrem título e legenda; faixa escura (`linear-gradient`) atrás do painel de baixo para a legenda ler por cima de partículas.

**Roteiro vivo (09/12/2026, decisão do usuário)**: todo roteiro passa pela skill `roteiro-vivo` (`docs/guia-roteiro-vivo.md`):
fala com "você", pergunta ao viewer nos 10 s ("quem você acha que…?"), reação "fácil, né? mas calma", um aparte bobo,
comparação do dia a dia no lugar do número seco, frases ≤ 12 palavras, e UMA linha curta pedindo comentário com uma
palavra antes da fala final (teste).

**Padrão do canal a partir do #03**: versão narrada de ~45 s (9 falas, ~140 palavras, curiosidade no gancho, mistério,
recompensa, virada final) é a principal; a de 12 s sem voz pode ser feita no Remotion, mas **em `exportacoes/` fica só a versão principal** (pedido do usuário, 08/12/2026).

ABS (#05): para pulsos sincronizados com palavras repetidas ("aperta, solta, aperta, solta") use `em(fala, palavra, n)`
com a n-ésima ocorrência e marque no `MAPA` os pontos de mínimo/máximo do pulso (mín. em 6,456 + n·0,625, máx. em
6,769 + n·0,625 com 1,6 Hz). Som de narração gerado direto do `MAPA` (`np.interp(t, MV, MA)` dá o tempo de animação).

**Tema é livre** (usuário, 08/12/2026): qualquer coisa por dentro (caneta, carro, moto, barco, objetos do dia a dia), não só peças de carro. Logo e banner do canal: `Marca.tsx` (`como-funciona-logo` 800x800, `como-funciona-banner` 2560x1440) → `exportacoes/como-funciona/marca/`.

Ar-condicionado (#06): movimento contínuo (gás, hélices, ar) separado do tempo de etapa: `QuadroAr` recebe `tm` (tempo
real do vídeo) para o movimento e `te` (tempo do vídeo) para as janelas das etiquetas, com `a/b` das etiquetas narradas
escritos com `em()`/`SV`. Assim trechos de animação comprimidos no `MAPA` não ficam em câmera lenta nem com etiqueta
apagada (o fade de 0,25 em tempo de animação some quando o trecho é curto). Narração curta (34,7 s): `VEL = 1.0` e
`PAUSA = 0.35` s entre falas → 38 s.

Caneta (#07): na narrada o papel anda em tempo de VÍDEO (`andaN`, integral de `escrevendo(animDe(tv))`), passado como
`off` para `QuadroCaneta`; com o tempo de animação, a escrita ficava em câmera lenta quando falas longas cobrem um trecho
curto do loop. `arIni` atrasa o ar até "Sem ar, ela trava". Gancho e virada na mesma peça (furo da tampa) fecham o loop.

Pulverizador (#08): feito direto em tempo de VÍDEO (sem loop de 12 s nem `MAPA`): `vel(t)`/`vazao(t)` por trechos presos
às palavras (`em`), `integral()` para chão e turbina, câmera `QUADROS` com `SV[k]`. Cabeçalho extra nas falas de
recompensa/virada ("✓ DOSE CERTA", "✂ CORTE DE SEÇÕES", fonte 74 se o nome tem mais de 11 letras). Cena grande (trator +
satélite) pede câmera bem longe (~30) para caber entre o título e o painel; plantas escondidas sob o trator.

Turbina (#09): fogo com `Brilho` forte (emissive > 2) vira branco/bege na tela; para chama laranja use cores
vermelho-laranja (`#ff3d0a`) com força ≤ 1,5 e `pointLight` ≤ 11. Pá ampliada ("lupa") fora do motor, ao lado da peça
real, funciona melhor que close dentro do miolo. Nichos em teste (09/12/2026): carro, objetos, agro, aviação; o
usuário quer ≥ 3 vídeos por nicho antes de comparar (views 48 h, % que continuou assistindo, inscritos).

Próximo número livre: **11**.

**Esqueleto obrigatório do roteiro (09/12/2026)**: pessoa no topo → 1ª fala com o que quer + o que atrapalha + prazo → um "só que" a cada degrau → maior problema logo antes do fim → resposta da pergunta inicial só nos últimos ~10%. Detalhes na skill `roteiro-vivo` (seção "Esqueleto") e em `docs/guia-roteiro-vivo.md`.

Roteador (#10): aparelho atrás da peça bloqueia a câmera de trás (TV escondeu a porta WAN): deixar objetos de cena fora da linha câmera→alvo e confirmar nos stills. Ideias: zíper, isqueiro, fechadura, geladeira, descarga do vaso, carburador, embreagem,
bomba d'água, alto-falante, microfone, controle de videogame.
