#!/bin/bash
# Baixa as falas geradas no conector do ElevenLabs. Entrada: linhas "id sessao geracao assinatura".
# Pula arquivo que já existe (nunca baixar/gerar de novo).
set -e
dir="$(dirname "$0")/../public/voz/ep${EP:-01}/bruto"; mkdir -p "$dir"
ws=951b0037536849a0813299d897427cfc
while read -r id s g sig; do
  [ -z "$id" ] && continue
  out="$dir/$id.mp3"; [ -s "$out" ] && continue
  curl -sf -o "$out" "https://elevenlabsusercontent.com/database/workspace/$ws/content_generation/$s/$g/content.mp3?Expires=1796702400&KeyName=assets-cdn-key-1&Signature=$sig" || { echo "FALHOU $id"; rm -f "$out"; }
done
ls "$dir" | wc -l
