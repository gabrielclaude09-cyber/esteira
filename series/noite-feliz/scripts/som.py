"""Som da Noite Feliz (sem créditos): ambiente, efeitos e trilha sintetizados com numpy, mixados com as falas.

Uso: python3 scripts/som.py [EP]  ->  public/sons/epNN/mix.wav (mono, 44,1 kHz)
- Tempos: coluna "Som-chave" da decupagem (tempo do roteiro, passado pelo "mapa" do src/tempos.json);
  item sem tempo cai no início do plano; efeito contínuo vai até o fim do plano.
- "~1 s de silêncio total (a–b)" no "O que se vê" zera o fundo nesse trecho; o plano de olhos fechados não tem ambiente.
- O impacto principal é o item com "mais alto" (o SINO): canal à parte, não abaixa sob a voz.
"""
import importlib.util, json, re, subprocess, sys, pathlib
import numpy as np
sys.dont_write_bytecode = True  # não sujar o __pycache__ versionado do Show de Calouros

SERIE = pathlib.Path(__file__).resolve().parent.parent
EP = sys.argv[1] if len(sys.argv) > 1 else "02"
# shortcut: os sons genéricos vêm do som.py do Show de Calouros; mover para modelos/ quando uma terceira série usar.
_spec = importlib.util.spec_from_file_location("base", SERIE.parent / "show-de-calouros/scripts/som.py")
B = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(B); B.SERIE = SERIE  # carregar() lê desta série
SR, tt, ruido, db, pico, lp, hp, bp, env, decai, nota, batidas = (B.SR, B.tt, B.ruido, B.db, B.pico, B.lp, B.hp, B.bp,
                                                                  B.env, B.decai, B.nota, B.batidas)
rng = np.random.default_rng(25)
num = lambda s: float(s.replace(",", "."))
TEMPO = r"(\d+,\d+)"


# ---------- sons da série ----------
def guizo():  # um sacudir: vários sininhos metálicos inarmônicos, curtos
    out = np.zeros(int(0.12 * SR))
    for _ in range(5):
        f = rng.uniform(4200, 8200); t = tt(0.12); a = int(rng.uniform(0, 0.03) * SR)
        s = (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 1.48 * t)) * decai(0.12, 0.025)
        out[a:] += s[:len(out) - a]
    return out


def guizos(d, ritmo=3.0, acelera=False):  # ritmo = sacudidas por segundo
    vezes, t = [], 0.0
    while t < d:
        vezes.append(t); r = ritmo * (1 + 2.5 * t / d if acelera else 1); t += rng.uniform(0.6, 1.4) / r
    return batidas(d, vezes, guizo)


def sino():  # sino de bronze grande: parciais de sino, decaimento longo
    t = tt(4.0); f = 196
    x = sum(w * np.sin(2 * np.pi * f * k * t) * decai(4.0, tau) for k, w, tau in
            ((0.5, .6, 2.5), (1, 1, 1.8), (1.19, .5, 1.2), (1.5, .45, 1.0), (2, .4, .8), (2.52, .3, .5), (3.01, .2, .4)))
    return x + np.pad(B.clique(1800) * 2, (0, len(t) - len(B.clique(1800))))


def grilos(d):
    t = tt(d); trem = (np.sin(2 * np.pi * 28 * t) > 0) * ((t % 0.9) < 0.35)
    return np.sin(2 * np.pi * 4600 * t) * trem + 0.6 * np.sin(2 * np.pi * 5100 * t) * np.roll(trem, int(0.4 * SR))


