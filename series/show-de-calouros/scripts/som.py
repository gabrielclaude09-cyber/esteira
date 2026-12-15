"""Som do episódio (sem créditos): ambiente, efeitos e trilha sintetizados com numpy, mixados com as falas.

Uso: python3 scripts/som.py [EP]  ->  public/sons/epNN/mix.wav (mono, 44,1 kHz)
- Tempos: coluna "Som-chave" da decupagem (tempo do roteiro, passado pelo "mapa" do src/tempos.json);
  item sem tempo cai no início do plano; efeito contínuo vai até o fim do plano.
- Ambiente pelo "Lugar" do plano; whoosh em cada virada de cabeça (coluna "Cabeça").
- O impacto principal é o item com "mais alto": canal à parte, não abaixa sob a voz.
"""
import json, re, subprocess, sys, pathlib
import numpy as np

SERIE = pathlib.Path(__file__).resolve().parent.parent
EP = sys.argv[1] if len(sys.argv) > 1 else "01"
SR = 44100
rng = np.random.default_rng(13)
num = lambda s: float(s.replace(",", "."))
TEMPO = r"(\d+,\d+)"


# ---------- utilidades ----------
def tt(d): return np.arange(int(d * SR)) / SR
def ruido(d): return rng.standard_normal(int(d * SR))
def db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
def pico(x, nivel): return x / (np.max(np.abs(x)) + 1e-12) * 10 ** (nivel / 20)


def lp(x, fc):  # passa-baixa de 1 polo, pela FFT
    f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(np.fft.rfft(x) / (1 + 1j * f / fc), len(x))


def hp(x, fc): return x - lp(x, fc)
def bp(x, lo, hi, n=2):
    for _ in range(n): x = lp(hp(x, lo), hi)
    return x


