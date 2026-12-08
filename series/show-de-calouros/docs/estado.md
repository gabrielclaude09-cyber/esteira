# Show de Calouros

| Etapa | Episódio | Situação | Data | Observação |
|---|---|---|---|---|
| A1 Bíblia | — | aprovado | 2026-12-07 | Escrita e enviada pelo Gabriel |
| A4 Casting de vozes | — | feito | 2026-12-07 | As 6 vozes já estão escolhidas na bíblia (seção "Escolha das vozes") |
| A7 Fichas dos personagens | — | aprovado | 2026-12-08 | revisor-quadros (3ª rodada). Seção Visual da bíblia preenchida. Ressalvas para conferir em cena: coroa de cabelo do Vô parece faixa; pano da Mãe meio reto; fio do microfone do Tio solto. |
| A2 Roteiro | ep01 | aprovado | 2026-12-08 | Aprovado pelo Gabriel sem ajustes |
| A3 Decupagem | ep01 | aprovado | 2026-12-08 | 36 planos; aprovada pelo revisor-decupagem (2ª rodada) |
| A5 Narração | ep01 | bloqueado | 2026-12-08 | Sem ELEVENLABS_API_KEY e a rede da nuvem bloqueia api.elevenlabs.io e elevenlabsusercontent.com (download do áudio). Pedido ao Gabriel liberar os domínios num ambiente novo. Já gerada no conector (flow 6ESRH5wP9Og6KwMWs8Dj, 30 créditos): tio-01 "[whispers] Atenção, calouro..." = generation bTHOSsrlqbJFuPOSeodx, 2,16 s; reaproveitar também para tio-12. dudu-27 = dudu-01 (mesmo texto). |
| Cenários 3D | — | em andamento | 2026-12-08 | `src/mundo/Casa.tsx` com Sala, Cozinha, TV de tubo, vidro com chuvisco e alvos com nome (rascunho: compila, ainda sem quadro de conferência). Falta o palco do programa e a plateia em miniatura (`src/mundo/Programa.tsx`) e conferir com quadros. |

## Para a próxima sessão (retomar daqui)
1. A5 Narração: gerar as 66 falas (falas.json se monta do roteiro; tio-12 = tio-01 e dudu-27 = dudu-01, não pagar de novo). A tio-01 já existe no ElevenLabs (flow 6ESRH5wP9Og6KwMWs8Dj, generation bTHOSsrlqbJFuPOSeodx): baixar pela API em vez de gerar. Depois loudnorm, durações, `scripts/montar_tempos.py` → `src/tempos.json`, e levar as falas ao Gabriel.
2. Em paralelo: terminar os cenários (palco + plateia) e conferir com quadros; depois som (A6) e prévia (A8).
