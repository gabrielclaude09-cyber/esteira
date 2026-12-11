"""Confere as falas prontas com o Whisper (faster-whisper, modelo medium) e grava os tempos reais de cada palavra
em public/voz/epNN/palavras.json (o montar_tempos.py usa esses tempos para a boca e a legenda).
Uso: EP=01 python3 scripts/transcrever.py   (pip install faster-whisper)"""
import json, os, pathlib, subprocess, numpy as np
from faster_whisper import WhisperModel
VOZ = pathlib.Path(__file__).resolve().parent.parent / f"public/voz/ep{os.environ.get('EP', '01')}"
m = WhisperModel("medium", device="cpu", compute_type="int8")
out = {}
for f in sorted(VOZ.glob("*.mp3")):
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"], capture_output=True).stdout
    seg, _ = m.transcribe(np.frombuffer(pcm, np.int16).astype(np.float32) / 32768, language="pt", word_timestamps=True)
    out[f.stem] = [{"w": w.word.strip(), "ini": round(w.start, 3), "fim": round(w.end, 3)} for s in seg for w in s.words]
    print(f.stem, " ".join(w["w"] for w in out[f.stem]), flush=True)
(VOZ / "palavras.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
