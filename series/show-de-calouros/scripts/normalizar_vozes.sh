#!/bin/bash
# bruto/<id>.mp3 -> <id>.mp3: tira silêncio do começo e do fim e iguala volume (loudnorm -16 LUFS).
dir="$(dirname "$0")/../public/voz/ep${EP:-01}"
for f in "$dir"/bruto/*.mp3; do
  out="$dir/$(basename "$f")"; [ -s "$out" ] && continue
  ffmpeg -v error -y -i "$f" -af "silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.03,areverse,silenceremove=start_periods=1:start_threshold=-55dB:start_silence=0.12,areverse,loudnorm=I=-16:TP=-1.5:LRA=11" -ar 44100 -b:a 128k "$out"
done
