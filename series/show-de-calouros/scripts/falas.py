"""Monta public/voz/ep01/falas.json a partir do roteiro (uma fala por linha "NOME (ini–fim): texto")."""
import json, re, sys, pathlib
SERIE = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "01"
NOMES = {"TIO PIPOCA": "tio", "DUDU": "dudu", "VÔ": "vo", "BIA": "bia", "MÃE": "mae", "PAI": "pai"}
VOZES = {"tio": "r4jY5hfuHMGDRJvImtRm", "dudu": "O4zHchxaTYyyLhoM3tNt", "vo": "RGbeQtiShYRDVCrd9b9w",
         "bia": "Z9LM7NBnQ8aOZKIXkd5S", "mae": "Jcktwk9Pl4yzm5vqSdT1", "pai": "29Pm0vQJJRoVfMCsUKB6"}
linha = re.compile(r"^(TIO PIPOCA|DUDU|VÔ|BIA|MÃE|PAI) \(([\d,]+)–([\d,]+)\): (.+)$")
falas, vistos = [], {}
for l in (SERIE / f"docs/02-roteiro-ep{ep}.md").read_text().splitlines():
    m = linha.match(l.strip())
    if not m:
        continue
    p = NOMES[m[1]]
    n = sum(f["personagem"] == p for f in falas) + 1
    id_ = f"{p}-{n:02d}"
    texto = m[4].strip()
    f = {"id": id_, "personagem": p, "voice_id": VOZES[p], "texto": texto,
         "prev_ini": float(m[2].replace(",", ".")), "prev_fim": float(m[3].replace(",", "."))}
    if (p, texto) in vistos:  # mesmo texto e voz: reaproveita o arquivo, não paga de novo
        f["igual_a"] = vistos[(p, texto)]
    else:
        vistos[(p, texto)] = id_
    falas.append(f)
assert len(falas) == 66, len(falas)
out = SERIE / f"public/voz/ep{ep}/falas.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(falas, ensure_ascii=False, indent=1))
novas = [f for f in falas if "igual_a" not in f]
print(len(falas), "falas,", len(novas), "a gerar,", sum(len(f["texto"]) for f in novas), "caracteres")
for f in falas:
    if "igual_a" in f: print("reaproveita", f["id"], "=", f["igual_a"])
