# Modelo de história: Skylox Story (@SkyloxStory)

Análise de 04/12/2026. Canal de referência: https://www.youtube.com/channel/UCAC8vUH_ApYDppT_bEP-gcw
(251 mil inscritos, 30 vídeos). Usamos **só a estrutura das histórias**; o visual continua o do Imagina Só
(3D de bloco, família fixa, paleta e kit de `remotion/src/imaginaso/`). Nunca copiar tema, personagem ou piada de um vídeo deles.

## Mais vistos (Shorts, "Em alta")

| Views | Título |
|---|---|
| 3,6 mi | What If MOM Gave You 10 Seconds of Roblox? ⏰ (50 s) |
| 1,7 mi | What If Your BEST FRIEND Quit Roblox? 💔 (55 s) |
| 1,4 mi | What If Your MOM Started Playing Roblox? 😳 (51 s) |
| 1,3 mi | What If You Got 1 ROBUX Every Time You Blinked? 👀 |
| 803 mil | What If Your PET Swallowed Your MOM in Roblox? 😱 |
| 788 mil | What If You NEVER Stopped Playing Roblox? 🎮 |
| 742 mil | What If Your DAD Became the NOOB KING? 👑 |
| 338 mil | E se o seu PROFESSOR jogasse Roblox? 🍎 (versão PT) |

## A fórmula

