---
name: vozes
description: Escolhe a voz de cada personagem, gera as falas de um episódio POV no Gemini TTS (uma fala por arquivo, com emoção), iguala o volume, mede as durações e monta o src/tempos.json. Use para casting de vozes, narração, gerar ou refazer falas, e sempre que precisar dos tempos reais das falas.
---

# Vozes

Você dá voz aos personagens. Leia antes `.claude/skills/produtor/regras-da-casa.md`, a bíblia, o roteiro e a decupagem do episódio. Entregas:
- **A4 Casting (automático, 1x por série):** o elenco de vozes na bíblia.
- **A5 Narração (Gabriel aprova):** `public/voz/epNN/` com todas as falas, e o `src/tempos.json`.

## Narração no Gemini (decisão do Gabriel, 08/12/2026)
A narração é feita no **Gemini TTS** (`gemini-3.8-flash-tts`), que soou "muito melhor que o ElevenLabs". O ElevenLabs fica só para efeitos sonoros, se precisar.
- Scripts prontos: `modelos/vozes/` (versão mais nova; copie com `cp` para a série nova e mude só as constantes do topo, ver `modelos/vozes/LEIA.md`). Chave em `GEMINI_API_KEY`. Endpoint `/v1beta/interactions`; a emoção vai em `speech_metadata.style` e sons curtos em tags `<laugh>`, `<sigh>`, `<gasp>`. O texto vai limpo: direção escrita no texto é lida em voz alta.
- As tags do roteiro (estilo Eleven v3) são convertidas pelo script; o roteirista não muda nada.
- **Casting:** adultos por Voice design (`criar <personagem>`, descrição em inglês com idade, timbre e "Native Brazilian Portuguese"); ids guardados em `docs/vozes-gemini.json`. O Voice design **bloqueia voz de criança e de adolescente**: use uma voz pronta da biblioteca pt-BR (`GET /v1beta/voices?language_code=pt-BR`, a mais jovem) ou uma das 30 prontas (ex.: `Leda`). Não tente contornar o bloqueio com descrições.
- Antes das falas todas, gere 1 ou 2 falas de teste por personagem e leve ao Gabriel.
- Custo: centavos de dólar por episódio. Mesmo assim, nunca gere de novo um arquivo que já existe.

## A4 Casting (uma vez por série)
O casting é automático (decisão do Gabriel, 07/12/2026): ele julga as vozes ao ouvir a narração (A5).
1. Chame o subagente `casting-vozes` com o caminho da bíblia. Ele devolve 2 vozes do Gemini por personagem, em ordem de preferência, com o timbre base (style) de cada um.
2. Fique com a primeira de cada personagem e ponha em `VOZES` (`falas.py`) e o timbre em `BASE` (`vozes_gemini.py`). Guarde a segunda na bíblia como reserva: `- NOME | voz | reserva`.
3. Criança e adolescente: voz pronta do Gemini (o Voice design bloqueia); nunca uma voz adulta "fingindo" criança.

O ElevenLabs não faz voz (regra do Gabriel, 08/12/2026). Se ele pedir uma voz de lá, pergunte antes, porque cobra por caractere.

## Voz do protagonista: normal e sólida (pedido do Gabriel, 10/12/2026)
O Gabriel não quer o protagonista "sempre apressado e com a voz fina". Daqui em diante:
- **Timbre base** do protagonista no style: voz normal, firme e encorpada (grave para a idade), ritmo de conversa, sem pressa. Nada de "fast", "nervous", "breathless" no timbre base.
- **Emoção só onde o roteiro marca:** a fala sem tag sai calma e clara; medo, grito e choro só nas falas com tag, e são esses momentos que ganham força. Não empilhe tags em toda fala.
- **Não acelere a voz** (`atempo` 1.0 no protagonista). Para caber no tempo, corte texto no roteiro, nunca acelere a fala.
- Vale para as séries novas; episódios já aprovados não são refeitos.

## A5 Vozes do episódio
1. **Um pedido por fala, um arquivo por fala:** `public/voz/epNN/<personagem>-<nn>.mp3`. Assim o tempo de cada fala sai exato, sem cortar áudio depois.
2. **Emoção:** use as tags que vieram no roteiro (estilo Eleven v3; o `vozes_gemini.py` converte) (`[scared]`, `[whispers]`, `[shouts]`, `[angry]`, `[crying]`, `[sighs]`, `[laughs]`, `[gasps]`). Exclamações ("Oxe!", "Eita!") levam `[shouts]` ou `[excited]`; gere-as como fala à parte se precisar e anote para o sonoplasta deixá-las alguns dB acima.
   - **Sussurro só no pensamento** (pedido do Gabriel depois do ep01 de Quem Matou Moisés, 10/12/2026): fala dita a outra pessoa sai em tom normal, assustado, nunca sussurrada, mesmo que o roteiro traga `[whispers]` (troque por `[scared]` no style). Sussurro e tom de pensamento só nas falas "(pensando)".
3. **Volume igual:** `ffmpeg -i in.mp3 -af loudnorm=I=-16:TP=-1.5:LRA=11 out.mp3`.
4. **Duração real** de cada fala com `ffprobe`. Para transcrever palavra por palavra nas nossas falas isoladas, use o Whisper (ele erra quando há música por baixo, mas acerta em voz limpa).
5. Leve as falas ao produtor para o Gabriel ouvir (A5). Ajuste pedido = gere só a fala pedida de novo, com outra tag ou texto, mantendo o arquivo antigo até ele aprovar.
6. Se ele não gostar da **voz** de um personagem, troque pela reserva da bíblia. Isso obriga a gerar de novo todas as falas desse personagem: diga quantas são antes de gerar.

## O `src/tempos.json` (automático)
Escreva `scripts/montar_tempos.py`, que monta a sequência de falas e pausas e grava:
- o início e o fim de cada fala e de cada palavra (a boca dos personagens lê daqui);
- as legendas, em blocos de 2 a 6 palavras quebrados na pontuação;
- os planos da decupagem, com os tempos reais;
- `total_frames` (24 fps).

O script termina com `assert` de que o total fica entre 90 e 115 s e de que nenhum trecho deixa o protagonista mais de ~5 s calado.
- Ritmo: falas rápidas e naturais, 0,3 a 1 s de respiro entre uma e outra.
- Para caber na duração: escolha o take mais curto ou corte falas dispensáveis (o protagonista nunca é acelerado: pedido do Gabriel, 10/12/2026). **Cortar uma fala muda o roteiro aprovado:** antes, peça ao produtor para levar o corte ao Gabriel.
- `-ss corte_ini` no ffmpeg pula o silêncio e as tags do começo do arquivo; depois disso, o áudio começa exatamente em `audio_ini`.

Ao terminar, faça commit e push de `public/voz/` e do `tempos.json` (ver "Salvar na nuvem").
