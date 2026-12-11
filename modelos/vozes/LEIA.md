# Modelos dos scripts de voz (versão mais nova, de Quem Matou Moisés, 10/12/2026)

Série nova: copie para `series/<serie>/scripts/` com `cp modelos/vozes/* series/<serie>/scripts/` e mude só os blocos de constantes do topo:
- `falas.py`: `NOMES` (nome no roteiro → id), `VOZES` (voz pronta do Gemini de cada um), `FALAR` (como a voz deve ler uma palavra difícil).
- `vozes_gemini.py`: `BASE` (timbre e sotaque de cada personagem, em inglês) e, se precisar, `ESTADO` (tag do roteiro → direção).
- `montar_tempos.py`, `normalizar_vozes.sh` e `transcrever.py`: normalmente nada.

Ordem: `falas.py` → `vozes_gemini.py teste` (1 ou 2 falas por personagem para o Gabriel) → `vozes_gemini.py todas` → `normalizar_vozes.sh` → `transcrever.py` → `montar_tempos.py`.
Se melhorar um destes scripts numa série, copie a melhoria de volta para cá. Assim a próxima série já nasce com ela e ninguém reescreve.
