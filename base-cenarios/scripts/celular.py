"""Versões leves (abrem no celular) dos ângulos de um cenário: python3 scripts/celular.py floresta [pasta-destino]
Junta 1-dia e 1-noite lado a lado em <cenario>-1.jpg; os outros saem em 720x1280. Tudo JPG <= ~400 KB."""
import sys
from pathlib import Path
from PIL import Image

cen = sys.argv[1]
dest = Path(sys.argv[2] if len(sys.argv) > 2 else "qa/celular")
dest.mkdir(parents=True, exist_ok=True)
qa = Path("qa")
dia, noite = qa / f"{cen}-1-dia.jpg", qa / f"{cen}-1-noite.jpg"
if dia.exists() and noite.exists():
    a, b = (Image.open(p).convert("RGB").resize((540, 960), Image.LANCZOS) for p in (dia, noite))
    lado = Image.new("RGB", (1080, 960), "black")
    lado.paste(a, (0, 0)); lado.paste(b, (540, 0))
    lado.save(dest / f"{cen}-1-dia-e-noite.jpg", quality=82, optimize=True)
for p in sorted(qa.glob(f"{cen}-*.jpg")):
    if p.stem.endswith(("-dia", "-noite")):
        continue
    Image.open(p).convert("RGB").resize((720, 1280), Image.LANCZOS).save(dest / p.name, quality=82, optimize=True)
for p in sorted(dest.glob(f"{cen}-*.jpg")):
    print(p, p.stat().st_size // 1024, "KB")
