# Base fixa de cenários

Biblioteca de cenários reaproveitáveis por todas as séries (pedido do Gabriel, 10/12/2026). Quem cuida: skill `cenografo`.
Lista dos 10 cenários (aprovada pelo Gabriel em 10/12): https://claude.ai/artifact/SnLWNUARWSmtw4Qh2jxDE7

1. Floresta · 2. Sala · 3. Quarto · 4. Corredor e banheiro · 5. Cozinha · 6. Quintal e telhado · 7. Rua de bairro · 8. Estrada e carro · 9. Praça · 10. Escola

## Como rodar
`cd base-cenarios && npm install`, depois `node scripts/angulos.mjs floresta` (ângulos em `qa/`) e `python3 scripts/celular.py floresta /mnt/project-files/base-cenarios/` (versões leves).
Os 10 estão prontos em `src/cenarios/` (floresta, sala, quarto, corredor, cozinha, quintal, rua, estrada, praca, escola), cada um com OLHOS, ALVOS, ENCAIXES e SOM.
Floresta, sala, quarto e corredor foram aprovados um a um; do 5 ao 10 o Gabriel mandou salvar como padrão (10/12).
Peças comuns: `casa-pecas.tsx` (dentro de casa), `fora-pecas.tsx` (luz, céu, telhado, poste), `bairro.tsx` (prédios e postes).

## 11. Favela (base-favela) — aprovada pelo Gabriel em 10/12
Mundo ligado, sem cortes: QUARTO → escada de ferro → LAJE → escada de cimento → BECO → ESCADARIA → VIA ÁPIA, com o morro, o mar e o Dois Irmãos ao fundo.
Arquivo `src/cenarios/favela.tsx` (OLHOS, ALVOS, ENCAIXES, SOM, `chao(z)` do terreno, `LuzFavela`, `Favela` com `hora`, `onde`, `jogo`, `fogos`, `pipas`, `rota`). 9 ângulos: `node scripts/angulos.mjs favela`.
Nasceu em Quem Matou Moisés?, mas serve para qualquer série que se passe em favela/morro. A geometria não muda; a série muda só as camadas.
