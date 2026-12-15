"""Monta src/tempos.json (fonte única de tempos) a partir das falas prontas em public/voz/epNN/.

Uso: python3 scripts/montar_tempos.py [EP] [--medir]
- Cada fala começa no fim da anterior + RESPIRO; onde o roteiro previa um intervalo maior
  (tela preta, vinheta, buzina, corte de lugar), o intervalo do roteiro é mantido.
- Os tempos da decupagem (planos, viradas, sons) passam pelo "mapa": pares (tempo do roteiro, tempo real)
  no início e no fim de cada fala. Use mapear(t) para converter qualquer tempo da decupagem.
- Palavras: espalhadas pelos trechos com voz de cada arquivo, em proporção ao número de letras.
  shortcut: não é alinhamento real; trocar por alinhamento forçado (ElevenLabs/Whisper) se a boca ou a legenda ficarem fora.
"""
import json, re, subprocess, sys, pathlib

SERIE = pathlib.Path(__file__).resolve().parent.parent
EP = next((a for a in sys.argv[1:] if not a.startswith("-")), "02")
FPS, RESPIRO, MIN_PREVISTO = 24, (0.35 if EP >= "04" else 0.22), 0.45  # ep04+: ritmo mais lento (10/12)
VOZ = SERIE / f"public/voz/ep{EP}"


def duracao(f):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(f)]))


def trechos_com_voz(f, dur):
    o = subprocess.run(["ffmpeg", "-i", str(f), "-af", "silencedetect=n=-40dB:d=0.12", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    ini = [float(x) for x in re.findall(r"silence_start: ([0-9.]+)", o)]
    fim = [float(x) for x in re.findall(r"silence_end: ([0-9.]+)", o)]
    voz, t = [], 0.0
    for a, b in zip(ini, fim + [dur] * (len(ini) - len(fim))):
        if a - t > 0.05: voz.append((t, a))
        t = b
    if dur - t > 0.05: voz.append((t, dur))
    return voz or [(0, dur)]


def palavras(texto, voz):
    ws = texto.split()
    peso = [len(w) + 1 for w in ws]
    total_voz = sum(b - a for a, b in voz)
    alvo, acum, out = sum(peso), 0.0, []
    def no_tempo(x):  # x = fração do tempo com voz -> segundo no arquivo
        r = x * total_voz
        for a, b in voz:
            if r <= b - a: return a + r
            r -= b - a
        return voz[-1][1]
    for w, p in zip(ws, peso):
        out.append({"w": w, "ini": round(no_tempo(acum / alvo), 3), "fim": round(no_tempo((acum + p) / alvo), 3)})
        acum += p
    return out


def legendas(ws, fala):
    blocos, atual = [], []
    for i, w in enumerate(ws):
        atual.append(w)
        resto = len(ws) - i - 1
        if (len(atual) >= 5 and resto != 1) or len(atual) >= 6 or (len(atual) >= 2 and re.search(r"[.,!?…]$", w["w"])):
            blocos.append(atual); atual = []
    if atual:
        if blocos and len(atual) == 1 and len(blocos[-1]) < 6: blocos[-1] += atual
        else: blocos.append(atual)
    assert all(2 <= len(b) <= 6 for b in blocos if len(ws) >= 2), [[w["w"] for w in b] for b in blocos]
    return [{"personagem": fala["personagem"], "fala": fala["id"], "texto": " ".join(w["w"] for w in b),
             "ini": round(fala["ini"] + b[0]["ini"], 3), "fim": round(fala["ini"] + b[-1]["fim"], 3)} for b in blocos]


def planos_da_decupagem():
    num = lambda s: float(s.replace(",", "."))
    out = []
    for l in (SERIE / f"docs/03-decupagem-ep{EP}.md").read_text().splitlines():
        m = re.match(r"\| (\d\d) \| ([\d,]+) \| ([\d,]+) \|", l)
        if m: out.append((m[1], num(m[2]), num(m[3])))
    return out


def montar():
    falas = json.loads((VOZ / "falas.json").read_text())
    seq, mapa, fim_prev, fim_prev_previsto = [], [(0.0, 0.0)], 0.0, 0.0
    for f in falas:
        arq = VOZ / f"{f.get('igual_a', f['id'])}.mp3"
        dur = duracao(arq)
        previsto = f["prev_ini"] - fim_prev_previsto
        ini = f["prev_ini"] if not seq else fim_prev + (previsto if previsto >= MIN_PREVISTO else RESPIRO)
        texto = re.sub(r"\[[^\]]*\]\s*", "", f["texto"]).strip()
        fala = {"id": f["id"], "personagem": f["personagem"], "arquivo": f"voz/ep{EP}/{arq.name}",
                "texto": texto, "ini": round(ini, 3), "fim": round(ini + dur, 3)}
        fala["palavras"] = palavras(texto, trechos_com_voz(arq, dur))
        seq.append(fala)
        mapa += [(f["prev_ini"], fala["ini"]), (f["prev_fim"], fala["fim"])]
        fim_prev, fim_prev_previsto = ini + dur, f["prev_fim"]

    def mapear(t):
        for (p0, r0), (p1, r1) in zip(mapa, mapa[1:]):
            if p0 <= t <= p1 and p1 > p0: return r0 + (t - p0) * (r1 - r0) / (p1 - p0)
        return mapa[-1][1] + (t - mapa[-1][0])  # depois da última fala: mesmo ritmo do roteiro

    planos = [{"plano": n, "ini": round(mapear(a), 3), "fim": round(mapear(b), 3)} for n, a, b in planos_da_decupagem()]
    total = planos[-1]["fim"]
    return {"fps": FPS, "total_s": round(total, 3), "total_frames": round(total * FPS),
            "falas": seq, "legendas": [l for f in seq for l in legendas(f["palavras"], f)],
            "planos": planos, "mapa": [[round(p, 3), round(r, 3)] for p, r in mapa]}


def maior_silencio_do_leo(t):
    d = [f for f in t["falas"] if f["personagem"] == "leo"]
    return max(((b["ini"] - a["fim"]), a["id"]) for a, b in zip(d, d[1:]))


if __name__ == "__main__":
    t = montar()
    calado = maior_silencio_do_leo(t)
    print(f"total {t['total_s']:.1f} s ({t['total_frames']} quadros); Léo mais calado: {calado[0]:.1f} s depois de {calado[1]}")
    if "--medir" in sys.argv: sys.exit()
    assert all(a["fim"] <= b["ini"] for a, b in zip(t["falas"], t["falas"][1:])), "falas encavaladas"
    # A tela preta do sino (bíblia) é a exceção aos ~5 s calado: lá quem fala é o som.
    # ep04: a vó e a mãe discutem do telhado (8,8 s) e a contagem até o CEM (7,6 s): roteiro aprovado assim; o som põe a respiração do Léo.
    LIMITE, CALADO = 115, (9.0 if EP == "04" else 6.5)
    assert 90 <= t["total_s"] <= LIMITE, f"duração fora de 90–{LIMITE} s: {t['total_s']:.1f}"
    assert calado[0] <= CALADO, f"Léo calado {calado[0]:.1f} s depois de {calado[1]}"
    (SERIE / "src/tempos.json").write_text(json.dumps(t, ensure_ascii=False, indent=1))
    print("src/tempos.json gravado")