def vela(d): return batidas(d, rng.uniform(0, d, int(3 * d)), lambda: bp(ruido(0.01), 1500, 6000) * decai(0.01, 0.002))
def respiracao(d): t = tt(d); return bp(ruido(d), 300, 1800) * np.sin(np.pi * (t % 1.3) / 1.3) ** 4
def batida_porta(): return B.pancada()[:int(0.5 * SR)] * decai(0.5, 0.08)
def veneziana(): return batidas(0.3, [0, 0.07], lambda: B.clique(1200) * 3 + 0.5 * np.sin(2 * np.pi * 180 * tt(0.02)))
def tremer(d): return batidas(d, np.arange(0, d, 0.11) + rng.uniform(0, 0.03, len(np.arange(0, d, 0.11))), lambda: B.toc()[:int(0.12 * SR)])
def arrastar(d=0.9): t = tt(d); return bp(ruido(d), 200, 1500) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * env(len(t), 0.05, 0.1)
def telha(): c = B.clique(2200) * 2; return B.passo() + np.pad(c, (0, int(0.12 * SR) - len(c)))
def passos_telhado(d, passo=0.55): return batidas(d, np.arange(0.05, d, passo), telha)
def chinelos(d): return batidas(d, np.arange(0.05, d, 0.28), lambda: bp(ruido(0.05), 800, 3000) * decai(0.05, 0.01))


# ---------- sons da Parte 3 (debaixo da cama) ----------
def hic():  # soluço de criança: golpe de glote curto com um "i" agudo
    t = tt(0.16); f = 520 + 380 * np.exp(-t / 0.03)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * decai(0.16, 0.04) + 0.6 * bp(ruido(0.16), 400, 2600) * decai(0.16, 0.015)
    return lp(x, 3000)
def rangido(d=0.8):  # madeira do estrado: rangido grave com atrito
    t = tt(d); f = 140 + 60 * np.sin(2 * np.pi * 1.3 * t)
    return lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (0.5 + 0.5 * rng.random(len(t))), 900) * env(len(t), 0.08, 0.2)
def tombo(): return B.pancada()[:int(0.4 * SR)] * decai(0.4, 0.06) + 0.5 * lp(ruido(0.4), 400) * decai(0.4, 0.05)
def passinhos(d): return batidas(d, np.arange(0.05, d, 0.22), lambda: lp(ruido(0.06), 700) * decai(0.06, 0.015))
def lata(): return batidas(0.5, [0, 0.12], lambda: np.sin(2 * np.pi * 2300 * tt(0.15)) * decai(0.15, 0.03)
                                           + np.pad(B.clique(5000) * 2, (0, int(0.15 * SR) - len(B.clique(5000)))))
def fungada(): t = tt(0.5); return bp(ruido(0.5), 1500, 5000) * np.sin(np.pi * t / 0.5) ** 2
def sininho(): return sino()[:int(1.5 * SR)] * decai(1.5, 0.5)
def raspar(d=1.2): return lp(arrastar(d), 2500)


def risadinha():  # "hi-hi" agudo e abafado de boneco de pano
    t = tt(0.6); x = np.sin(2 * np.pi * (900 + 80 * np.sin(2 * np.pi * 7 * t)) * t) * (np.sin(2 * np.pi * 6 * t) > 0.2)
    return lp(x + 0.3 * bp(ruido(0.6), 1000, 3000), 1800) * env(len(t), 0.02, 0.2)


# "Noite Feliz" (Gruber, 1818, domínio público), só a melodia, cantarolada (mmm): (nota MIDI, colcheias)
NOITE_FELIZ = [(67, 3), (69, 1), (67, 2), (64, 6), (67, 3), (69, 1), (67, 2), (64, 6), (74, 4), (74, 2), (71, 6),
               (72, 4), (72, 2), (67, 6), (69, 4), (69, 2), (72, 3), (71, 1), (69, 2), (67, 3), (69, 1), (67, 2), (64, 6)]


