# Quem Matou Moisés?

Série nova do Gabriel (bíblia enviada por ele em 10/12/2026). Episódios conforme a audiência.
Regras próprias da bíblia: plano-sequência SEM CORTES (só o piscar da morte), loop do mesmo domingo, sotaque carioca natural na voz.
Cenário: "base-favela" (QUARTO → escada de ferro → LAJE → escada de cimento → BECOS → escadaria → VIA ÁPIA), conectada e fixa para todos os episódios. Prévia dos 4 ambientes vai ao Gabriel antes de animar (pedido da bíblia).

| Etapa | Episódio | Situação | Data | Observação |
|---|---|---|---|---|
| A1 Bíblia | — | aprovado | 2026-12-10 | Escrita e enviada pelo Gabriel. Salva em docs/01-biblia.md. |
| A2 Roteiro | ep01 | aprovado | 2026-12-10 | "O mesmo domingo", seção 5 da bíblia. revisor-roteiro: 2 rodadas, ajustes feitos. 32 falas, ~2 min. |
| A7 Fichas | — | aprovado | 2026-12-10 | 8 personagens (camadas em base-personagens/src/elenco.ts). revisor-quadros: ajustes feitos. |
| A4 Casting | — | automático | 2026-12-10 | Gemini: Moisés Fenrir, Tchelo Charon, Lara Kore, Socorro Sulafat, Pipoca Leda, Narrador Rasalgethi, Todos Iapetus (sotaque no style). |
| A5 Narração | ep01 | aprovado | 2026-12-10 | 30 arquivos Gemini (+2 reaproveitados). moises-10 e 17 refeitos (saíram palavras erradas). |
| A3 Decupagem | ep01 | aprovado (revisor) | 2026-12-10 | 42 planos, ~122 s, plano-sequência. |
| A8 Animação | ep01 | pronta para renderizar no PC | 2026-12-10 | composição Ep01; revisor-quadros APROVADO (rodada 2). Render: skill render-pc, `npx remotion render Ep01 out/ep01.mp4`. |
| A6 Som | ep01 | aprovado (ep01 aprovado inteiro) | 2026-12-10 | scripts/som.py (sintetizado). |
| A10 Thumbnail | ep01 | aprovada (revisor) | 2026-12-10 | composição Thumb01 (quadro 0, salvo em qa/thumb-frame.jpg); `python3 scripts/thumbnail.py qa/thumb-frame.jpg public/fontes/BarlowCondensed-ExtraBold.ttf out/thumb-ep01.jpg "PARTE 1" "ELE TEM MEU ROSTO" "MORRI 2 VEZES" "NO MESMO" "DOMINGO"`. |
| Render PC | ep01 | feito | 2026-12-10 | qualidade máxima, 122,3 s, NVIDIA GeForce GTX 1650 (11 min) |
| Base-favela | — | aprovado | 2026-12-10 | Virou base fixa (base-cenarios/LEIA.md, item 11). |

## Desempenho
| Episódio | Audiência | Opção vencedora | Data |
|---|---|---|---|

## Decisões do Gabriel
- 10/12: o nome do protagonista se ESCREVE "Moyses" (etiqueta, legendas, fichas); a voz fala "Moisés" (nas falas do roteiro continua com acento, para a pronúncia).
- 10/12: ep01 aprovado ("ficou bom"). Renderizado no PC: qualidade máxima, 122,3 s, GTX 1650 (11 min).
- Ajustes para os PRÓXIMOS episódios (o ep01 fica como está):
  - Objeto na mão tem que ter uso: se o Moyses pega o latão, ele bebe. Nada de pegar um segundo latão e ficar segurando os dois sem motivo.
  - Quando ele fala com as pessoas, a voz é em tom normal, assustado, e não sussurrada. Sussurro e tom de pensamento só nas falas "pensando".
  - O sósia (Sorridente) tem que ser parecido de verdade com o Moyses (mesmo rosto, cabelo e roupa). No ep01 ele não parecia em nada.
  - As falas precisam fazer sentido na cena: no ep01, o Moyses olha para o sorridente e pergunta "onde?", e isso não fez sentido.
  - Levado para as skills roteirista, vozes, diretor-de-cena, diretor-de-arte, animador e para os revisores de roteiro, decupagem e quadros.
| Limpeza | eps antigos | feita | 2026-12-15 | modelos/limpar_episodios.py (pedido do Gabriel) |
