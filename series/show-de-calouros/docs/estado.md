# Show de Calouros

| Etapa | Episódio | Situação | Data | Observação |
|---|---|---|---|---|
| A1 Bíblia | — | aprovado | 2026-12-07 | Escrita e enviada pelo Gabriel |
| A4 Casting de vozes | — | feito | 2026-12-07 | As 6 vozes já estão escolhidas na bíblia (seção "Escolha das vozes") |
| A7 Fichas dos personagens | — | aprovado | 2026-12-08 | revisor-quadros (3ª rodada). Seção Visual da bíblia preenchida. Ressalvas para conferir em cena: coroa de cabelo do Vô parece faixa; pano da Mãe meio reto; fio do microfone do Tio solto. |
| A2 Roteiro | ep01 | aprovado | 2026-12-08 | Aprovado pelo Gabriel sem ajustes |
| A3 Decupagem | ep01 | aprovado | 2026-12-08 | 36 planos; aprovada pelo revisor-decupagem (2ª rodada) |
| A5 Narração | ep01 | **aprovada pelo Gabriel (08/12)** | 2026-12-08 | **Vozes no Gemini** (decisão do Gabriel 08/12: narração sempre no Gemini, ElevenLabs só para efeitos). 64 falas em public/voz/ep01/gemini/bruto/*.wav (scripts/vozes_gemini.py todas; vozes em docs/vozes-gemini.json); prontas em public/voz/ep01/<id>.mp3 (scripts/normalizar_vozes.sh: pausas internas abaixo de -35 dB até 0,18 s, atempo 1,2, -16 LUFS). Decisão do Gabriel: manter as 66 falas; com o Gemini o episódio deu 178,8 s (~2min59). src/tempos.json gravado. Narração para ouvir: /mnt/project-files/show-de-calouros/narracao-ep01-gemini.mp3. As vozes ElevenLabs recusadas ficaram em public/voz/ep01/elevenlabs/ (só referência). |
| Cenários 3D | — | feito | 2026-12-08 | `src/mundo/Casa.tsx` (sala, cozinha, TV de tubo agora oca) e `src/mundo/Programa.tsx` (palco com cortina, letreiro de lâmpadas com o P piscando, escadaria, púlpito da BUZINA, placas APLAUSOS/SILÊNCIO; vista plateia em P&B com `recentes`; `Sobreposicao` com rodapé CALOUROS RESTANTES e logo). Conferido em `qa/cenarios/` (composição `Cenarios`, `node scripts/cenarios.mjs`). Exemplo de uso: `Transmissao` em `src/Cenarios.tsx`. Falta a vinheta das pipocas (animador). |
| A6 Som | ep01 | **aprovado pelo Gabriel (08/12)** | 2026-12-08 | `scripts/som.py 01` → `public/sons/ep01/mix.wav` (tudo sintetizado, sem créditos; -18 LUFS, pico -1,9 dBFS; voz 6,6 dB acima do fundo no pior trecho, 16 dB na mediana; BUZINA de 1:15 é o maior pico). Tempos vêm do Som-chave da decupagem (completei 5 tempos que faltavam). Cópia para ouvir: /mnt/project-files/show-de-calouros/som-ep01-mix.mp3. Ajuste pedido: mudar só o item e rodar de novo (os asserts conferem). |
| A8 Prévia | ep01 | aguardando Gabriel | 2026-12-08 | Composição `Ep01` (src/Episodio.tsx; marcação em src/cenas/ep01.tsx: tabela de câmera, mãos do POV, estado dos personagens; tempos via src/tempo.ts). Planos 01–08 animados; revisor-quadros pediu ajustes (rosto do Tio maior, mãos, gesto da Bia, plástico do controle), feitos. `npx remotion render Ep01 out/previa-ep01.mp4 --frames=0-719 --gl=swangle` (~7 min). Cópia: /mnt/project-files/show-de-calouros/previa-ep01.mp4. Sem legendas/selo (editor). |

## Para a próxima sessão (retomar daqui)
0. Vozes já geradas no Gemini: NÃO gerar de novo. scripts/falas.py → falas.json; scripts/vozes_gemini.py todas (pula as que existem; espera e tenta de novo no erro 429); scripts/normalizar_vozes.sh; scripts/montar_tempos.py [--medir]. Falta o Gabriel aprovar a narração (A5).
1. A5 Narração: feita no Gemini (ver tabela). Se o Gabriel pedir ajuste numa fala, apagar só o wav dela em gemini/bruto/ e o mp3 pronto, e rodar de novo os três scripts.
2. A8 Prévia entregue, aguardando o Gabriel. Com a prévia aprovada: animar os planos 09–36 em src/cenas/ep01.tsx (mesmas regras) e passar para o editor.
