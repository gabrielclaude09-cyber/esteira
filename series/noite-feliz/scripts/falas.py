"""Monta public/voz/ep01/falas.json a partir do roteiro (uma fala por linha "NOME (ini–fim): texto")."""
import json, re, sys, pathlib
SERIE = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "01"
NOMES = {"LÉO": "leo", "PAPAI NOEL": "noel", "VÓ": "vo", "NINA": "nina", "PAI": "pai", "MÃE": "mae", "TIO BETO": "tio"}
# Vozes prontas do Gemini, as mesmas da Parte 1 (bíblia).
VOZES = {"leo": "Puck", "noel": "Algenib", "vo": "Gacrux", "nina": "Leda", "pai": "Sadachbia", "mae": "Despina", "tio": "Iapetus"}
# ep02/ep03: "NOME (ini–fim): texto"; ep04 em diante: "NOME: texto" (sem tempo previsto)
linha = re.compile(r"^(LÉO|PAPAI NOEL|VÓ|NINA|PAI|MÃE|TIO BETO)(?: \(([\d,]+)–([\d,]+)\))?: (.+)$")
# Direção entre parênteses seria lida em voz alta: vira tag (o efeito de telhado/telefone fica com o sonoplasta).
DIRECAO = [("feliz demais", "[eerie]"), ("telefone", "[phone]"), ("pensando", "[thinking]")]
falas, vistos = [], {}
for l in (SERIE / f"docs/02-roteiro-ep{ep}.md").read_text().splitlines():
    m = linha.match(l.strip())
    if not m:
        continue
    p = NOMES[m[1]]
    n = sum(f["personagem"] == p for f in falas) + 1
    id_ = f"{p}-{n:02d}"
    texto = m[4].strip()
    tags = "".join(t for chave, t in DIRECAO if chave in texto)
    texto = tags + re.sub(r"\([^)]*\)\s*", "", texto).strip()
    # ep03: o "tio" no telefone vira a voz do Noel no meio da fala
    voz = VOZES["noel"] if (ep == "03" and "quente demais" in m[4]) else VOZES[p]
    if voz != VOZES[p]: tags = "[phone]"
    texto = tags + re.sub(r"\([^)]*\)\s*", "", m[4].strip()).strip()
    f = {"id": id_, "personagem": p, "voice_id": voz, "texto": texto,
         "prev_ini": float(m[2].replace(",", ".")) if m[2] else None, "prev_fim": float(m[3].replace(",", ".")) if m[3] else None}
    if (p, texto) in vistos:  # mesmo texto e voz: reaproveita o arquivo, não paga de novo
        f["igual_a"] = vistos[(p, texto)]
    else:
        vistos[(p, texto)] = id_
    falas.append(f)
assert len(falas) == {"02": 34, "03": 33, "04": 32}.get(ep, len(falas)), len(falas)
assert not any("(" in f["texto"] for f in falas)
out = SERIE / f"public/voz/ep{ep}/falas.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(falas, ensure_ascii=False, indent=1))
novas = [f for f in falas if "igual_a" not in f]
print(len(falas), "falas,", len(novas), "a gerar,", sum(len(f["texto"]) for f in novas), "caracteres")
for f in falas:
    if "igual_a" in f: print("reaproveita", f["id"], "=", f["igual_a"])
