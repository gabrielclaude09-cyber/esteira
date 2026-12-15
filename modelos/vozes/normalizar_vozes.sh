#!/bin/bash
# gemini/bruto/<id>.wav -> <id>.mp3: tira o silêncio das pontas, encurta pausas internas (respiros abaixo de -35 dB) para 0,18 s, acelera (ATEMPO, 1,2)
# e iguala o volume (loudnorm -16 LUFS). Decisão do Gabriel 08/12: ep01 mantém todas as falas, acelerado. O Gemini interpreta com pausas e respiros: por isso o corte é mais forte que no ElevenLabs.
# Quem Matou Moisés (10/12): loudnorm também no começo, senão o corte de pausas (-35 dB) comia palavras sussurradas.
# Modelo (11/12): ATEMPO padrão 1.0, porque o protagonista nunca é acelerado (regra de 10/12). Só acelere outro personagem com ATEMPO=... de propósito.
dir="$(dirname "$0")/../public/voz/ep${EP:-01}"
for f in "$dir"/gemini/bruto/*.wav; do
  out="$dir/$(basename "$f" .wav).mp3"; [ -s "$out" ] && continue
  ffmpeg -v error -y -i "$f" -af "loudnorm=I=-16:TP=-1.5:LRA=11,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.12,areverse,silenceremove=stop_periods=-1:stop_duration=0.25:stop_threshold=-35dB:stop_silence=0.18,atempo=${ATEMPO:-1.0},loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -b:a 128k "$out"
done