def cantarolar(d, oitava=0, colcheia=0.26):
    partes = []
    for m, c in NOITE_FELIZ:
        t = tt(c * colcheia); f = nota(m + 12 * oitava) * (1 + 0.006 * np.sin(2 * np.pi * 5 * t))
        fase = 2 * np.pi * np.cumsum(f) / SR
        partes.append((np.sin(fase) + 0.35 * np.sin(2 * fase) + 0.12 * np.sin(3 * fase)) * env(len(t), 0.06, 0.08))
    x = np.concatenate(partes); x = np.tile(x, int(np.ceil(d * SR / len(x))))[:int(d * SR)]
    return lp(x, 900) * env(len(x), 0.4, 0.8)


def trecho_voz(arq, a, b):  # pedaço de uma fala pronta (o "ho, ho" do noel-01), sem gerar nada
    x = B.carregar(arq); return x[int(a * SR):int(b * SR)]


def telefone(x): return np.tanh(2 * bp(x, 300, 3400)) / 2
def telhado(x, d=0.4):  # abafado pelas telhas, com um pouco de sala
    x = lp(np.pad(x, (0, int(d * SR))), 700)
    return x + 0.3 * np.roll(x, int(0.09 * SR)) + 0.15 * np.roll(x, int(0.19 * SR))


# vozes que vêm do telhado sem a tag [eerie] (a vó, que fala como ela mesma, e a contagem do Noel)
TELHADO = {"04": ("vo-01", "vo-02", "vo-03", "noel-02", "noel-03", "noel-04", "noel-05")}


# ---------- decupagem ----------
def ler_decupagem():
    planos = []
    for l in (SERIE / f"docs/03-decupagem-ep{EP}.md").read_text().splitlines():
        c = [x.strip() for x in l.strip().strip("|").split("|")]
        if len(c) == 9 and re.fullmatch(r"\d\d", c[0]):
            planos.append({"n": c[0], "ini": num(c[1]), "fim": num(c[2]), "lugar": c[3], "ve": c[4], "cabeca": c[5], "fala": c[6], "som": c[8]})
    return planos