def env(n, a=0.005, r=0.05):
    e = np.ones(n); a, r = min(int(a * SR), n // 2), min(int(r * SR), n // 2)
    if a: e[:a] = np.linspace(0, 1, a)
    if r: e[-r:] *= np.linspace(1, 0, r)
    return e


def decai(d, tau): return np.exp(-tt(d) / tau)
def nota(f): return 440 * 2 ** ((f - 69) / 12)


def batidas(d, vezes, um):  # espalha um som curto nos tempos dados
    out = np.zeros(int(d * SR))
    for t in vezes:
        s = um(); i = int(t * SR); k = min(len(s), len(out) - i)
        if k > 0: out[i:i + k] += s[:k]
    return out


# ---------- sons ----------
def palma(): return bp(ruido(0.03), 800, 4000) * decai(0.03, 0.006)
def clique(f=3000): return bp(ruido(0.02), f / 2, f * 2) * decai(0.02, 0.003)


def buzina(d, grave=False):
    t = tt(d); f = 98 if grave else 196
    fase = lambda k: 2 * np.pi * np.cumsum(f * k * (1 + 0.03 * np.sin(2 * np.pi * 5.5 * t))) / SR
    x = np.sign(np.sin(fase(1))) + 0.7 * np.sign(np.sin(fase(1.26)))  # duas palhetas meio desafinadas
    return lp(x, 2200 if grave else 3200) * env(len(t), 0.01, 0.04)


def whoosh(d=0.35):
    t = tt(d); x = bp(ruido(d), 250, 2500)
    return x * np.sin(np.pi * t / d) ** 2


def risada(d=1.6):
    out = np.zeros(int(d * SR))
    for _ in range(7):  # várias pessoas, "ha-ha" de 4 a 6 por segundo, abafado no chiado da TV
        r = rng.uniform(4, 6); t = tt(d)
        out += np.clip(np.sin(2 * np.pi * r * t + rng.uniform(0, 6)), 0, 1) ** 2 * bp(ruido(d), 400, 1600) * rng.uniform(0.5, 1)
    return lp(out, 1200) * env(len(out), 0.2, 0.6)


def reed(f, d):  # palheta da gaita: harmônicos + trêmolo
    t = tt(d); fase = 2 * np.pi * f * t
    x = sum(np.sin(k * fase) / k ** 1.3 for k in range(1, 8)) * (1 + 0.25 * np.sin(2 * np.pi * 6 * t))
    return x * env(len(t), 0.04, 0.08) + 0.02 * bp(ruido(d), 1000, 4000)


MELODIA_GAITA = [(64, .4), (67, .4), (69, .6), (67, .3), (64, .5), (62, .4), (60, .8), (62, .4), (64, 1.0)]


def gaita(d):
    partes = [reed(nota(m), s) for m, s in MELODIA_GAITA]
    x = np.concatenate(partes); x = np.tile(x, int(np.ceil(d * SR / len(x))))[:int(d * SR)]
    return x * env(len(x), 0.3, 0.5)


def cucu():  # "cu-cu" rouco: duas notas descendo uma terça
    t = tt(0.22)
    um = lambda f: (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(6 * np.pi * f * t) + 0.5 * bp(ruido(0.22), f, 3 * f)) * env(len(t), 0.01, 0.08)
    return lp(np.concatenate([um(700), np.zeros(int(0.08 * SR)), um(560)]), 1800)


def jingle(lenta=False):
    notas = [72, 76, 79, 84, 79, 84]; d = 0.22 if lenta else 0.11
    out = []
    for i, m in enumerate(notas):
        f = nota(m) * (1 - (0.04 * np.sin(i * 1.7) if lenta else 0)); t = tt(d)
        if lenta: f = f * (1 - 0.03 * t / d)  # fita esticando, desafina para baixo
        out.append(np.sign(np.sin(2 * np.pi * np.cumsum(np.full(len(t), f)) / SR)) * env(len(t), 0.005, 0.03))
    t = tt(0.9 if lenta else 0.5)
    acorde = sum(np.sign(np.sin(2 * np.pi * nota(m) * (0.97 if lenta else 1) * t)) for m in (72, 76, 79)) / 3
    out.append(acorde * env(len(t), 0.01, 0.3))
    return lp(np.concatenate(out), 2500 if lenta else 5000)


def metais():
    t = tt(0.7)
    x = sum(((f * t) % 1 * 2 - 1) for f in (nota(60), nota(64), nota(67), nota(72)))
    return lp(x, 2200) * env(len(t), 0.03, 0.25)


def zumbido(d):
    t = tt(d); x = ((120 * t) % 1 * 2 - 1) + 0.5 * np.sin(2 * np.pi * 240 * t)
    return lp(x, 700) * env(len(t), 0.3, 0.2) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.7 * t))


def aplauso(d): return lp(batidas(d, np.sort(rng.uniform(0, d, int(35 * d))), palma), 5000) * env(int(d * SR), 0.3, 0.5)


def palmas_ritmadas(d):  # 2,2 por segundo, o mesmo ritmo da plateia animada (Programa.tsx)
    vezes = [b + rng.normal(0, 0.02) for b in np.arange(0, d, 1 / 2.2) for _ in range(18)]
    return batidas(d, [v for v in vezes if v >= 0], palma)


def passo(): return lp(ruido(0.12), 250) * decai(0.12, 0.03) + 0.5 * np.sin(2 * np.pi * 80 * tt(0.12)) * decai(0.12, 0.04)
def passos(d): return batidas(d, np.arange(0.05, d, 0.5), passo)


def fio(): return np.concatenate([clique(1500) * 4, bp(ruido(0.25), 500, 3000) * decai(0.25, 0.06)])
def pano(): return batidas(0.8, [0, 0.25, 0.5], lambda: bp(ruido(0.08), 300, 3000) * np.sin(np.pi * tt(0.08) / 0.08))
def plastico(d): return batidas(d, rng.uniform(0, d, int(25 * d)), lambda: clique(4000) * rng.uniform(0.3, 1))
def pipoca(d=1.5): return batidas(d, rng.uniform(0, d, int(7 * d)), lambda: bp(ruido(0.012), 900, 3000) * decai(0.012, 0.003))


