"""Resumo do src/tempos.json: uma linha por legenda e por plano. Leia isto no lugar do arquivo inteiro
(o arquivo tem o tempo de cada palavra e custa ~8 mil tokens; o resumo, ~1 mil).
Uso: python3 modelos/resumo_tempos.py series/<serie>/src/tempos.json"""
import json, sys
d = json.load(open(sys.argv[1], encoding="utf-8"))
assert d["legendas"], "tempos.json sem legendas"
print(f"total {d['total_s']} s, {d['total_frames']} frames a {d['fps']} fps")
print("planos: " + "  ".join(f"{p['plano']} {p['ini']:.1f}-{p['fim']:.1f}" for p in d.get("planos", [])))
for l in d["legendas"]:
    print(f"{l['ini']:6.2f}-{l['fim']:6.2f} {l['personagem']}: {l['texto']}")
