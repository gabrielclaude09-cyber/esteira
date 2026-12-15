"""Monta public/voz/epNN/falas.json a partir do roteiro (uma fala por linha "NOME (ini–fim): texto")."""
import json, re, sys, pathlib
SERIE = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "01"
NOMES = {"DAVI": "davi", "MÃE": "mae", "BENTO": "bento", "PREFEITO": "prefeito", "MOLHADOS": "molhados"}
# Vozes prontas do Gemini (bíblia de As Duas Cidades).
VOZES = {"davi": "Fenrir", "mae": "Kore", "bento": "Leda", "prefeito": "Algieba", "molhados": "Enceladus"}
linha = re.compile(r"^(DAVI|MÃE|BENTO|PREFEITO|MOLHADOS) \(([\d,]+)–([\d,]+)\): (.+)$")
# Direção entre parênteses seria lida em voz alta: vira tag (o efeito de telhado/telefone fica com o sonoplasta).
DIRECAO = [("longe, abaixo", "[far]")]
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
    f = {"id": id_, "personagem": p, "voice_id": VOZES[p], "texto": texto,
         "prev_ini": float(m[2].replace(",", ".")), "prev_fim": float(m[3].replace(",", "."))}
    if (p, texto) in vistos:  # mesmo texto e voz: reaproveita o arquivo, não paga de novo
        f["igual_a"] = vistos[(p, texto)]
    else:
        vistos[(p, texto)] = id_
    falas.append(f)
assert len(falas) == 35, len(falas)
assert not any("(" in f["texto"] for f in falas)
out = SERIE / f"public/voz/ep{ep}/falas.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(falas, ensure_ascii=False, indent=1))
novas = [f for f in falas if "igual_a" not in f]
print(len(falas), "falas,", len(novas), "a gerar,", sum(len(f["texto"]) for f in novas), "caracteres")
for f in falas:
    if "igual_a" in f: print("reaproveita", f["id"], "=", f["igual_a"])
