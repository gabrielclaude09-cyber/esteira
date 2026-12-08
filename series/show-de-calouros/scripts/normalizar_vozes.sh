#!/bin/bash
# bruto/<id>.mp3 -> <id>.mp3: tira o silêncio das pontas, encurta pausas internas para 0,25 s, acelera (ATEMPO, 1,15)
# e iguala o volume (loudnorm -16 LUFS). Decisão do Gabriel 08/12: ep01 mantém todas as falas, acelerado.
dir="$(dirname "$0")/../public/voz/ep${EP:-01}"
for f in "$dir"/bruto/*.mp3; do
  out="$dir/$(basename "$f")"; [ -s "$out" ] && continue
  ffmpeg -v error -y -i "$f" -af "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.12,areverse,silenceremove=stop_periods=-1:stop_duration=0.3:stop_threshold=-42dB:stop_silence=0.25,atempo=${ATEMPO:-1.15},loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -b:a 128k "$out"
done