# (padrão, nome, contínuo?) - o texto achado é "consumido" para não casar de novo
CATALOGO = [
    (r"porta estoura", "batida_porta", False), (r"tombo no taco", "tombo", False), (r"passinhos de feltro", "passinhos", True),
    (r"guizos indo embora|guizos se afastando", "guizos_longe", True), (r"estrado rangendo", "rangido", False),
    (r'"hic!" baixinho', "hic", False), (r"hic \(", "hic_alto", False), (r"porta encostando|porta fechando", "batida_porta_leve", False),
    (r"porta rangendo", "macaneta", False), (r"passos sobre as telhas", "telhado", False), (r"passos pesados", "passos_sala", True),
    (r"metal arrastando", "arrastar", False), (r"clique da lanterna", "clique", False), (r"tampa de lata", "lata", False),
    (r"fungada", "fungada", False), (r"sino tilintando", "sininho", False), (r"crochê raspando", "raspar", False),
    (r"colcha caindo", "colcha", False), (r"chiado;|^chiado$", "chiado_tel", True),
    (r"pancada da veneziana", "veneziana", False), (r"veneziana batendo", "veneziana", False),
    (r"guizos acelerando", "guizos_rapido", True), (r"guizos pelo telefone", "guizos_tel", True),
    (r"guizos somem|guizos voltando", "guizos_longe", True), (r"guizos longe", "guizos_longe", True),
    (r"guizos param", None, False), (r"guizos", "guizos", True), (r"chinelos", "chinelos", True),
    (r"porta batendo", "batida_porta", False), (r"porta tremendo", "tremer", True), (r"velas crepitando", "vela", True),
    (r"cadeira arrastando", "arrastar", False), (r'"ho, ho, ho" baixinho se afastando', "hoho_longe", False),
    (r"vibração abafada", "vibracao_abafada", False), (r"vibração alta", "vibracao", False), (r"sino", "sino", False),
    (r"passos pesados", "passos_tel", True), (r"tique-taque do cuco", "tique_tel", True), (r'"ho, ho, ho" baixinho', "hoho_tel", False),
    (r"ligação cai", "bipe", False), (r"passos nas telhas", "telhado", False), (r"passos se afastando no telhado", "telhado_longe", False),
    (r"respiração", "respiracao", True), (r"cantarolando", "cantarolar", True), (r"grilos mais altos", "grilos_alto", True),
    (r"gaveta rangendo", "gaveta", False), (r"papel", "papel", False), (r"chiado forte", "chiado_tel", True),
    (r"rangido da maçaneta", "macaneta", False), (r"risadinha", "risadinha", False), (r"pancada grave", "pancada", False),
    (r"cantarolada, grave e lenta", "cantarolar_grave", True),
    # Parte 4
    (r"um guizo sozinho", "guizo", False), (r"rangido do taco", "rangido", False), (r"bolinha de vidro", "sininho", False),
    (r"pisca-pisca zumbindo", "pisca", True), (r"joelhos no taco", "raspar", False),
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
                if nome is None: continue
                depois = [t for pos, t in tempos if pos > m.start()]
                t = depois[0] if depois else (tempos[0][1] if tempos and not continuo else p["ini"])
                ev.append({"nome": nome, "t": t, "fim": p["fim"] if continuo else None, "item": item.lower()})
            if not achou and item not in ("—", ""): sobra.append(f"{p['n']}: {item}")
    return ev, sobra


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
    k50 = np.hanning(int(0.1 * SR)); k50 /= k50.sum()

    # ambiente: grilos de verão lá fora (sempre, menos de olhos fechados e no cartão); vela só no quarto da vó
    gr, ve = grilos(D), vela(D)
    g_gr, g_ve = np.zeros(N), np.zeros(N)
    for p in planos:
        a, b = i(p["rini"]), i(p["rfim"])
        if p["lugar"].startswith("—") or p["lugar"] == "cartão": continue
        g_gr[a:b] = 10 ** (-44 / 20) / db_lin(gr); g_ve[a:b] = (10 ** (-50 / 20) / db_lin(ve)) if ("vó" in p["lugar"] or "cama" in p["lugar"]) else 0
    fundo = gr * np.convolve(g_gr, k50, "same") + ve * np.convolve(g_ve, k50, "same")

    # trilha: drone grave que cresce até o último plano antes do cartão; some de olhos fechados e no cartão
    ult = planos[-2]; dr = B.drone(D)
    curva = np.interp(np.arange(N) / SR, [0, ult["rini"], ult["rfim"]], [10 ** (-50 / 20), 10 ** (-34 / 20), 10 ** (-30 / 20)])
    for p in planos:
        if p["lugar"].startswith("—"): curva[i(p["rini"]):i(p["rfim"])] *= 0.15
        if p["lugar"] == "cartão": curva[i(p["rini"]):] = 0
    fundo += dr / db_lin(dr) * np.convolve(curva, k50, "same")

    # silêncios de ~1 s antes dos sustos (coluna "O que se vê")
    silencios = [(mapear(num(a)), mapear(num(b))) for p in planos for a, b in re.findall(r"silêncio total \(" + TEMPO + "–" + TEMPO + r"\)", p["ve"])]
    for a, b in silencios: fundo[i(a):i(b)] *= 0.03

    # efeitos (nível de pico em dBFS antes da mixagem)
    NIVEL = dict(veneziana=-12, guizos=-20, guizos_rapido=-17, guizos_tel=-30, guizos_longe=-28, chinelos=-26, batida_porta=-10,
                 tremer=-20, vela=-40, arrastar=-22, hoho_longe=-24, vibracao_abafada=-28, vibracao=-19, passos_tel=-30,
                 tique_tel=-32, hoho_tel=-28, bipe=-24, telhado=-16, telhado_longe=-24, respiracao=-30, cantarolar=-27,
                 grilos_alto=-34, gaveta=-26, tombo=-12, passinhos=-26, rangido=-22, hic=-20, hic_alto=-8,
                 batida_porta_leve=-20, passos_sala=-16, clique=-26, lata=-20, fungada=-30, sininho=-24, raspar=-28, colcha=-26, papel=-31, chiado_tel=-30, macaneta=-20, risadinha=-22, pancada=-4, cantarolar_grave=-18, guizo=-22, pisca=-40)
    efeitos, impacto = np.zeros(N), np.zeros(N)
    ev, sobra = eventos(planos)
    hoho = trecho_voz("voz/ep02/noel-01.mp3", 0, 1.3)
    for e in ev:
        nome, t = e["nome"], mapear(e["t"])
        d = (mapear(e["fim"]) - t) if e["fim"] is not None else 1.5
        if nome == "cantarolar_grave": d = D - t
        if nome == "cantarolar":  # a melodia para no plano 19 ("a melodia para")
            d = mapear(next(p["ini"] for p in planos if "melodia para" in p["som"])) - t
        g = {"veneziana": veneziana, "guizos": lambda: guizos(d), "guizos_rapido": lambda: guizos(d, 3, True),
             "guizos_tel": lambda: telefone(guizos(d)), "guizos_longe": lambda: lp(guizos(d, 2), 2500) * np.linspace(1, 0.3, int(d * SR)),
             "chinelos": lambda: chinelos(d), "batida_porta": batida_porta, "tremer": lambda: tremer(d), "vela": lambda: vela(d),
             "arrastar": arrastar, "hoho_longe": lambda: lp(hoho, 1200) * np.linspace(1, 0.2, len(hoho)),
             "vibracao_abafada": lambda: lp(B.vibracao(), 200), "vibracao": lambda: B.vibracao(0.9),  # para quando ele atende
             "sino": sino, "passos_tel": lambda: telefone(B.passos(d) * 1.0), "tique_tel": lambda: telefone(B.tique(d)),
             "hoho_tel": lambda: telefone(hoho), "bipe": B.bipe, "telhado": lambda: passos_telhado(2.4),
             "telhado_longe": lambda: passos_telhado(d, 0.7) * np.linspace(1, 0.1, int(d * SR)), "respiracao": lambda: respiracao(d),
             "cantarolar": lambda: cantarolar(d), "grilos_alto": lambda: grilos(d), "gaveta": lambda: B.porta()[:int(0.6 * SR)],
             "papel": lambda: B.plastico(0.4), "chiado_tel": lambda: B.chiado_tel(d), "macaneta": lambda: B.porta()[:int(0.9 * SR)],
             "risadinha": risadinha, "pancada": B.pancada, "cantarolar_grave": lambda: cantarolar(d, -1, 0.42),
             "tombo": tombo, "guizo": guizo, "pisca": lambda: bp(ruido(d), 100, 400) * (0.7 + 0.3 * np.sign(np.sin(2 * np.pi * 2 * tt(d)))), "passinhos": lambda: passinhos(d), "rangido": rangido, "hic": hic, "hic_alto": hic,
             "batida_porta_leve": lambda: batida_porta() * 0.4, "passos_sala": lambda: B.passos(d), "clique": lambda: B.clique(2500),
             "lata": lata, "fungada": fungada, "sininho": sininho, "raspar": raspar, "colcha": lambda: B.whoosh(0.5)}[nome]
        s = g()
        if not len(s): continue
        alvo = impacto if "mais alto" in e["item"] else efeitos
        s = pico(s, -1 if alvo is impacto else NIVEL[nome])
        a = i(t); k = min(len(s), N - a); alvo[a:a + k] += s[:k]
    for t in viradas(planos):
        s = pico(B.whoosh(), -26); a = i(mapear(t)); efeitos[a:a + len(s)] += s

    # vozes: pelo celular (pai no Ato 5, tio) com passa-banda; do telhado (pai-03, mãe) abafadas; exclamação +2 dB
    tags = {f["id"]: f["texto"] for f in json.loads((SERIE / f"public/voz/ep{EP}/falas.json").read_text())}
    voz = np.zeros(N)
    for f in tem["falas"]:
        x = B.carregar(f["arquivo"]); tg = tags[f["id"]]
        if "[phone]" in tg or (EP == "02" and f["id"] in ("pai-01", "pai-02")): x = pico(telefone(x), -3)
        elif "[eerie]" in tg or f["id"] in TELHADO.get(EP, ()): x = pico(telhado(x), -4)
        if "[shouts]" in tg: x *= 10 ** (2 / 20)
        lv = 10 ** (-6 / 20)  # limitador suave da voz: o grito nunca passa o impacto principal
        if np.max(np.abs(x)) > lv: x = np.tanh(x / lv) * lv
        a = i(f["ini"]); k = min(len(x), N - a); voz[a:a + k] += x[:k]

    # ducking: o fundo (ambiente + trilha + efeitos) abaixa 8 dB sob a voz, rampa de 80 ms; o impacto não abaixa
    tem_voz = np.convolve(np.abs(voz) > 10 ** (-45 / 20), np.ones(int(0.05 * SR)), "same") > 0
    r = np.hanning(int(0.16 * SR)); r /= r.sum()
    duck = 1 - (1 - 10 ** (-8 / 20)) * np.clip(np.convolve(tem_voz.astype(float), r, "same"), 0, 1)
    fundo_final = (fundo * 10 ** (7 / 20) + efeitos) * duck
    return voz + fundo_final + impacto, voz, fundo_final, impacto, tem, sobra


def db_lin(x): return np.sqrt(np.mean(x[:SR * 5] ** 2)) + 1e-12


def viradas(planos):
    out = []
    for p in planos:
        c = p["cabeca"]
        vezes = [num(x) for x in re.findall(r"em " + TEMPO, c)]
        if "→" in c or "desce" in c or "sobe" in c or "vira" in c: vezes.append(p["ini"])
        out += vezes
    out = sorted(out)
    return [t for k, t in enumerate(out) if k == 0 or t - out[k - 1] > 0.25]


if __name__ == "__main__":
    mix, voz, fundo, impacto, tem, sobra = montar()
    if sobra: print("itens do Som-chave sem som (de propósito ou faltando):", *sobra, sep="\n  ")
    ganho = 10 ** ((-17.5 - B.lufs(mix)) / 20)
    mix, voz, fundo, impacto = (x * ganho for x in (mix, voz, fundo, impacto))
    lim = 10 ** (-1.2 / 20)
    if np.max(np.abs(mix)) > lim: mix = np.tanh(mix / lim) * lim  # teto em -1,2 dBFS
    a, b = np.flatnonzero(impacto)[[0, -1]]
    pico_imp = np.max(np.abs(mix[a:b])); fora = np.max(np.abs(np.concatenate([mix[:a], mix[b:]])))
    assert pico_imp >= fora, f"impacto {20*np.log10(pico_imp):.1f} dBFS não é o maior pico ({20*np.log10(fora):.1f})"
    margens = []
    for f in tem["falas"]:
        s = slice(int(f["ini"] * SR), int(f["fim"] * SR))
        margens.append((db(voz[s]) - db(fundo[s]), f["id"]))
    pior = min(margens)
    out = SERIE / f"public/sons/ep{EP}/mix.wav"; out.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(out)], input=pcm.tobytes(), check=True)
    print(f"mix {B.lufs(mix):.1f} LUFS, pico {20*np.log10(np.max(np.abs(mix))):.1f} dBFS; voz sobre o fundo: pior {pior[0]:.1f} dB ({pior[1]}), "
          f"mediana {np.median([m for m, _ in margens]):.1f} dB")
    assert pior[0] >= 6, f"voz só {pior[0]:.1f} dB acima do fundo em {pior[1]}"
    print(out)
