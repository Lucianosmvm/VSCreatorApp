---
name: roteiro-vivo
description: Deixa um roteiro de Short (Imagina Só, Como Funciona ou outro canal do VSCreatorApp) falado, conversado e divertido, sem cara de IA — fala com "você", pergunta para quem assiste, falas dos personagens com voz própria, apartes bobos, comparações do dia a dia, escada de situações e frases curtas. Use antes de apresentar qualquer roteiro para aprovação, ou quando o usuário pedir "deixa mais natural/divertido/conversado" ou chamar /roteiro-vivo passando um roteiro ou um tema.
---

# Roteiro vivo

Guia completo, com a análise dos canais de referência: `docs/guia-roteiro-vivo.md`. Leia antes.

## Passo a passo

1. Escreva (ou pegue) o roteiro na regra do canal (duração, gancho, virada, loop).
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
5. Mostre o roteiro em tabela (quem · fala · o que aparece) e espere "Aprovado, narra".

## Narração

- Só narrador (Como Funciona): `novo_projeto.py` + `narrar.py`, como sempre.
- Com personagens (Imagina Só): cenas com `quem` (`narrador`, `mae`, `davi`, `pai`, `avo`) e
  `python ferramentas/narrar_dialogo.py <id>` (vozes em `VOZES`; `narrador` = voz do canal). No TSX, a legenda
  marca quem fala (ex.: 👑 e cor rosa para a mãe) e a boca do boneco usa `fala(t, início, fim)` da cena dele.

Exemplo pronto: `docs/imagina-so-roteiro-38-v2-dialogo.json`.
