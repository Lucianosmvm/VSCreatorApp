# Guia do roteiro vivo (falado, conversado, sem cara de IA)

Análise de 09/12/2026: transcrições automáticas dos Shorts mais vistos de 4 canais
(Vida de Bloco, 200–540 mil; Skylox Story, 1,3–3,6 mi; Ciência Todo Dia, 4,6–5,7 mi; Manual do Mundo, 2–4 mi)
comparadas com os nossos roteiros (#36–#38 do Imagina Só e #07–#09 do Como Funciona).

## O que eles fazem e nós não

| Padrão | Nos canais grandes | Nos nossos roteiros |
|---|---|---|
| **Personagem fala** | 30–50 % das falas são da mãe/pai/filho, com voz própria (">>" na legenda). A mãe responde, reclama, pede. | 100 % narrador, em 3ª pessoa: "a mãe disse: …". |
| **Conversa com quem assiste** | Pergunta direta no meio ("quem você acha que sobrevive?"), "clica em curtir se você já…", "pensa comigo". | Quase nunca; frases de afirmação. |
| **Respostas a si mesmo** | "Bem fácil, né? Mas calma." / "Que bom que você perguntou." | Não. |
| **Piada de canto (aparte)** | Comentário bobo no meio da explicação ("não é pra comer", piada de futebol). | Só o fato. |
| **Coisa do dia a dia** | "Se você é do tipo que esquece comida na geladeira…", "arroz e feijão". | Comparações técnicas ("menor que um alfinete" é o máximo). |
| **Escada de tempo** | "Dia 1… Dia 2…" ou contagem regressiva "Segundo 10, 9…" com uma situação mais absurda por degrau. | Às vezes (#37). |
| **Final** | Uma linha curta *dentro da piada* pedindo comentário ("comenta X que eu te dou…", "comenta loop se viu duas vezes"), às vezes no meio ("quem se inscrever ganha uma coroa"). | Proibido CTA no fim. |
| **Ritmo** | Frases de 3–8 palavras, cortadas. Muito "aí", "né", "tá", "olha". | Frases de 10–18 palavras, gramática certinha. |

## Regras novas (valem para os dois canais)

1. **Fale com "você", no presente, como amigo contando.** "Você abre o YouTube e… pronto: anúncio de 5 minutos."
   Nada de texto de redação ("É que a sua mãe virou a dona…" → "Sabe por quê? Sua mãe comprou o YouTube.").
2. **Coloque a voz dos personagens** (Imagina Só): 3–6 falas curtas da mãe (e do filho) no meio da narração,
   com a voz da Dona Rosa (`quem: "mae"`). A mãe fala as frases típicas de mãe *ela mesma*: "Desliga esse celular!",
   "Em casa a gente conversa." O narrador só costura.
3. **Uma pergunta para quem assiste nos primeiros 10 s** e outra no meio (não no fim):
   "Você aguentaria?", "Quem ganha, você ou a formiga?", "Já aconteceu com você?".
4. **Uma reação ao próprio texto por vídeo**: "Fácil, né? Mas calma.", "Parece mentira, né?", "Pois é."
5. **Um aparte bobo por vídeo** (meia frase, fora do assunto, para dar personalidade): "não tenta isso em casa",
   "sim, a sua mãe também faria isso".
6. **Comparação do dia a dia** no lugar de número seco: "40 vezes" → "como espremer o ar de um quarto inteiro dentro
   de uma mochila".
7. **Escada**: em vez de lista de regras soltas, degraus que sobem (Dia 1 → Dia 2…, 10 → 9 → 8…).
8. **Frases curtas, com marcadores de fala** ("aí", "né", "olha só", "pronto", "tá?"), reticências para a pausa,
   interjeição ("ai", "eita", "opa"). Máx. ~10 palavras por frase; uma ideia por frase.
9. **Final**: o loop continua, mas pode entrar UMA linha de até ~2 s *dentro da piada* pedindo comentário
   ("Comenta 'banho' se a sua mãe também faz isso.") — nunca pergunta genérica ("e você, o que acha?").
   Teste A/B: alternar vídeos com e sem essa linha e comparar retenção no fim.
10. **Teste "leia em voz alta"**: se soa como texto de apresentação, reescreva. Se um amigo falaria igual no áudio
    do WhatsApp, está bom.

## Como fazer na prática

- **Imagina Só com diálogo**: roteiro no formato de falas (`quem`/`texto`, como o LÁ EM CASA) e
  `python ferramentas/narrar_dialogo.py <id>` — `narrador` = voz do canal, `mae` = Dona Rosa, `davi` = filho.
  A legenda mostra quem fala (cor/ícone da mãe).
- **Como Funciona**: continua 1 voz (narrador), mas com perguntas, "pensa comigo", aparte e comparação do dia a dia.
- **Checklist antes de mandar o roteiro para aprovação** (≥ 6 de 8):
  [ ] "você" na 1ª frase · [ ] pergunta ao viewer nos 10 s · [ ] fala de personagem / reação "né? mas calma"
  · [ ] aparte bobo · [ ] comparação do dia a dia · [ ] escada · [ ] nenhuma frase > 12 palavras
  · [ ] lido em voz alta sem soar como redação.

## Antes → depois

**Como Funciona #09 (turbina)**
- Antes: "Na frente, um ventilador maior que um carro puxa o ar pra dentro."
- Depois: "Olha o tamanho desse ventilador. Cabe um carro aqui dentro. Sério."

**Imagina Só #38 (mãe dona do YouTube)**
- Antes (narrador): "O botão de pular virou: arrumar o quarto."
- Depois (diálogo): NARRADOR "Aí você procura o botão de pular…" · MÃE "Pular? Pula pro quarto e arruma essa bagunça!"


## Esqueleto: pergunta, problema, resposta (ZeroN, analisado em 09/12/2026)

Vídeo "Seu Roteiro é uma DROGA! (corrija isso)" (ZeroN, 4:19, https://www.youtube.com/watch?v=AFLho0k4lhg).
Ele mostra que 3 vídeos brasileiros gigantes, de assuntos diferentes, usam as mesmas 3 peças.
Funciona também em vídeo só de narração. Resumo, com as nossas palavras:

| Peça | O que achamos | O que funciona | Exemplo citado | Regra de bolso | Como conferir no roteiro |
|---|---|---|---|---|---|
| **Pergunta** | "o começo explica o assunto" | o começo abre uma pergunta: **o que quer + o que atrapalha + até quando** | Natan atravessa a ilha com R$1 antes do pôr do sol (50 km) → "será que chega?" | — | ler os primeiros 15 s; faltou um dos 3, escrever a frase |
| **Problema** | "vídeo bom é quando dá tudo certo" | algo atrapalha a cada ~2 min, e o maior fica pro fim | Natan: ninguém compra, banho no cachorro, a gasolina da carona acaba no fim. Enaldinho: o carro vira sauna, enche de isopor, cada aperto faz alguém desistir | "você não fica pelo carro, fica pra ver quem sai" | procurar o 1º "só que" |
| **Resposta** | "o fim é a hora de se despedir" | a pergunta do começo só fecha no fim | Natan chega à praia aos 14:00 de 14:30. Manual do Mundo: 4 anos, "CONSEGUIMOS!!!" no título e ainda prende até a escotilha abrir | — | achar a frase que responde o começo; se está no meio, levar pro fim ou deixar um problema aberto |
| **Pra quem** | — | vem antes das 3 peças: falar com **uma** pessoa | JoutJout: "você, que tá num relacionamento abusivo… saia já!" | — | nome de uma pessoa no topo do roteiro |

Mais duas observações do vídeo:
- **Títulos** com verbo ou desafio já contam um pedaço: "atravessei", "o último a sair", "conseguimos".
- **Em tutorial** (o nosso Como Funciona), a pergunta é "resultado + limite + prazo" e o problema é o erro do jeito comum.

O próprio vídeo usa a técnica:
- cada peça abre com "o que todo mundo acha: … Não.";
- fecha com uma "regra de bolso";
- termina abrindo um problema novo para puxar o próximo vídeo.

### Como aplicamos

**Imagina Só curto (35 s, loop):**
- Fala 1: quer + atrapalha + prazo. Ex.: "Você tem 5 segundos de poder… e a sua mãe já jogou o chinelo".
- Cada degrau da escada (Dia 1, 2, 3) é um "só que" novo.
- A virada "E aí…" é o maior problema.
- A resposta vem na penúltima fala, e o loop reabre a pergunta.

**Imagina Só longo (~2:30, formato Quase Possível):**
- Fala 1 no clímax: "e hoje ele vai te render R$50".
- Rival + aposta + prazo ("revanche no sábado") até 15 s.
- Teste ou treino com um "só que" a cada 20–30 s.
- A resposta (ganhou?) só nos últimos 10 s, depois o rodapé "Pena que…".

**Como Funciona (~45 s):**
- O gancho é a pergunta: um mistério com um limite.
- Cada etapa tem um "se não fosse isso, daria errado".
- A resposta do mistério vem na fala 8 ou 9, não na 3.

Revisão dos últimos roteiros:
- **#41 The World:** a pergunta abre sem prazo e sem objetivo; cada "dia" tem problema.
- **#42 Infinito:** tem as 3 peças, e é o modelo a seguir.
- **CF #10 Roteador:** a pergunta "como chega no aparelho certo?" fecha na fala 6 (de 9); depois a virada abre uma pergunta nova. Para ficar melhor, abrir a pergunta da tomada já no gancho.
