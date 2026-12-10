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
- Script pronto: `series/show-de-calouros/scripts/vozes_gemini.py` (copie para a série nova). Chave em `GEMINI_API_KEY`. Endpoint `/v1beta/interactions`; a emoção vai em `speech_metadata.style` e sons curtos em tags `<laugh>`, `<sigh>`, `<gasp>`. O texto vai limpo: direção escrita no texto é lida em voz alta.
- As tags do roteiro (estilo Eleven v3) são convertidas pelo script; o roteirista não muda nada.
- **Casting:** adultos por Voice design (`criar <personagem>`, descrição em inglês com idade, timbre e "Native Brazilian Portuguese"); ids guardados em `docs/vozes-gemini.json`. O Voice design **bloqueia voz de criança e de adolescente**: use uma voz pronta da biblioteca pt-BR (`GET /v1beta/voices?language_code=pt-BR`, a mais jovem) ou uma das 30 prontas (ex.: `Leda`). Não tente contornar o bloqueio com descrições.
- Antes das falas todas, gere 1 ou 2 falas de teste por personagem e leve ao Gabriel.
- Custo: centavos de dólar por episódio. Mesmo assim, nunca gere de novo um arquivo que já existe.

## ElevenLabs (só se o Gabriel pedir para uma voz)
**O ElevenLabs cobra por caractere.** Nunca gere de novo uma fala que já existe: antes de cada pedido, confira se o arquivo já está lá. Amostras de casting também ficam salvas.

## Como chamar o ElevenLabs
- **API (preferido):** `POST https://api.elevenlabs.io/v1/text-to-speech/<voice_id>?output_format=mp3_44100_128` com `model_id: "eleven_v3"` e `voice_settings.stability` (criativo 0,0 · natural 0,5 · robusto 1,0). Chave em `ELEVENLABS_API_KEY` (variável de ambiente da nuvem ou `.env`, nunca no código).
- **Sem a chave:** use o conector ElevenLabs desta conta (`creative_list_voices` para a biblioteca, `creative_generate_speech` para a fala) e baixe o arquivo gerado para o mesmo caminho. Um pedido por fala, sem repetir chamada para "tentar de novo".
- O Gemini TTS foi testado (07/12/2026): a cota grátis é de 10 pedidos por dia por modelo e o pedido único por personagem lê as instruções em voz alta. Só vale no plano pago, um pedido por fala.

## A4 Casting (uma vez por série)
O casting é automático (decisão do Gabriel, 07/12/2026): ele julga as vozes ao ouvir a narração (A5).
1. Chame o subagente `casting-vozes` com a bíblia. Ele devolve 2 ou 3 candidatas por personagem, da biblioteca do ElevenLabs, em ordem de preferência.
2. Fique com a primeira de cada personagem, sem gerar amostras (economiza créditos). Guarde as outras na bíblia como reservas.
3. Anote a escolhida na bíblia, uma linha por personagem: `- NOME | nome da voz | voice_id | criativo/natural/robusto`. Personagens expressivos usam `criativo`. O voice_id vem da biblioteca, nunca da memória.

**Voz de criança (07/12/2026):** voz adulta com a tag `[childlike voice]` soa robótica, e o Voice Design bloqueia voz de criança. Use uma voz de menina ou menino da biblioteca (busca "little girl", "cute", idade young, uso characters_animation), mesmo que de outro idioma: o Eleven v3 faz ela falar português. Sem a tag `[childlike voice]`.

## Voz do protagonista: normal e sólida (pedido do Gabriel, 10/12/2026)
O Gabriel não quer o protagonista "sempre apressado e com a voz fina". Daqui em diante:
- **Timbre base** do protagonista no style: voz normal, firme e encorpada (grave para a idade), ritmo de conversa, sem pressa. Nada de "fast", "nervous", "breathless" no timbre base.
- **Emoção só onde o roteiro marca:** a fala sem tag sai calma e clara; medo, grito e choro só nas falas com tag, e são esses momentos que ganham força. Não empilhe tags em toda fala.
- **Não acelere a voz** (`atempo` 1.0 no protagonista). Para caber no tempo, corte texto no roteiro, nunca acelere a fala.
- Vale para as séries novas; episódios já aprovados não são refeitos.

## A5 Vozes do episódio
1. **Um pedido por fala, um arquivo por fala:** `public/voz/epNN/<personagem>-<nn>.mp3`. Assim o tempo de cada fala sai exato, sem cortar áudio depois.
2. **Emoção:** use as tags do Eleven v3 que vieram no roteiro (`[scared]`, `[whispers]`, `[shouts]`, `[angry]`, `[crying]`, `[sighs]`, `[laughs]`, `[gasps]`). Exclamações ("Oxe!", "Eita!") levam `[shouts]` ou `[excited]`; gere-as como fala à parte se precisar e anote para o sonoplasta deixá-las alguns dB acima.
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
