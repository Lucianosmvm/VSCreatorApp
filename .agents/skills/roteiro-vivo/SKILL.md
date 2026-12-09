---
name: roteiro-vivo
description: Deixa um roteiro de Short (Imagina Só, Como Funciona ou outro canal do VSCreatorApp) falado, conversado e divertido, sem cara de IA — fala com "você", pergunta para quem assiste, falas dos personagens com voz própria, apartes bobos, comparações do dia a dia, escada de situações e frases curtas. Use antes de apresentar qualquer roteiro para aprovação, ou quando o usuário pedir "deixa mais natural/divertido/conversado" ou chamar /roteiro-vivo passando um roteiro ou um tema.
---

# Roteiro vivo

Guia completo, com a análise dos canais de referência: `docs/guia-roteiro-vivo.md`. Leia antes.

## Esqueleto: pergunta → problema → resposta (análise ZeroN, 09/12/2026)

Fonte: vídeo "Seu Roteiro é uma DROGA!" (ZeroN). Ele analisa Natan por Aí, Enaldinho, Manual do Mundo e JoutJout;
análise completa em `docs/guia-roteiro-vivo.md` (seção "Esqueleto"). Vale **antes** das trocas de fala: primeiro a
estrutura, depois o jeito de falar.

0. **Pra quem você fala.** No topo do roteiro, escreva UMA pessoa que precisa desse vídeo e fale só com ela.
   Ex.: "Davi, 11 anos, goleiro ruim do interclasse" ou "quem acha que roteador é só uma caixinha com luz".
   Nada de "galera" nem "pessoal".
1. **PERGUNTA na 1ª fala (até ~3 s no Short, até 15 s no longo).** A fala precisa trazer 3 coisas:
   - **o que quer**;
   - **o que atrapalha**;
   - **até quando** (prazo).

   Pronto: a pergunta "será que consegue?" já está aberta. O começo **não explica o assunto**, ele abre uma pergunta.
   - Imagina Só: "Revanche no sábado, valendo R$50… e você é o pior goleiro da escola."
   - Como Funciona: o resultado, o limite e o prazo. Ex.: "milhares de cartas por segundo… num aparelho do tamanho de um livro".
   - Se faltar um dos 3, escreva uma frase com ele.
2. **PROBLEMA o tempo todo.** Alguma coisa atrapalha a cada:
   - **~6–8 s** no Short de 35 s (cada degrau da escada é um "só que");
   - **~20–30 s** no Short longo de 2:30;
   - **~2 min** no vídeo longo 16:9.

   Ache o primeiro "só que" / "mas" do roteiro. Se não tiver nenhum, falta problema.
   - **O maior problema fica pro fim**, logo antes da resposta. É a virada "E aí…" aos ~85%.
   - No Como Funciona, o problema é o **erro**: o que daria errado sem a peça. "Se a tinta fosse líquida, vazava no seu bolso."
   - Não é inventar drama: o problema é o motivo de alguém ter clicado.
3. **RESPOSTA só no fim.** A pergunta da 1ª fala fecha na **última** coisa que acontece: ganhou a revanche, o vídeo apareceu, a escotilha abriu.
   - Ache a frase que responde a pergunta do começo. Se ela vem no meio e não sobra problema depois, o público já pode sair.
   - Para consertar, leve a frase pro fim ou deixe um problema aberto até lá.
   - Com loop: a resposta vem no penúltimo segundo e a última fala volta para a 1ª, abrindo a pergunta de novo.
4. **O título conta um pedaço da história** com verbo ou desafio ("o último a sair", "atravessei", "conseguimos"),
   mas sem entregar o problema do meio.

Checklist do esqueleto (todos):
- pessoa no topo
- 1ª fala com quer + atrapalha + prazo
- um "só que" a cada degrau
- maior problema logo antes da resposta
- resposta da pergunta inicial nos últimos ~10% do vídeo

## Passo a passo

1. Escreva (ou pegue) o roteiro na regra do canal (duração, gancho, virada, loop) **em cima do esqueleto acima**
   (pessoa → pergunta → problemas → resposta no fim).
2. Passe cada fala por estas trocas:
   - 3ª pessoa / redação → "você", presente, como amigo contando ("Você abre o app e… pronto.").
   - Frase de 12+ palavras → 2 frases curtas com "aí", "né", "olha", "pronto", reticências.
   - Número seco → comparação do dia a dia (mochila, geladeira, arroz e feijão, sala de aula).
   - Fala relatada da mãe ("a mãe disse: X") → fala dela, com `quem: "mae"` (Imagina Só).
3. Garanta no vídeo inteiro (checklist, ≥ 6 de 8):
   "você" na 1ª frase · pergunta ao viewer nos primeiros 10 s · fala de personagem ou reação ("Fácil, né? Mas calma.")
   · um aparte bobo · uma comparação do dia a dia · escada (Dia 1, Dia 2… / 10, 9, 8…) · nenhuma frase > 12 palavras
   · leitura em voz alta sem soar como redação.
4. Final: mantenha o loop + UMA linha de até ~2 s, dentro da piada, pedindo comentário com uma palavra
   ("Comenta banho se a sua mãe faria igual."), logo antes da última fala que fecha o loop. Nunca pergunta genérica.
   (Liberado pelo usuário em 09/12/2026 como teste: comparar retenção no fim com os vídeos sem a linha.)
5. Mostre o roteiro em tabela (quem · fala · o que aparece) com uma linha antes: **"Pra quem: … · Pergunta: … · Resposta na fala N"**,
   e espere "Aprovado, narra".

## Narração

- Só narrador (Como Funciona): `novo_projeto.py` + `narrar.py`, como sempre.
- Com personagens (Imagina Só): cenas com `quem` (`narrador`, `mae`, `davi`, `pai`, `avo`) e
  `python ferramentas/narrar_dialogo.py <id>` (vozes em `VOZES`; `narrador` = voz do canal). No TSX, a legenda
  marca quem fala (ex.: 👑 e cor rosa para a mãe) e a boca do boneco usa `fala(t, início, fim)` da cena dele.

Exemplo pronto: `docs/imagina-so-roteiro-38-v2-dialogo.json`.
