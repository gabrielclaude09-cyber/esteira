# As Duas Cidades
| Etapa | Episódio | Situação | Data | Observação |
|---|---|---|---|---|
| A1 Bíblia | — | entregue pelo Gabriel; completada e aprovada pelo revisor-roteiro | 2026-12-08 | ep01 feito fora da esteira (PC do Gabriel) |
| A7 Fichas | — | aprovado (revisor-quadros, 3 rodadas) | 2026-12-08 | 6 fichas + escala em qa/fichas (Davi, Mãe, Bento, Prefeito, Molhado, Molhada) |
| A2 Roteiro | ep02 | APROVADO pelo Gabriel | 2026-12-08 | "Os 300 degraus", 35 falas, ~98 s |
| A3 Decupagem | ep02 | aprovado (revisor-decupagem, 2 rodadas) | 2026-12-08 | 30 planos |
| A4 Vozes (casting) | — | teste aprovado pelo Gabriel | 2026-12-08 | Davi Fenrir, Mãe Kore, Bento Leda, Prefeito Algieba, Molhados Enceladus (Gemini) |
| A5 Narração | ep02 | aprovada (Gabriel liberou aprovar automático, 08/12) | 2026-12-08 | 35 falas no Gemini, total 98,4 s; src/tempos.json montado |
| A6 Som | ep02 | aprovado automático (Gabriel liberou, 08/12) | 2026-12-08 | mix.wav -18 LUFS, pico -1,9 dBFS; voz ≥7 dB acima do fundo; impacto = estalo de água (plano 14) |
| A8 Prévia | ep02 | aprovada automático (Gabriel liberou, 08/12) | 2026-12-08 | out/previa-ep02.mp4 (quadros 0–719) |
| A10 Thumbnail | ep02 | feita | 2026-12-08 | Frame limpo (composição Ep02Limpo, quadro 1956: o Prefeito sorrindo atrás do portão, plano 25) + `scripts/thumbnail.py`. "PARTE 2" / "AS DUAS CIDADES" / "300 DEGRAUS" / "SEM" / "PISCAR". out/thumb-ep02.jpg |
| A9 Editor | ep02 | revisão final feita (revisor-quadros, 2 rodadas) | 2026-12-08 | (era) PRONTO PARA RENDERIZAR no PC: ramo claude/project-thread-38xrw2, composição Ep02, skill render-pc |
| A9 Ajuste | ep02 | em ajuste | 2026-12-09 | Gabriel reprovou o render do PC: ambiente pobre, céu cinza, cortes na subida, zoom no rosto lá em cima, Molhados sem medo. Feito: Molhados novos, céu/névoa/fundo do mar, festa em cima, subidas aceleradas à vista (sem escurecer), plano aberto da Cidade de Cima, Prefeito a ~3 m. Fichas e lugares mandados em /mnt/project-files/duas-cidades/ajuste-ep02/. Gabriel aprovou fichas e lugares (09/12 00h55) e dispensou a prévia. Revisão final automática (revisor-quadros) feita e corrigida (virada final pela esquerda, legenda fora dos rostos, mar azul-escuro). Thumbnail refeita (quadro limpo 82,3 s). PRONTO PARA RENDERIZAR no PC: ramo claude/project-thread-38xrw2, composição Ep02, skill render-pc. |
| A2 Roteiro | ep03 | APROVADO pelo Gabriel | 2026-12-10 | "O farol" (FINAL), 35 falas, ~171 palavras. Opção vencedora do ep02: 🔴 PULAR O PORTÃO (Gabriel, card 10/12) |
| Lugares | ep03 | APROVADOS pelo Gabriel; feitos (src/mundo/Final.tsx, composição CenariosEp03) | 2026-12-10 | prefeitura por dentro, mirante + bondinho, mar de volta, farol grande, facho, amanhecer; folhas em qa/cenarios-ep03 |
| A3 Decupagem | ep03 | aprovado (revisor-decupagem, 3 rodadas) | 2026-12-10 | 29 planos, cartão no 29 |
| A5 Narração | ep03 | APROVADA pelo Gabriel | 2026-12-10 | 35 falas no Gemini + pausas de ação (pausas.json); total 106,5 s; src/tempos.json montado |
| A6 Som | ep03 | enviado ao Gabriel (aguardando) | 2026-12-10 | scripts/som.py 03 -> public/sons/ep03/mix.wav (-18 LUFS); celular: /mnt/project-files/duas-cidades/ep03/som-ep03.mp3 |
| A7 Animação | ep03 | feita; revisão de quadros (revisor-quadros) aplicada | 2026-12-10 | src/cenas/ep03.tsx, src/Episodio3.tsx; composições Ep03 / Ep03Limpo / Ep03Quadros. Prévia dispensada (regra do Gabriel) |
| A10 Thumbnail | ep03 | feita | 2026-12-10 | Ep03Limpo 76 s (a mãe de frente) + scripts/thumbnail.py (ENQUADRE=155,330,1.4). "PARTE 3" / "AS DUAS CIDADES" / "A MÃE" / "VOLTOU" / "MESMO?". out/thumb-ep03.jpg |
| A9 Final | ep03 | PRONTO PARA RENDERIZAR no PC (depois do ok do som) | 2026-12-10 | ramo claude/project-thread-e7hr36, composição Ep03, skill render-pc. Falta: Gabriel aprovar o som (A6), renderizar e aprovar o vídeo (A9) |

## Desempenho
| Episódio | Views | Opção vencedora | Data |
|---|---|---|---|
| ep01 | boas (abaixo da Noite Feliz) | 🔴 CORRER PRA ESCADARIA | 2026-12-08 |
| ep02 | engajou bem, sem viralizar (série encerra no ep03, decisão de 10/12) | 🔴 PULAR O PORTÃO COM O BENTO | 2026-12-10 |

Render final: no PC do Gabriel, skill render-pc (decisão de 08/12).

Regra de vida da série: ep01 foi bom → série segue. Gabriel quer pelo menos ~4 episódios a mais (08/12).
