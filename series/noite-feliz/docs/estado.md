# Noite Feliz

A Parte 1 foi feita no PC do Gabriel, fora da esteira (vozes Gemini, 41 falas, 114,5 s). Na nuvem só existem a bíblia e o roteiro dela (enviados pelo Gabriel em 08/12/2026). Opção vencedora da Parte 1: 🔴 CORRER PRO QUARTO DA VÓ.

Decisão do Gabriel (08/12/2026): a Parte 2 **não segue o modelo de animação da Parte 1**: anima no estilo 3D da esteira (como Show de Calouros). Personagens e cenário 3D feitos na nuvem (A7).

| Etapa | Episódio | Situação | Data | Observação |
|---|---|---|---|---|
| A1 Bíblia | — | aprovado | 2026-12-08 | Escrita e enviada pelo Gabriel. Vozes do Gemini já escolhidas na bíblia (casting feito). |
| A2 Roteiro | ep02 | **aprovado pelo Gabriel** | 2026-12-08 | 34 falas, ~163 palavras, ~105 s previstos. APROVADO pelo revisor-roteiro (2ª rodada). Cópia: /mnt/project-files/noite-feliz/roteiro-ep02.md |
| A3 Decupagem | ep02 | aprovado | 2026-12-08 | 29 planos; aprovada pelo revisor-decupagem (2ª rodada). Sem corte até o cartão. |
| A4 Casting de vozes | — | feito | 2026-12-08 | Vozes prontas do Gemini da bíblia (as mesmas da Parte 1), sem Voice design: scripts/falas.py → public/voz/ep02/falas.json. |
| A5 Narração | ep02 | **aprovada pelo Gabriel** | 2026-12-08 | 34 falas no Gemini (gemini/bruto/*.wav; scripts/vozes_gemini.py todas, nunca gera de novo o que existe) → normalizar_vozes.sh (atempo 1,2, -16 LUFS) → montar_tempos.py: 99,4 s. Léo calado 6,3 s só na tela preta do sino (exceção da bíblia). Efeitos de telhado e telefone ficam para o som. Para ouvir: /mnt/project-files/noite-feliz/narracao-ep02.mp3 |
| A6 Som | ep02 | **aprovado pelo Gabriel** | 2026-12-08 | `scripts/som.py 02` → `public/sons/ep02/mix.wav` (sintetizado, sem créditos; usa os sons genéricos do som.py do Show de Calouros). -18,1 LUFS, pico -2,3 dBFS; SINO (0:37) é o maior pico; voz 7,1 dB acima do fundo no pior trecho, 16,5 dB na mediana. Voz do pai/tio no telefone com passa-banda; pai e mãe no telhado abafados. "Noite Feliz" cantarolada (domínio público). Cópia: /mnt/project-files/noite-feliz/som-ep02-mix.mp3 |
| A7 Visual (personagens e cenário) | ep02 | **aprovado pelo Gabriel** | 2026-12-08 | `src/mundo/Personagem.tsx` (7 personagens) e `src/mundo/Casa.tsx` (quarto de hóspedes com armário de veneziana, corredor, quarto da vó; ALVOS da decupagem). Fichas: `node scripts/fichas.mjs` → qa/fichas (revisor-quadros 1ª rodada: 14 ajustes, corrigidos). Cenário: `node scripts/cenarios.mjs` → qa/cenarios. Gabriel pediu para ver antes da prévia: /mnt/project-files/noite-feliz/fichas/ e cenario/. Alturas sem gorro/chifres. |
| A8 Prévia | ep02 | **aprovada pelo Gabriel** (animação) | 2026-12-08 | Planos 01–09 (0–30 s) em `src/cenas/ep02.tsx` + `src/Episodio.tsx` (composição Ep02). revisor-quadros 1ª rodada: 9 ajustes, corrigidos. `npx remotion render Ep02 out/previa-ep02.mp4 --frames=0-719`. Celular: /mnt/project-files/noite-feliz/previa-ep02-celular.mp4. Do plano 10 em diante a câmera ainda está parada (animar depois da aprovação). |
| A9 Vídeo final | ep02 | **aprovado pelo Gabriel** | 2026-12-08 | Planos 10–28 animados; legendas (etiqueta + fala na cor), selo PARTE 2, olhos fechados (plano 13 preto, fresta no 14), pulso, glitch, cartão congelado no plano 29. revisor-quadros 1ª rodada: 3 ajustes, corrigidos. `npx remotion render Ep02 out/ep02.mp4`. Celular: /mnt/project-files/noite-feliz/ep02-celular.mp4 |
| A10 Thumbnail | ep02 | feita (revisor) | 2026-12-08 | Frame limpo (composição Ep02Limpo, quadro 65: o Noel do plano 01) + `scripts/thumbnail.py` (cópia do modelo com recorte, clareamento e brilho nos olhos). "PARTE 2 / NOITE FELIZ / NINGUÉM SAI ATÉ A MEIA-NOITE". out/thumb-ep02.jpg |

## Pendente antes da animação
- Referência de vídeo: o Gabriel não conseguiu mandar (08/12); fica para os próximos vídeos. Pedido dele que vale já: sem cortes, cenário completo de qualidade, falas coerentes.
- 08/12 (prévia): Gabriel aprovou a animação, mas o R do Léo saiu caipira ("puxado"). BASE["leo"] em scripts/vozes_gemini.py agora pede sotaque paulistano neutro. 10 falas do Léo com R refeitas em public/voz/ep02/gemini/refeito/ (comando `refazer`); Gabriel aprovou as falas refeitas; trocadas no bruto/ (antigas em gemini/antigo/), tempos (100,9 s) e som refeitos.

## Desempenho
Regra da casa (08/12/2026): série sem número fixo de episódios; continua enquanto tiver audiência, acaba se cair 2 eps seguidos.
| Episódio | Audiência | Opção vencedora | Data |
|---|---|---|---|
| Parte 1 | (perguntar ao Gabriel) | 🔴 CORRER PRO QUARTO DA VÓ | 2026-12-08 |
| Parte 2 | foco total do Gabriel na série (09/12); Show de Calouros encerrada por fraca | 🔵 ESCONDER DEBAIXO DA CAMA DA VÓ | 2026-12-09 |
| Parte 3 | renderizada no PC (11/12). Decisão do Gabriel (10/12): a série termina no ep05 | (perguntado ao Gabriel em 11/12) | 2026-12-11 |

## Parte 3 (ep03)
| Etapa | Situação | Data | Observação |
|---|---|---|---|
| A2 Roteiro | **aprovado pelo Gabriel** | 2026-12-09 | "Debaixo da cama": 33 falas, ~170 palavras, ~102 s. Cópia: /mnt/project-files/noite-feliz/roteiro-ep03.md. Falas em public/voz/ep03/falas.json (tio-02 "Ho… ho…" com a voz do Noel no telefone). |
| A3 Decupagem | aprovado (revisor-decupagem, 2ª rodada) | 2026-12-09 | 23 planos, olho deitado em OLHO_CAMA; "a um palmo" encenado na barra da colcha a ~1,2 m; lata/mala/caixas à esquerda (alvo `tralha`). |
| A5 Narração | **aprovada pelo Gabriel** | 2026-12-09 | 33 falas no Gemini (gemini/bruto) → normalizar (atempo 1,2) → montar_tempos: 101,4 s. tio-02 "Ho… ho…" com a voz do Noel. src/tempos.json agora é do ep03 (o do ep02 fica no git). Ouvir: /mnt/project-files/noite-feliz/narracao-ep03.mp3 |
| A6 Som | **aprovado pelo Gabriel** | 2026-12-09 | `scripts/som.py 03` → public/sons/ep03/mix.wav: -18,1 LUFS, pico -2,1 dBFS; porta estourando (0:03) é o impacto; voz 6,2 dB acima do fundo no pior trecho (leo-20), 14 dB na mediana. Sons novos: soluço, estrado, passinhos de feltro, lata, sininho. Voz com limitador suave a -6 dBFS. Cópia: /mnt/project-files/noite-feliz/som-ep03-mix.mp3 |
| A8/A9 Animação + edição | **pronta para render no PC**; revisor-quadros APROVADO na 3ª rodada (sem prévia, decisão do Gabriel 09/12) | 2026-12-09 | `src/cenas/ep03.tsx` (câmera deitada em OLHO_CAMA, mãos, elenco, luz) + `src/Episodio3.tsx` (legendas, selo PARTE 3, glitch, pulso, cartão). Composições `Ep03` e `Ep03Limpo` (o Ep02 saiu do Root: o tempos.json é do ep03). Revisão de quadros: qa/folha-ep03-a.jpg e -b.jpg (2 quadros por plano). Render: skill render-pc, `Ep03`. |
| A10 Thumbnail | **aprovada (revisor-quadros, 3ª rodada)** | 2026-12-09 | Quadro 590 de `Ep03Limpo` (o ajudante no vão) → qa/thumb-frame-ep03.png + `scripts/thumbnail.py` (CX0 98, CY0 −133, Z 1,1: o título fica acima do gorro; sombras azul-noite em vez de verde-petróleo; brilho 1,15; conferida a 270 px): "PARTE 3" / "NOITE FELIZ" / "DEBAIXO DA CAMA" / "ELES SÓ" + "ESCUTAM". out/thumb-ep03.jpg; cópia em /mnt/project-files/noite-feliz/thumb-ep03.jpg |

## Parte 4 (ep04)
Penúltimo episódio (a série fecha no ep05). Começou em 11/12/2026 no ramo claude/project-thread-0athng (a partir de claude/project-thread-wixtgq).
| Etapa | Situação | Data | Observação |
|---|---|---|---|
| Desempenho | Parte 3: venceu 🔴 OLHAR PRA ELE E DIZER "NÃO" | 2026-12-11 | escolha do Gabriel no card |
| A2 Roteiro | **aprovado pelo Gabriel** (com as folhas dos lugares) | 2026-12-11 | "A carta da Nina": 32 falas, ~156 palavras, ~94 s; 4 falas são a contagem do Noel no telhado (1-2-3, 41-42, 98-99, CEM). Cartão 🔵 QUEIMAR A CARTA NA VELA DO PRESÉPIO / 🔴 SUBIR A ESCADA COM A CARTA. Cópia: /mnt/project-files/noite-feliz/roteiro-ep04.md. Bíblia: regra 6 (o "não" faz ele recontar até cem; um "não" por pessoa), voz do Léo pela regra de 10/12, Problemas já usados, Desfecho da Parte 5. |
| A7 Lugares novos | **aprovado pelo Gabriel**; revisor-quadros APROVADO (2ª rodada) | 2026-12-11 | `src/mundo/Sala4.tsx` sobre a base fixa copiada em `src/mundo/cenarios/` (sala estado natal, luz cortada): carta no galho, presépio com vela, roda de 5 ajudantes, porta dos fundos com a escada ao luar, `CartaGrande` (inserto). Corredor de estátuas = `Corredor` da Parte 2 + 3 ajudantes. Base: `Sala` ganhou a prop opcional `portaCozinha` (padrão 0,55, nada muda para quem já usa); a Parte 4 usa −1,45. Folhas: `node scripts/cenarios.mjs ep04` → qa/cenarios/ep04-*.jpg; leves em /mnt/project-files/noite-feliz/cenario/ep04-*.jpg. Elenco sem personagem novo (fichas da Parte 2 valem). |
| A5 Narração | aguardando o Gabriel | 2026-12-11 | 32 falas no Gemini (`EP=04 python3 scripts/vozes_gemini.py todas` → gemini/bruto). Regra de 10/12: Léo SEM aceleração (atempo 1,0), demais 1,1; pausas internas cortadas a 0,25 s; loudnorm -16. Timbre do Léo agora "normal, solid, grounded, unhurried" (BASE em vozes_gemini.py); "(pensando)" vira [thinking]. falas.py aceita linhas sem tempo previsto. Fim da última fala ~95 s, com o cartão ~100 s. Ouvir: /mnt/project-files/noite-feliz/narracao-ep04.mp3 (sequência simples, sem efeito de telhado: isso é do som). |
| A3 Decupagem | aprovado (revisor-decupagem, 3ª rodada) | 2026-12-11 | 31 planos com os tempos reais da narração; sem corte até o cartão (95,0 s): debaixo da cama → corredor de estátuas → sala → atrás do sofá → (olhos fechados) perto da estante. Sala da base: o animador transforma o grupo para o arco coincidir com a boca da sala do corredor. |
| tempos.json | feito | 2026-12-11 | `python3 scripts/montar_tempos.py 04` → 100,0 s. **src/tempos.json agora é do ep04** (o do ep03 fica no git): tirar Ep03 do Root ao animar. Respiro 0,35 s no ep04+; limite de Léo calado 9 s só no ep04 (vó e mãe discutindo do telhado, aceito no roteiro). |
| A6 Som | aguardando o Gabriel | 2026-12-11 | `python3 scripts/som.py 04` → public/sons/ep04/mix.wav: -17,9 LUFS, pico -2,7 dBFS; impacto = sino do CEM (77,7); voz 11,7 dB acima do fundo no pior trecho, 18,3 na mediana. Vozes do telhado (vó, mãe, contagem do Noel) abafadas pelas telhas (TELHADO em som.py). Sons novos: guizo sozinho, zumbido do pisca-pisca, rangido do taco. Ouvir: /mnt/project-files/noite-feliz/som-ep04-mix.mp3 |
