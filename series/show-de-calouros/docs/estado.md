# Show de Calouros

| Etapa | Episódio | Situação | Data | Observação |
|---|---|---|---|---|
| A1 Bíblia | — | aprovado | 2026-12-07 | Escrita e enviada pelo Gabriel |
| A4 Casting de vozes | — | feito | 2026-12-07 | As 6 vozes já estão escolhidas na bíblia (seção "Escolha das vozes") |
| A7 Fichas dos personagens | — | aprovado | 2026-12-08 | revisor-quadros (3ª rodada). Seção Visual da bíblia preenchida. Ressalvas para conferir em cena: coroa de cabelo do Vô parece faixa; pano da Mãe meio reto; fio do microfone do Tio solto. |
| A2 Roteiro | ep01 | aprovado | 2026-12-08 | Aprovado pelo Gabriel sem ajustes |
| A3 Decupagem | ep01 | aprovado | 2026-12-08 | 36 planos; aprovada pelo revisor-decupagem (2ª rodada) |
| A5 Narração | ep01 | aguardando Gabriel | 2026-12-08 | 66 falas geradas pelo conector (flow 6ESRH5wP9Og6KwMWs8Dj; ids em public/voz/ep01/geracoes.tsv), ~2.400 créditos. Brutas em bruto/; prontas em public/voz/ep01/ (pontas sem silêncio, pausas de até 0,25 s, atempo 1,15, -16 LUFS). **Decisão do Gabriel (08/12, card): manter todas as falas, episódio de ~2min40 (164,8 s), acima dos 115 s da casa.** src/tempos.json gravado. **08/12: Gabriel não gostou das vozes; vai tentar o Gemini (AI Studio).** Esperando GEMINI_API_KEY no ambiente. Som e prévia parados até as vozes novas. |
| Cenários 3D | — | feito | 2026-12-08 | `src/mundo/Casa.tsx` (sala, cozinha, TV de tubo agora oca) e `src/mundo/Programa.tsx` (palco com cortina, letreiro de lâmpadas com o P piscando, escadaria, púlpito da BUZINA, placas APLAUSOS/SILÊNCIO; vista plateia em P&B com `recentes`; `Sobreposicao` com rodapé CALOUROS RESTANTES e logo). Conferido em `qa/cenarios/` (composição `Cenarios`, `node scripts/cenarios.mjs`). Exemplo de uso: `Transmissao` em `src/Cenarios.tsx`. Falta a vinheta das pipocas (animador). |

## Para a próxima sessão (retomar daqui)
0. Vozes já geradas: NÃO gerar de novo. scripts/falas.py → falas.json; scripts/baixar_vozes.sh baixa pelo geracoes.tsv; scripts/normalizar_vozes.sh; scripts/montar_tempos.py [--medir]. Falta a decisão do Gabriel sobre a duração (ver A5).
1. A5 Narração: gerar as 66 falas (falas.json se monta do roteiro; tio-12 = tio-01 e dudu-27 = dudu-01, não pagar de novo). A tio-01 já existe no ElevenLabs (flow 6ESRH5wP9Og6KwMWs8Dj, generation bTHOSsrlqbJFuPOSeodx): baixar pela API em vez de gerar. Depois loudnorm, durações, `scripts/montar_tempos.py` → `src/tempos.json`, e levar as falas ao Gabriel.
2. Em paralelo: terminar os cenários (palco + plateia) e conferir com quadros; depois som (A6) e prévia (A8).