1. **Título:** `E se + [PESSOA/COISA em MAIÚSCULAS] + universo conhecido + 1 emoji`. Mãe é o tema que mais rende.
2. **Regra com número no 1º segundo:** a premissa vem com uma restrição concreta ("10 segundos", "1 Robux por piscada").
3. **Contador na tela o vídeo inteiro:** no top 1, um relógio `0:10 → 0:01` fica no alto o tempo todo. Gera tensão e
   faz cada cena valer um "passo" da contagem. No nosso kit: painel 2D local (como o HUD de dia/QI do #04/#06).
4. **Escalada de realização de desejo:** cada passo é maior que o anterior (fase 100 → 999.999.999 moedas → multidão
   com coroas). Cada cena = um ganho mais absurdo.
5. **Virada no fim com a mãe** ("por que a mãe vive gritando 'de novo não'?") que reinicia a história.
6. **Final em loop literal:** o contador volta ao começo. Bate com a nossa regra de loop.
7. **Convite para comentar SÓ na descrição:** "Comenta LOOP se você assistiu mais de uma vez 🔁". Barato e casa com o loop.
8. **Emoção às vezes, não só piada:** "melhor amigo saiu do jogo 💔" foi o 2º mais visto. Vale testar um episódio de coração.

## O que NÃO importar

- Duração de 50–55 s: nossos dados (análise de 30/11) mostram 33–38 s melhor. Mantém 33–38 s até testar.
- Visual 2D de desenho, legendas de 1 palavra, fundo radial de HQ: o visual é o nosso.
- Personagens de jogo/marca desenhados: marca só na fala/título.

## Como aplicar num roteiro do Imagina Só

- Cena 1: premissa + número (`"Sua mãe parou o tempo e disse: você tem 10 segundos."`).
- Cenas 2–6: contagem andando, um ganho maior por cena (o contador na tela muda junto).
- Cenas 7–10: virada (a mãe tinha outro plano) e a conta chega.
- Cena 11: a mãe reinicia a regra → contador volta ao 10 → loop.

## Por que retém e converte mais que o Imagina Só (análise de 04/12/2026)

Fonte: dados públicos dos dois canais (views, curtidas, duração, data) + grades de 12 quadros tiradas do player
(Skylox: "MOM Started Playing Roblox", "MOM Gave You 10 Seconds"; Imagina Só: "Mãe dona do Roblox", "Papai Noel").
CTR e retenção do Skylox não são públicos: o que segue é inferência por quadros e por curtida/view, não dado do Studio.

### Números

| | Skylox (18 Shorts) | Imagina Só (21 Shorts) |
|---|---|---|
| Duração | 50–59 s (todos) | 32–53 s (hoje 32–36) |
| Curtidas / views | 1,5% a 6,2% (top: 2,4%) | 0,8% a 2,2% (maioria ~1,3%) |
| Idioma | inglês (o título em PT é tradução automática do YouTube) | português |
| Tema | quase tudo Roblox/Minecraft | variado |
| Mais recentes | 13 mil–58 mil (também caiu depois dos hits de outubro) | 1–3 mil |

Parte da diferença de alcance é mercado (inglês, público infantil global de Roblox), não retenção.
O que dá para copiar está abaixo, em ordem de impacto provável.

### 1. Primeiro quadro: rosto em close vs. plano aberto
- **Skylox:** 0,1 s já é o rosto da mãe ocupando ~70% da tela, expressão forte (fone gamer, olho estrábico, dentes).
- **Nosso:** plano aberto, personagem pequeno, cenário ocupa a tela (trono vazio no #02; casa e telhado no #19).
- **Fazer:** quadro 0 = close no rosto do personagem principal em expressão extrema, fundo simples.

### 2. Ritmo de 0 a 3 s
- **Skylox:** troca de expressão/plano a cada ~0,7 s (cara séria → zangada → olho girando → sorriso maníaco → corte).
- **Nosso #19:** o mesmo plano parado de 0,1 a 2,5 s. No #02, o mesmo plano parado até a mãe aparecer em 2,5 s.
- **Fazer:** 3–4 mudanças visíveis nos 3 primeiros segundos (expressão, zoom, corte, objeto entrando).

### 3. Expressão do rosto
- **Skylox:** sobrancelha, boca em vários formatos, olhos girando, olhos vermelhos, lágrima. Cada fala tem cara própria.
- **Nosso:** rosto de bloco quase sempre neutro (2 pontos + boca pequena). O exagero está no corpo e nos objetos, não na cara.
- **Fazer (no nosso estilo):** ampliar `expr` do `Boneco3D`: olhos grandes/estrábicos/espirais, sobrancelhas, boca aberta
  com dentes, gota de suor, lágrima, bochecha vermelha. É a mudança visual com mais retorno e não troca o estilo 3D de bloco.

### 4. Cor e contraste
- **Skylox:** saturado e claro (lilás, verde, amarelo, céu azul-vivo), contorno grosso.
- **Nosso (#19):** pôr do sol bege/marrom, paredes bege; personagem se mistura no fundo.
- **Fazer:** fundos mais claros e saturados; personagem com cor que contraste com o fundo; menos cena de entardecer.

### 5. Legenda
- **Skylox:** 1–2 palavras, enormes, no centro, palavra-chave colorida (rosa/verde/amarelo) e com contorno.
- **Nosso:** até 6 palavras em 2 linhas, embaixo, branco/amarelo; e banners no alto ao mesmo tempo (#02).
- **Fazer (testar):** palavra-chave grande colorida no centro; legenda de leitura menor embaixo. Sem banner repetindo a fala.

### 6. Arco de história em vez de lista de piadas
- **Skylox:** protagonista com transformação ("DAY 1" noob → zangada → rainha nº 1), e em ~45 s uma virada
  "And then…" com um gancho novo (chat: "[SERVER] Grandma has joined the game"). Só depois volta ao início (loop).
- **Nosso:** sequência de gags independentes; o final é só a última piada.
- **Fazer:** estrutura começo (regra) → subida (vitórias) → **"E aí…" (virada aos ~85%)** → desfecho que reinicia.
  A virada é o que segura quem já estava pronto para passar.

### 7. Duração
- Skylox tem 50–59 s em todos os vídeos e mesmo assim faz milhões. Com o arco do item 6, há mais tempo assistido por view.
- Os nossos dados (30/11) favorecem 33–38 s, mas eram vídeos sem arco. **Testar 1 vídeo de 45–50 s com arco + virada**
  e comparar retenção e tempo médio com os de 35 s.

### 8. Pagamento emocional (curtidas)
- Curtida/view 2–3× maior no Skylox. Os temas tocam um desejo (ganhar Robux, virar rei, mãe gamer que vence) ou o coração
  ("melhor amigo saiu 💔"). Os nossos terminam em castigo/piada.
- **Fazer:** fim com vitória ou ternura de vez em quando (a mãe vence por você, o filho ganha algo), não só bronca.

### Ordem sugerida de teste
1. Abertura: close no rosto + 3–4 mudanças em 3 s (vale para todo vídeo novo).
2. Expressões novas no `Boneco3D`.
3. Paleta mais clara e saturada.
4. Arco com virada "E aí…".
5. Legenda com palavra-chave grande (A/B com a atual).
6. Um vídeo de 45–50 s.
