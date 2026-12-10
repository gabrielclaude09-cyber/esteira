"""Monta public/voz/epNN/falas.json a partir do roteiro (linhas "NOME (nota): [tags] texto")."""
import json, re, sys, pathlib
SERIE = pathlib.Path(__file__).resolve().parent.parent
ep = sys.argv[1] if len(sys.argv) > 1 else "01"
NOMES = {"MOISÉS": "moises", "TCHELO": "tchelo", "LARA": "lara", "PIPOCA": "pipoca", "SOCORRO": "socorro",
         "NARRADOR": "narrador", "TODOS": "todos", "SEU NONATO": "nonato", "DUDU": "dudu"}
# Vozes prontas do Gemini (casting automático, 10/12). Sotaque e timbre vão no style (BASE em vozes_gemini.py).
VOZES = {"moises": "Fenrir", "tchelo": "Charon", "lara": "Kore", "socorro": "Sulafat", "pipoca": "Leda",
         "narrador": "Rasalgethi", "todos": "Iapetus", "nonato": "Gacrux", "dudu": "Orus"}
# Como a voz deve ler (o texto do roteiro e da legenda não muda): "X" saía "Vamos", "…às cinco" saía embolado.
FALAR = {"Um X…": "Um xis…", "…às cinco.": "Às cinco."}
linha = re.compile(r"^(" + "|".join(NOMES) + r")(?: \(([^)]*)\))?: (.+)$")
falas, vistos = [], {}
for l in (SERIE / f"docs/02-roteiro-ep{ep}.md").read_text().splitlines():
    m = linha.match(l.strip())
    if not m: continue
    p, nota, texto = NOMES[m[1]], m[2] or "", m[3].strip()
    for a, b in FALAR.items(): texto = texto.replace(a, b)
    n = sum(f["personagem"] == p for f in falas) + 1
    f = {"id": f"{p}-{n:02d}", "personagem": p, "voice_id": VOZES[p], "texto": texto}
    chave = (p, re.sub(r"\[[^\]]*\]|[….!?]", "", texto).strip())
    if "MESMO áudio" in nota:  # o dia se repete: reaproveita o arquivo da 1ª vez (cortado, se o roteiro pedir)
        orig = next(x["id"] for x in falas if x["personagem"] == p and "igual_a" not in x)
        # CORTADO: <id>.mp3 é feito do original com ffmpeg (atrim + fade), sem gerar no Gemini
        f["cortado_de" if "CORTADO" in nota else "igual_a"] = orig
    elif chave in vistos: f["igual_a"] = vistos[chave]
    else: vistos[chave] = f["id"]
    falas.append(f)
assert len(falas) == {"01": 32}.get(ep, len(falas)), len(falas)
assert not any("(" in f["texto"] for f in falas)
out = SERIE / f"public/voz/ep{ep}/falas.json"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(falas, ensure_ascii=False, indent=1))
novas = [f for f in falas if "igual_a" not in f and "cortado_de" not in f]
print(len(falas), "falas,", len(novas), "a gerar,", sum(len(f["texto"]) for f in novas), "caracteres")
for f in falas:
    if "igual_a" in f or "cortado_de" in f: print("reaproveita", f["id"], "=", f.get("igual_a") or f["cortado_de"] + " (cortado)")