def porta():
    t = tt(1.3); f = 330 + 120 * np.sin(2 * np.pi * 0.6 * t) + 15 * rng.standard_normal(len(t)).cumsum() / SR ** 0.5
    x = (np.cumsum(f) / SR) % 1 * 2 - 1
    return bp(x, 500, 3000) * env(len(t), 0.2, 0.3)


def vibracao(d=1.5):
    t = tt(d); x = lp(np.sign(np.sin(2 * np.pi * 170 * t)), 400)
    return x * ((t % 0.7) < 0.4)


def toque(d=1.5):
    t = tt(d); f = np.where((t % 0.4) < 0.2, 880, 1320)
    return lp(np.sin(2 * np.pi * np.cumsum(f) / SR) * ((t % 1.2) < 0.8), 700)


def chiado_tel(d): n = int(d * SR); return bp(ruido(d), 300, 3400)[:n] * (0.6 + 0.4 * rng.random(int(d * 30) + 1).repeat(SR // 30 + 1)[:n])


def glitch(d):
    n = int(d * SR); x = np.zeros(n); i = 0
    while i < n:  # pedaços de ruído "esmagado" ligando e desligando
        k = int(rng.uniform(0.02, 0.12) * SR)
        if rng.random() < 0.6: x[i:i + k] = np.repeat(rng.uniform(-1, 1, k // 40 + 1), 40)[:len(x[i:i + k])]
        i += k
    return lp(x, 6000)


def bipe(): return batidas(1.2, [0, 0.4, 0.8], lambda: np.sin(2 * np.pi * 425 * tt(0.2)) * env(int(0.2 * SR), 0.005, 0.01))


def clique_tv():  # clique + baque do tubo + apito agudo do tubo ligando
    t = tt(0.6); c = clique(2000) * 3
    return np.pad(c, (0, len(t) - len(c))) + np.sin(2 * np.pi * 60 * t) * decai(0.6, 0.05) + 0.15 * np.sin(2 * np.pi * 7800 * t) * env(len(t), 0.05, 0.3)


def toc():
    um = lambda: np.sin(2 * np.pi * 1100 * tt(0.12)) * decai(0.12, 0.012) + 0.7 * np.sin(2 * np.pi * 200 * tt(0.12)) * decai(0.12, 0.025)
    return batidas(0.6, [0, 0.28], um)


def pulso(d):  # coração grave: tum-tum a cada 0,85 s
    um = lambda: np.sin(2 * np.pi * 50 * tt(0.25)) * decai(0.25, 0.06)
    return batidas(d, [v for b in np.arange(0, d, 0.85) for v in (b, b + 0.22)], um)


def pancada():
    t = tt(1.5); f = 35 + 35 * np.exp(-t / 0.08)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * decai(1.5, 0.35) + 0.6 * lp(ruido(1.5), 300) * decai(1.5, 0.04)


def orgao(d):
    t = tt(d); x = 0
    for m in (45, 48, 52, 57):  # lá menor, grave
        f = nota(m) * (1 + 0.002 * np.sin(2 * np.pi * 5 * t))
        x = x + sum(w * np.sin(2 * np.pi * k * np.cumsum(f) / SR) for k, w in ((1, 1), (2, .5), (3, .3), (4, .2)))
    return x * env(len(t), 0.8, 1.0)


def trovao(longe=False):
    d = 3.5; x = lp(ruido(d), 120 if longe else 220) * (decai(d, 0.9) * (1 - np.exp(-tt(d) / 0.05)))
    return x + (0 if longe else 0.3 * lp(ruido(d), 2000) * decai(d, 0.05))


# ---------- ambiente (uma faixa do episódio inteiro para cada) ----------
def chuva(d):
    x = bp(ruido(d), 400, 5000, 1) * (0.8 + 0.2 * np.sin(2 * np.pi * 0.13 * tt(d)))
    return x + 0.6 * batidas(d, rng.uniform(0, d, int(14 * d)), lambda: bp(ruido(0.015), 2000, 6000) * decai(0.015, 0.004))


def chiado(d): return hp(ruido(d), 3500)
def tique(d): return batidas(d, np.arange(0, d, 0.5), lambda: clique(2500 + 800 * rng.integers(2)))
def geladeira(d): t = tt(d); return np.sin(2 * np.pi * 60 * t) + 0.5 * np.sin(2 * np.pi * 120 * t) + 0.3 * lp(ruido(d), 300)


def drone(d):
    t = tt(d)
    return sum(np.sin(2 * np.pi * f * t + 0.3 * np.sin(2 * np.pi * 0.1 * t)) for f in (55, 82.41, 130.81)) + 0.5 * lp(ruido(d), 150)


# ---------- decupagem e tempos ----------
def ler_decupagem():
    planos = []
    for l in (SERIE / f"docs/03-decupagem-ep{EP}.md").read_text().splitlines():
        c = [x.strip() for x in l.strip().strip("|").split("|")]
        if len(c) == 9 and re.fullmatch(r"\d\d", c[0]):
            planos.append({"n": c[0], "ini": num(c[1]), "fim": num(c[2]), "lugar": c[3], "cabeca": c[5], "som": c[8]})
    return planos


# (padrão, nome, contínuo?) - o texto achado é "consumido" para não casar de novo (ex.: "metais da vinheta" não vira vinheta)
CATALOGO = [
    (r"buzina", "buzina", False), (r'"cu-cu" rouco do cuco', "cucu", False), (r"tique-taque para", "tique_para", False),
    (r"(^|, )cuco(,|$)", "tique", False), (r"risada", "risada", False), (r"gaita", "gaita", True), (r"pano de prato", "pano", False),
    (r"estalo da tv|estalo no chiado", "estalo", False), (r"plástico", "plastico", True), (r"vinheta distorcida, lenta", "vinheta_lenta", False),
    (r"metais da vinheta", "metais", False), (r"^vinheta$", "vinheta", False), (r"pipoca estourando", "pipoca", False),
    (r"aplauso", "aplauso", True), (r"trovão longe", "trovao_longe", False), (r"trovão", "trovao", False),
    (r"passos", "passos", True), (r"fio arrancado", "fio", False), (r"chiado subindo", "chiado_sobe", True),
    (r"chiado da guarita|chiado com a voz do pai", "chiado_tel", True), (r"zumbido do holofote", "zumbido", True),
    (r"palmas ritmadas", "palmas", True), (r"porta do porão rangendo", "porta", False), (r"vibração", "vibracao", False),
    (r"toque abafado", "toque", False), (r"glitch", "glitch", True), (r"bipe", "bipe", False), (r"clique da tv", "clique_tv", False),
    (r"toc, toc", "toc", False), (r"pulso grave", "pulso", True), (r"pancada grave", "pancada", False), (r"órgão", "orgao", True),
]


def eventos(planos):
    ev, sobra = [], []
    for p in planos:
        for item in [x.strip() for x in p["som"].split(";")]:
            texto, achou = item.lower(), False
            tempos = [(m.start(), num(m[1])) for m in re.finditer(TEMPO, texto)]
            for padrao, nome, continuo in CATALOGO:
                m = re.search(padrao, texto)
                if not m: continue
                achou = True
                texto = texto[:m.start()] + " " * (m.end() - m.start()) + texto[m.end():]
                depois = [t for pos, t in tempos if pos > m.start()]
                t = depois[0] if depois else (tempos[0][1] if tempos else p["ini"])
                fim = depois[1] if len(depois) > 1 else (t if "corta" in item.lower() else (p["fim"] if continuo else None))
                ev.append({"nome": nome, "t": t, "fim": fim, "plano": p["n"], "item": item.lower()})
            if not achou and item not in ("—", ""): sobra.append(f"{p['n']}: {item}")
    return ev, sobra


def viradas(planos):
    out = []
    for p in planos:
        c = p["cabeca"]
        vezes = [num(x) for x in re.findall(r"em " + TEMPO, c)] + [num(x) for x in re.findall(r"\(" + TEMPO + "–", c)]
        if "→" in c or "desce" in c or "sobe" in c: vezes.append(p["ini"])
        out += vezes
    out = sorted(out)
    return [t for i, t in enumerate(out) if i == 0 or t - out[i - 1] > 0.25]


def carregar(arq):
    b = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(SERIE / "public" / arq), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"])
    return np.frombuffer(b, np.float32).astype(float)


def lufs(x):
    o = subprocess.run(["ffmpeg", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", "ebur128", "-f", "null", "-"],
                       input=x.astype(np.float32).tobytes(), capture_output=True).stderr.decode()
    return float(re.findall(r"I:\s+(-?[\d.]+) LUFS", o)[-1])


# ---------- montagem ----------
def montar():
    tem = json.loads((SERIE / "src/tempos.json").read_text())
    mapa = tem["mapa"]

    def mapear(t):  # o mesmo do montar_tempos.py: tempo do roteiro -> tempo real
        for (p0, r0), (p1, r1) in zip(mapa, mapa[1:]):
            if p0 <= t <= p1 and p1 > p0: return r0 + (t - p0) * (r1 - r0) / (p1 - p0)
        return mapa[-1][1] + (t - mapa[-1][0])

    D = tem["total_s"] + 1.0; N = int(D * SR)
    planos = ler_decupagem()
    reais = {p["plano"]: p for p in tem["planos"]}
    for p in planos: p["rini"], p["rfim"] = reais[p["n"]]["ini"], reais[p["n"]]["fim"]
    i = lambda t: int(t * SR)

    # ambiente: ganho por lugar, com cruzamento de 50 ms nos cortes
    lugar = {"sala": dict(chuva=-40, chiado=-46, tique=-40), "cozinha": dict(chuva=-42, geladeira=-44),
             "—": dict(chuva=-46), "cartão": {}}
    faixas = {"chuva": chuva(D), "chiado": chiado(D), "tique": tique(D), "geladeira": lp(geladeira(D), 400)}
    ganho = {k: np.zeros(N) for k in faixas}
    for p in planos:
        for k, v in lugar[p["lugar"]].items(): ganho[k][i(p["rini"]):i(p["rfim"])] = 10 ** (v / 20) / (np.sqrt(np.mean(faixas[k][:SR * 5] ** 2)) + 1e-12)
    ev, sobra = eventos(planos)
    t_ini = next(e["t"] for e in ev if e["nome"] == "tique"); t_fim = next(e["t"] for e in ev if e["nome"] == "tique_para")
    ganho["tique"][:i(mapear(t_ini))] = 0; ganho["tique"][i(mapear(t_fim)):] = 0
    k50 = np.hanning(int(0.1 * SR)); k50 /= k50.sum()
    fundo = sum(faixas[k] * np.convolve(ganho[k], k50, "same") for k in faixas)

    # trilha: drone menor que cresce até o plano 35; some na tela preta, no cartão e ~1 s antes do último trecho
    ult = planos[-2]; dr = drone(D)
    curva = np.interp(np.arange(N) / SR, [0, ult["rini"], ult["rfim"]], [10 ** (-52 / 20), 10 ** (-34 / 20), 10 ** (-30 / 20)])
    for p in planos:
        if p["lugar"] in ("—", "cartão"): curva[i(p["rini"]):] = 0 if p["lugar"] == "cartão" else curva[i(p["rini"]):]
        if p["lugar"] == "—": curva[i(p["rini"]):i(p["rfim"])] = 0
    silencio = (i(ult["rini"] - 1.0), i(ult["rini"]))
    fundo[silencio[0]:silencio[1]] *= 0.08; curva[silencio[0]:silencio[1]] *= 0.05
    fundo += pico(dr, 0) * np.convolve(curva, k50, "same") / (np.sqrt(np.mean(pico(dr, 0) ** 2)))

    # efeitos (nível de pico em dBFS antes da mixagem)
    NIVEL = dict(buzina=-9, cucu=-20, risada=-24, gaita=-22, pano=-22, estalo=-20, plastico=-26, vinheta=-16, vinheta_lenta=-17,
                 metais=-16, pipoca=-24, aplauso=-22, trovao=-12, trovao_longe=-22, passos=-22, fio=-16, chiado_sobe=-30,
                 chiado_tel=-30, zumbido=-24, palmas=-18, porta=-22, vibracao=-20, toque=-26, glitch=-20, bipe=-20,
                 clique_tv=-16, toc=-12, pulso=-14, pancada=-4, orgao=-15)
    efeitos, impacto, vozes_tel = np.zeros(N), np.zeros(N), []
    buzinas = [e["t"] for e in ev if e["nome"] == "buzina"]
    for e in ev:
        nome, t = e["nome"], mapear(e["t"])
        fim = mapear(e["fim"]) if e["fim"] is not None else None
        d = (fim - t) if fim and fim > t else 1.5
        if nome == "zumbido":  # o holofote segue aceso até a próxima buzina, se vier logo
            prox = [b for b in buzinas if 0 < b - e["t"] < 10]
            if prox: d = mapear(prox[0]) - t
        if nome == "orgao": d = D - t
        if nome == "buzina" and "corta" in e["item"] and e["fim"] == e["t"]: t, d = t - 0.35, 0.35  # golpe curto que termina no corte
        g = {"buzina": lambda: buzina(d if "mais alto" not in e["item"] else 1.6, grave="grave" in e["item"]),
             "cucu": cucu, "risada": risada, "gaita": lambda: gaita(d) * (0.4 if "fraquinha" in e["item"] else 1), "pano": pano,
             "estalo": lambda: clique(2500), "plastico": lambda: plastico(d), "vinheta": jingle, "vinheta_lenta": lambda: jingle(True),
             "metais": metais, "pipoca": pipoca, "aplauso": lambda: aplauso(d), "trovao": trovao, "trovao_longe": lambda: trovao(True),
             "passos": lambda: passos(d), "fio": fio, "chiado_sobe": lambda: chiado(d) * np.linspace(0.2, 1, int(d * SR)),
             "chiado_tel": lambda: chiado_tel(d), "zumbido": lambda: zumbido(d), "palmas": lambda: palmas_ritmadas(d), "porta": porta,
             "vibracao": vibracao, "toque": toque, "glitch": lambda: glitch(d), "bipe": bipe, "clique_tv": clique_tv, "toc": toc,
             "pulso": lambda: pulso(d), "pancada": pancada, "orgao": lambda: orgao(d)}.get(nome)
        if not g: continue
        s = g()
        if nome == "gaita" and "fraquinha" in e["item"]: s = lp(s, 1500)
        alvo = impacto if "mais alto" in e["item"] else efeitos
        s = pico(s, -1 if alvo is impacto else NIVEL[nome] - (8 if nome == "gaita" and "fraquinha" in e["item"] else 0) - (3 if "corta seco" in e["item"] else 0))
        a = i(t); k = min(len(s), N - a); alvo[a:a + k] += s[:k]
        if nome == "chiado_tel" and "picotada" in e["item"]: vozes_tel.append((t, t + d))
    for t in viradas(planos):
        s = pico(whoosh(), -24); a = i(mapear(t)); efeitos[a:a + len(s)] += s

    # vozes: telefone (Pai e Tio no celular), eco de estúdio no Tio da TV (menos sussurro), exclamação +2 dB
    tags = {f["id"]: f["texto"] for f in json.loads((SERIE / f"public/voz/ep{EP}/falas.json").read_text())}
    no_celular = [(p["rini"], p["rfim"]) for p in planos if p["cabeca"].startswith("`celular`")]
    voz = np.zeros(N)
    for f in tem["falas"]:
        x = carregar(f["arquivo"]); tg = tags[f["id"]]; sussurro = "[whispers]" in tg
        cel = f["personagem"] == "pai" or (f["personagem"] == "tio" and not sussurro and any(a <= f["ini"] < b for a, b in no_celular))
        if cel:
            x = np.tanh(2 * bp(x, 300, 3400)) / 2
            if any(a <= f["ini"] < b for a, b in vozes_tel):  # voz do Pai picotada
                x = x * (((np.arange(len(x)) / SR * 7) % 1) < 0.65)
            x = pico(x, -3)
        elif f["personagem"] == "tio" and not sussurro:
            x = np.pad(x, (0, int(0.4 * SR)))
            x = x + 0.32 * np.roll(x, int(0.18 * SR)) + 0.12 * np.roll(x, int(0.36 * SR))
        if "[shouts]" in tg: x *= 10 ** (2 / 20)
        a = i(f["ini"]); k = min(len(x), N - a); voz[a:a + k] += x[:k]

    # ducking: o fundo (ambiente + trilha + efeitos) abaixa 8 dB sob a voz, rampa de 80 ms; o impacto não abaixa
    tem_voz = np.convolve(np.abs(voz) > 10 ** (-45 / 20), np.ones(int(0.05 * SR)), "same") > 0
    r = np.hanning(int(0.16 * SR)); r /= r.sum()
    duck = 1 - (1 - 10 ** (-8 / 20)) * np.clip(np.convolve(tem_voz.astype(float), r, "same"), 0, 1)
    AMBIENTE_DB = 7  # ambiente + trilha juntos, para a voz ficar ~8 a 12 dB acima do fundo (mediana)
    fundo_final = (fundo * 10 ** (AMBIENTE_DB / 20) + efeitos) * duck
    mix = voz + fundo_final + impacto
    return mix, voz, fundo_final, impacto, tem, sobra


if __name__ == "__main__":
    mix, voz, fundo, impacto, tem, sobra = montar()
    if sobra: print("itens do Som-chave sem som (de propósito ou faltando):", *sobra, sep="\n  ")
    ganho = 10 ** ((-17.5 - lufs(mix)) / 20)
    mix, voz, fundo, impacto = (x * ganho for x in (mix, voz, fundo, impacto))
    lim = 10 ** (-1.2 / 20)
    if np.max(np.abs(mix)) > lim: mix = np.tanh(mix / lim) * lim  # teto em -1,2 dBFS
    # o impacto principal é o maior pico; a voz fica pelo menos 6 dB acima do fundo em cada fala
    a, b = np.flatnonzero(impacto)[[0, -1]]
    pico_imp = np.max(np.abs(mix[a:b])); fora = np.max(np.abs(np.concatenate([mix[:a], mix[b:]])))
    assert pico_imp >= fora, f"impacto {20*np.log10(pico_imp):.1f} dBFS não é o maior pico ({20*np.log10(fora):.1f})"
    margens = []
    for f in tem["falas"]:
        s = slice(int(f["ini"] * SR), int(f["fim"] * SR))
        margens.append((db(voz[s]) - db(fundo[s]), f["id"]))
    pior = min(margens)
    assert np.max(np.abs(mix)) <= 10 ** (-1 / 20) + 1e-6, "pico acima de -1 dBFS"
    out = SERIE / f"public/sons/ep{EP}/mix.wav"; out.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(out)], input=pcm.tobytes(), check=True)
    print(f"mix {lufs(mix):.1f} LUFS, pico {20*np.log10(np.max(np.abs(mix))):.1f} dBFS; voz sobre o fundo: pior {pior[0]:.1f} dB ({pior[1]}), "
          f"mediana {np.median([m for m, _ in margens]):.1f} dB")
    assert pior[0] >= 6, f"voz só {pior[0]:.1f} dB acima do fundo em {pior[1]}"
    print(out)
