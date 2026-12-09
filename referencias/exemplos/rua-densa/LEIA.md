# Teste: rua de bairro densa (09/12/2026)
Rascunho feito para mostrar ao Gabriel que dá para ter a densidade da referência 3 (`referencias/referencia-policia.md`)
com o acabamento da casa (toon em 4 degraus, sombras, névoa). Ainda NÃO é modelo oficial: só vira `modelos/` se o Gabriel aprovar.

- Rodar: copie para `src/` de uma série que tenha `src/mundo/` (pecas, acabamento, Personagem) e registre `Rua` (ver `index.ts`).
- Truque: fachada = caixa + uma textura de canvas (janelas, porta de aço pichada, vitrine) com brilho só nas janelas acesas.
  Relevo 3D só no que fica perto (placas, toldos, ar-condicionado, postes, fios, carros, bar, orelhão, árvores).
- Render na nuvem: ~6 s por quadro (1080x1920, swangle).
- Resultado: `referencias/folhas/rua-densa-teste.jpg`.
