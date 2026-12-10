"""Som de As Duas Cidades (sem créditos): ambiente, efeitos e trilha sintetizados com numpy, mixados com as falas.

Uso: python3 scripts/som.py [EP]  ->  public/sons/epNN/mix.wav (mono, 44,1 kHz)
- Tempos: coluna "Som-chave" da decupagem (tempo do roteiro, passado pelo "mapa" do src/tempos.json);
  item sem tempo cai no início do plano; efeito contínuo vai até o fim do plano.
- "silêncio total (a–b)" na decupagem zera fundo e efeitos nesse trecho.
- O impacto principal é o item com "mais alto": canal à parte, não abaixa sob a voz.
- Episódio com tabela em TABELA (ep03): a decupagem não traz tempos no Som-chave, então os eventos ficam numa
  lista em tempo de roteiro (os mesmos números da decupagem), também passados pelo mapa.
"""
import importlib.util, json, re, subprocess, sys, pathlib
import numpy as np
sys.dont_write_bytecode = True

SERIE = pathlib.Path(__file__).resolve().parent.parent
EP = sys.argv[1] if len(sys.argv) > 1 else "02"
# shortcut: os sons genéricos vêm do som.py do Show de Calouros; mover para modelos/ quando uma quarta série usar.
_spec = importlib.util.spec_from_file_location("base", SERIE.parent / "show-de-calouros/scripts/som.py")
B = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(B); B.SERIE = SERIE  # carregar() lê desta série
SR, tt, ruido, db, pico, lp, hp, bp, env, decai, batidas = (B.SR, B.tt, B.ruido, B.db, B.pico, B.lp, B.hp, B.bp,
                                                           B.env, B.decai, B.batidas)
rng = np.random.default_rng(32)
num = lambda s: float(s.replace(",", "."))
TEMPO = r"(\d+,\d+)"


# ---------- sons da série ----------
def mar(d, periodo=6.0, acelera=False):  # o mar "respirando": ondas graves que sobem e descem
    t = tt(d); p = periodo / (1 + 1.5 * t / d) if acelera else periodo
    fase = 2 * np.pi * np.cumsum(1 / np.broadcast_to(p, t.shape)) / SR
    return lp(ruido(d), 500) * (0.25 + 0.75 * (0.5 - 0.5 * np.cos(fase)) ** 2)


def pingo():  # gota grossa: "plic" que sobe de tom
    t = tt(0.09); f = 700 + 1400 * t / 0.09
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * decai(0.09, 0.02)


def pingos(d, por_s=2.5): return batidas(d, np.sort(rng.uniform(0, d, int(por_s * d) + 1)), lambda: pingo() * rng.uniform(0.3, 1))


def gargarejo(d=1.2):  # bolhas na garganta: ruído médio picado por bolhas rápidas
    t = tt(d); bolhas = (np.sin(2 * np.pi * (18 + 6 * np.sin(2 * np.pi * 1.3 * t)) * t) > 0.3).astype(float)
    return bp(ruido(d), 180, 1100) * lp(bolhas, 60) * env(len(t), 0.1, 0.3)


def estalos(d=0.6):  # pescoços molhados virando juntos
    return batidas(d, np.sort(rng.uniform(0, d * 0.7, 14)), lambda: bp(ruido(0.03), 600, 2500) * decai(0.03, 0.006) * rng.uniform(0.4, 1))


def lama(): return lp(ruido(0.15), 600) * decai(0.15, 0.05) + 0.4 * bp(ruido(0.15), 1200, 3000) * decai(0.15, 0.02)
def passos_lama(d, passo=0.3): return batidas(d, np.arange(0.05, d, passo), lama)
def pedra(): return B.passo() + 0.6 * np.pad(B.clique(1600), (0, int(0.12 * SR) - len(B.clique(1600))))
def passos_pedra(d, passo=0.4): return batidas(d, np.arange(0.05, d, passo), pedra)
def trancos(d): return batidas(d, np.arange(0.1, d, 0.8), lambda: pedra() * 1.6)
def respiracao(d, ciclo=0.7): t = tt(d); return bp(ruido(d), 300, 1800) * np.sin(np.pi * (t % ciclo) / ciclo) ** 4


def escorregao():
    d = 0.45; t = tt(d); x = bp(ruido(d), 300, 2500) * np.sin(np.pi * t / d) * (1 - t / d * 0.5)
    return np.concatenate([x, pedra() * 2])


def splash():  # estalo de água: tapa grave + espirro
    t = tt(1.2); f = 45 + 80 * np.exp(-t / 0.05)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * decai(1.2, 0.25) + 0.8 * bp(ruido(1.2), 400, 5000) * decai(1.2, 0.12)
            + 0.5 * pingos(1.2, 12) * np.linspace(1, 0, len(t)))


def arrasto(d=1.0): t = tt(d); return bp(ruido(d), 150, 1200) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t)) * env(len(t), 0.1, 0.3)


def concha(d):  # o mar dentro da orelha: grave, abafado, com ressonância
    t = tt(d); x = lp(ruido(d), 300) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t))
    return x + 0.3 * np.sin(2 * np.pi * 110 * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t))


def murmurio(d):  # moradores contentes, longe: sílabas de ruído vocal
    t = tt(d); s = lp((rng.random(int(d * 5) + 1).repeat(SR // 5 + 1)[:len(t)] > 0.4).astype(float), 15)
    return bp(ruido(d), 250, 2200) * s * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t))


def flores(d): return hp(ruido(d), 3000) * (0.4 + 0.6 * np.sin(2 * np.pi * 0.5 * tt(d)) ** 2)


def metal():  # uma batida de grade de ferro
    t = tt(0.5)
    return sum(w * np.sin(2 * np.pi * f * t) * decai(0.5, tau) for f, w, tau in ((310, 1, .2), (747, .6, .12), (1190, .4, .08), (1730, .25, .05)))


def grade_batendo(d=1.6): return batidas(d, np.arange(0, d, 0.17) + rng.uniform(0, 0.03, len(np.arange(0, d, 0.17))), lambda: metal() * rng.uniform(0.6, 1))
def rangido(): return B.porta()[:int(0.9 * SR)]


def agua_subindo(d):  # o mar subindo a escada: ronco que cresce e abre
    t = tt(d); x = lp(ruido(d), 250) + 0.5 * bp(ruido(d), 400, 2000) * (t / d)
    return x * np.linspace(0.3, 1, len(t)) ** 1.5


def sino():  # sino de bronze afundado: grave, longo, abafado pela água
    t = tt(5.0); f = 98
    x = sum(w * np.sin(2 * np.pi * f * k * t) * decai(5.0, tau) for k, w, tau in
            ((0.5, .7, 3.0), (1, 1, 2.2), (1.19, .5, 1.4), (1.5, .45, 1.1), (2, .4, .9), (2.52, .3, .6)))
    return lp(x, 1500)


def megafone(x):  # voz do Prefeito no megafone, lá do alto, com eco no penhasco
    x = np.tanh(3 * bp(x, 450, 3200)) / 3; x = np.pad(x, (0, int(1.0 * SR)))
    return x + 0.45 * np.roll(x, int(0.32 * SR)) + 0.2 * np.roll(x, int(0.64 * SR))


def de_baixo(x, d=0.8):  # voz vindo escada abaixo: abafada, com eco de pedra (180 ms)
    x = lp(np.pad(x, (0, int(d * SR))), 2200)
    return x + 0.4 * np.roll(x, int(0.18 * SR)) + 0.2 * np.roll(x, int(0.36 * SR))


# ---------- sons da Parte 3 ----------
def mais(*xs): n = max(map(len, xs)); return sum(np.pad(x, (0, n - len(x))) for x in xs)
def atraso(x, s): return np.pad(x, (int(s * SR), 0))


def vento(d):  # vento de penhasco: ruído médio com rajadas lentas
    t = tt(d); return bp(ruido(d), 150, 900, 1) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.11 * t + 2 * np.sin(2 * np.pi * 0.037 * t)))


def corda_um(): return bp(ruido(0.06), 150, 2500) * decai(0.06, 0.012)
def corda(d): return batidas(d, np.arange(0.05, d, 0.55), corda_um)  # a corda das meninas batendo no chão
def corda_cai(): return mais(corda_um() * 1.5, atraso(corda_um() * 0.5, 0.12))
def tranco(): return mais(lp(ruido(0.4), 180) * decai(0.4, 0.06) * 3, pedra())  # o corpo caindo do portão


def murchar(d):  # flores murchando: estalinhos secos e um chiado que cresce
    x = batidas(d, np.sort(rng.uniform(0, d, int(40 * d))), lambda: B.clique(rng.uniform(2000, 6000)) * rng.uniform(0.2, 1))
    return x + 0.3 * hp(ruido(d), 3000) * np.linspace(0.3, 1, len(x))


def cadeado():  # cadeado de ferro caindo na pedra: plim e dois quiques
    t = tt(0.4); um = lambda g: g * sum(w * np.sin(2 * np.pi * f * t) * decai(0.4, tau) for f, w, tau in ((1250, 1, .08), (2900, .6, .05), (4400, .4, .03)))
    return mais(um(1), atraso(um(0.4), 0.16), atraso(um(0.15), 0.27))


def passo_todos(): return batidas(0.4, rng.uniform(0, 0.05, 14), lambda: B.passo() * rng.uniform(0.5, 1))  # um passo, todos juntos


def pendulo(d):  # relógio de pêndulo: tique e taque com caixa de madeira
    um = lambda f: lambda: mais(B.clique(f) * 3, np.sin(2 * np.pi * f / 4 * tt(0.08)) * decai(0.08, 0.02))
    return batidas(d, np.arange(0.1, d, 1.2), um(2600)) + batidas(d, np.arange(0.7, d, 1.2), um(1900))


def folha(): t = tt(0.4); return mais(bp(ruido(0.4), 800, 6000) * np.sin(np.pi * t / 0.4) ** 2, atraso(B.clique(1500) * 2, 0.35))


def vidro():  # vidro estourando: estalo, baque do cotovelo e cacos tilintando
    d = 1.2; caco = lambda: np.sin(2 * np.pi * rng.uniform(3000, 7000) * tt(0.06)) * decai(0.06, 0.012) * rng.uniform(0.2, 1)
    return hp(ruido(d), 1500) * decai(d, 0.04) + 0.6 * lp(ruido(d), 300) * decai(d, 0.03) + 0.5 * batidas(d, np.sort(rng.uniform(0.02, 1.0, 40)), caco)


def tranco_ferro(): return mais(tranco(), metal() * 0.6)  # o freio do bondinho soltando
def chegada():  # a cabine batendo na plataforma; cauda curta para o silêncio logo depois ser silêncio de verdade
    return mais(B.pancada(), 0.7 * metal(), 0.5 * hp(ruido(0.3), 800) * decai(0.3, 0.03))[:int(0.7 * SR)] * decai(0.7, 0.15)


def roldana(d):  # roldana no cabo: tique de ferro a cada volta, cada vez mais rápido, e o cabo chiando
    t = tt(d); fase = np.cumsum(2 + 6 * (t / d) ** 1.5) / SR
    vezes = np.searchsorted(fase, np.arange(1, fase[-1])) / SR
    tique = batidas(d, vezes, lambda: metal()[:int(0.1 * SR)] * decai(0.1, 0.03))
    return tique + 0.3 * bp(ruido(d), 1500, 4000) * (0.3 + 0.7 * t / d) + 0.3 * np.sin(2 * np.pi * np.cumsum(220 + 180 * t / d) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * fase))


def passos_ferro(d):  # escada de ferro molhada
    um = lambda: mais(B.passo(), 0.35 * metal() * decai(0.5, 0.06), 0.3 * bp(ruido(0.08), 1000, 4000) * decai(0.08, 0.02))
    return batidas(d, np.arange(0, d, 1 / 3), um)  # um degrau a cada 1/3 s, como a câmera


def pingos_ferro(d):  # gotas caindo no piso de ferro da sala da lente
    um = lambda: mais(pingo(), 0.4 * np.sin(2 * np.pi * 2300 * tt(0.25)) * decai(0.25, 0.06)) * rng.uniform(0.4, 1)
    return batidas(d, np.sort(rng.uniform(0, d, int(1.5 * d) + 1)), um)


def catraca(): return batidas(0.2, [0, 0.04, 0.08, 0.12], lambda: mais(B.clique(3500) * 2, metal()[:int(0.05 * SR)] * decai(0.05, 0.01) * 0.5))


def zumbido_lente(d):  # a lente acendendo: zumbido elétrico que sobe de tom em ~1,3 s e fica
    t = tt(d); fase = 2 * np.pi * np.cumsum(100 - 45 * np.exp(-t / 0.4)) / SR
    x = np.sin(fase) + 0.5 * np.sin(2 * fase) + 0.3 * np.sin(3 * fase) + 0.08 * np.sin(24 * fase)
    return x * np.clip(t / 1.3, 0, 1) ** 2 * (0.9 + 0.1 * np.sin(2 * np.pi * 0.5 * t))


def apagar(d):  # as luzes da festa apagando lá em cima: estalos suaves
    um = lambda: mais(B.clique(1800) * 2, 0.6 * np.sin(2 * np.pi * 120 * tt(0.15)) * decai(0.15, 0.03)) * rng.uniform(0.5, 1)
    return batidas(d, np.sort(rng.uniform(0.3, d - 0.3, 7)), um)


def gaivota():  # gaivota longe: dois "kiê" descendo
    def um(): t = tt(0.3); return lp(np.sin(2 * np.pi * np.cumsum(1900 - 700 * t / 0.3 + 40 * np.sin(2 * np.pi * 30 * t)) / SR) * np.sin(np.pi * t / 0.3), 3000)
    return mais(um(), atraso(um() * 0.7, 0.38))


SONS = dict(  # nome -> som(d); d = duração do trecho (efeito pontual recebe 1,5)
    vento=vento, vento_dentro=lambda d: lp(vento(d), 600), mar=lambda d: mar(d, 5.0), mar_rapido=lambda d: mar(d, 3.0, True),
    agua_subindo=agua_subindo, ondas=lambda d: mar(d, 7.0), pingos=lambda d: pingos(d, 2.5), pingos_grossos=lambda d: pingos(d, 5),
    palmas=B.palmas_ritmadas, murmurio=murmurio, corda=corda, corda_cai=lambda d: corda_cai(), rangido=lambda d: rangido(),
    tranco=lambda d: tranco(), murchar=murchar, cadeado=lambda d: cadeado(), passo_todos=lambda d: passo_todos(),
    corrida=lambda d: passos_pedra(d, 1 / 2.8), ofegante=lambda d: respiracao(d, 0.55), porta_bate=lambda d: mais(tranco(), B.clique(900) * 3),
    pendulo=pendulo, folha=lambda d: folha(), vidro=lambda d: vidro(), tranco_ferro=lambda d: tranco_ferro(), roldana=roldana,
    gargarejo=gargarejo, glitch=B.glitch, splash=lambda d: splash(), chegada=lambda d: chegada(), passos_ferro=passos_ferro,
    pingos_ferro=pingos_ferro, catraca=lambda d: catraca(), zumbido_lente=zumbido_lente, apagar=apagar, gaivota=lambda d: gaivota(),
    pancada=lambda d: B.pancada(), grave=lambda d: lp(B.drone(d), 150) * np.linspace(1, 0, int(d * SR)) ** 2,
)


def eventos_03(tem, m):
    """Lista (nome, início, fim, nível de pico em dBFS ou "impacto") em tempo REAL. Os números são tempo de ROTEIRO
    (os da decupagem do ep03), passados pelo mapa m; fim None = efeito pontual. "silencio" zera fundo e efeitos."""
    R = [  # plano 01-06: portão e praça de cima (a festa para de uma vez em 5,8, quando o Davi fala que pararam)
        ("vento", 0.0, 22.6, -20), ("mar", 0.0, 22.6, -26), ("pingos", 0.0, 20.0, -30), ("palmas", 0.0, 5.8, -24),
        ("murmurio", 0.0, 5.8, -32), ("corda", 0.0, 5.8, -30), ("rangido", 3.2, None, -20), ("tranco", 5.3, None, -12),
        ("corda_cai", 5.9, None, -20), ("pingos_grossos", 11.0, 17.0, -20), ("murchar", 11.2, 13.8, -26),
        ("cadeado", 17.2, None, -14), ("passo_todos", 17.5, None, -12), ("corrida", 20.2, 22.8, -20), ("ofegante", 20.2, 22.8, -30),
        # 07-13: gabinete da prefeitura
        ("porta_bate", 22.9, None, -12), ("vento_dentro", 22.6, 44.5, -18), ("pendulo", 22.6, 44.5, -12), ("folha", 28.6, None, -22),
        ("vidro", 42.0, None, -6), ("ofegante", 42.0, 48.3, -30),
        # 14-18: mirante e bondinho
        ("corrida", 43.4, 47.5, -20), ("vento", 44.5, 63.0, -26), ("mar", 44.5, 63.0, -24), ("rangido", 48.5, None, -16),
        ("tranco_ferro", 49.0, None, -12), ("roldana", 49.0, 63.0, -24), ("gargarejo", 51.4, 54.2, -28),
        ("glitch", 59.7, 60.6, -16), ("splash", 59.8, None, -10),
        # 19: a cabine encosta: o impacto principal e ~1 s de silêncio total (o mar parou); depois só vento baixo
        ("chegada", 63.0, None, "impacto"), ("silencio", 63.05, 63.95, None), ("vento", 63.95, 97.8, -20),
        # 20-27: escada de ferro, sala da lente, o farol acende
        ("passos_ferro", 68.25, 69.7, -20), ("ofegante", 66.8, 70.2, -32), ("pingos_ferro", 70.2, 90.5, -16),
        ("mar_rapido", 81.0, 93.3, -22), ("glitch", 88.0, 90.5, -16), ("zumbido_lente", 90.2, 97.8, -22),
        ("agua_subindo", 93.3, 97.8, -18), ("apagar", 93.3, 97.8, -24),
        # 28: escurecimento de 0,5 s (passagem de tempo) e amanhecer calmo; 29: cartão
        ("silencio", 97.72, 97.83, None), ("ondas", 97.83, 100.7, -20), ("gaivota", 97.85, None, -24), ("pancada", 100.7, None, -4),
        ("grave", 100.7, 105.4, -16),
    ]
    ev = [(n, m(a), None if b is None else m(b), v) for n, a, b, v in R]
    f = {x["id"]: x for x in tem["falas"]}
    # catraca no fim de cada uma das 10 voltas, do "Uma" ao fim do "DEZ!", acelerando como a manivela da animação (voltas ~ x^1,3)
    a, b = f["davi-19"]["ini"], f["davi-20"]["fim"]
    ev += [("catraca", a + (b - a) * (k / 10) ** (1 / 1.3), None, -16) for k in range(1, 11)]
    # gargarejo bem baixinho no fim do "filho" da mãe (o gancho: a mão dela não secou)
    w = next(w for w in f["mae-04"]["palavras"] if w["w"].lower().startswith("filho"))
    ev.append(("gargarejo", f["mae-04"]["ini"] + w["fim"] - 0.1, None, -26))
    return ev


TABELA = {"03": (eventos_03, [(0, 6, -38), (17, 22, -36), (49, 63, -33), (84, 93, -30)])}  # trilha: trechos de roteiro e nível


# ---------- decupagem ----------
def ler_decupagem():
    planos = []
    for l in (SERIE / f"docs/03-decupagem-ep{EP}.md").read_text().splitlines():
        c = [x.strip().replace("**", "") for x in l.strip().strip("|").split("|")]
        if len(c) == 9 and re.fullmatch(r"\d\d", c[0]):
            planos.append({"n": c[0], "ini": num(c[1]), "fim": num(c[2]), "lugar": c[3], "ve": c[4], "cabeca": c[5], "fala": c[6], "som": c[8]})
    return planos


# (padrão, nome, contínuo?) - o texto achado é "consumido" para não casar de novo; nome None = feito na voz ou de propósito mudo
CATALOGO = [
    (r"blo+m do sino", "sino", False), (r"o sino ecoando", None, False), (r"respiração do mar acelerando", "mar_rapido", True),
    (r"respiração do mar, lenta, até o fim", "mar_fim", False), (r"respiração do mar", "mar_forte", True),
    (r"passos na lama", "passos_lama", True), (r"passos subindo", "passos_pedra", True), (r"passos", "passos_lama", True),
    (r"estalo úmido dos pescoços virando", "estalos", False), (r"gargarejo", "gargarejo", False),
    (r"respiração ofegante", "ofegante", True), (r"só a respiração", "respiracao", True),
    (r"pingos grossos|pingos|goteiras", "pingos", True), (r"concha", "concha", True),
    (r"megafone", None, False), (r"um degrau por fala, tranco a cada passo", "trancos", True),
    (r"escorregão no lodo", "escorregao", False), (r"tranco", None, False), (r"glitch", "glitch", False),
    (r"estalo de água", "splash", False), (r"arrastado molhado", "arrasto", False), (r"voz da mãe", None, False),
    (r"choro do davi", None, False), (r"silêncio total", None, False), (r"até as goteiras param", None, False),
    (r"murmúrio alegre", "murmurio", True), (r"flores balançando", "flores", True), (r"grade rangendo", "rangido", False),
    (r"grade batendo", "grade", False), (r"água subindo", "agua", True), (r"ronco do mar", None, False),
    (r"pancada grave", "pancada", False),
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


def viradas(planos):
    out = []
    for p in planos:
        c = p["cabeca"]
        vezes = [num(x) for x in re.findall(r"em " + TEMPO, c)]
        if "→" in c or "desce" in c or "sobe" in c or "vira" in c: vezes.append(p["ini"])
        out += vezes
    out = sorted(out)
    return [t for k, t in enumerate(out) if k == 0 or t - out[k - 1] > 0.25]


def db_lin(x): return np.sqrt(np.mean(x[:SR * 5] ** 2)) + 1e-12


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

    if EP in TABELA:  # ep03: eventos da tabela; trilha só nos trechos pedidos (roteiro), com rampa de 0,6 s
        lista, trilha = TABELA[EP]
        fundo, efeitos, impacto, silencios, sobra = np.zeros(N), np.zeros(N), np.zeros(N), [], []
        dr = B.drone(D); curva = np.zeros(N)
        for a, b, nv in trilha: curva[i(mapear(a)):i(mapear(b))] = 10 ** (nv / 20)
        k600 = np.hanning(int(0.6 * SR)); k600 /= k600.sum()
        fundo += dr / db_lin(dr) * np.convolve(curva, k600, "same")
        for nome, a, b, nv in lista(tem, mapear):
            if nome == "silencio": silencios.append((a, b)); continue
            s = SONS[nome](b - a if b is not None else 1.5)
            if b is not None: s = s * env(len(s), 0.05, 0.05)
            alvo = impacto if nv == "impacto" else efeitos
            s = pico(s, 1.5 if alvo is impacto else nv)  # as falas gritadas do ep03 passam de 0 dBFS antes do ganho final
            k = min(len(s), N - i(a)); alvo[i(a):i(a) + k] += s[:k]
    else:
        # ambiente: o mar respirando lá embaixo (some aos poucos lá no alto), goteiras na escada, moradores no topo
        m, go, mu = mar(D), pingos(D, 1.5), murmurio(D)
        g_m, g_go, g_mu = np.zeros(N), np.zeros(N), np.zeros(N)
        for p in planos:
            a, b, l = i(p["rini"]), i(p["rfim"]), p["lugar"]
            if l == "cartão": continue
            g_m[a:b] = 10 ** ((-48 if "topo" in l else -40) / 20)
            if "escada (" in l or l == "escada" or "patamar" in l: g_go[a:b] = 10 ** (-46 / 20)
            if "topo" in l: g_mu[a:b] = 10 ** (-46 / 20)
        fundo = sum(x / db_lin(x) * np.convolve(g, k50, "same") for x, g in ((m, g_m), (go, g_go), (mu, g_mu)))

        # trilha: drone grave que cresce até o último plano antes do cartão; some no cartão
        ult = planos[-2]; dr = B.drone(D)
        curva = np.interp(np.arange(N) / SR, [0, ult["rini"], ult["rfim"]], [10 ** (-50 / 20), 10 ** (-34 / 20), 10 ** (-30 / 20)])
        curva[i(planos[-1]["rini"]):] = 0
        fundo += dr / db_lin(dr) * np.convolve(curva, k50, "same")

        NIVEL = dict(sino=-8, mar_rapido=-24, mar_fim=-22, mar_forte=-28, passos_lama=-22, passos_pedra=-22, estalos=-16, gargarejo=-20,
                     ofegante=-28, respiracao=-30, pingos=-26, concha=-20, trancos=-18, escorregao=-14, glitch=-16, splash=-1,
                     arrasto=-18, murmurio=-30, flores=-38, rangido=-20, grade=-12, agua=-14, pancada=-4)
        efeitos, impacto = np.zeros(N), np.zeros(N)
        ev, sobra = eventos(planos)
        for e in ev:
            nome, t = e["nome"], mapear(e["t"])
            d = (mapear(e["fim"]) - t) if e["fim"] is not None else 1.5
            if nome == "mar_fim": d = D - t
            g = {"sino": sino, "mar_rapido": lambda: mar(d, 3.0, True), "mar_fim": lambda: mar(d, 3.5) * env(int(d * SR), 0.5, 1.0),
                 "mar_forte": lambda: mar(d, 4.0), "passos_lama": lambda: passos_lama(d), "passos_pedra": lambda: passos_pedra(d),
                 "estalos": estalos, "gargarejo": gargarejo, "ofegante": lambda: respiracao(d, 0.55), "respiracao": lambda: respiracao(d, 1.1),
                 "pingos": lambda: pingos(d, 4), "concha": lambda: concha(d), "trancos": lambda: trancos(d), "escorregao": escorregao,
                 "glitch": lambda: B.glitch(0.6), "splash": splash, "arrasto": arrasto, "murmurio": lambda: murmurio(d),
                 "flores": lambda: flores(d), "rangido": rangido, "grade": grade_batendo, "agua": lambda: agua_subindo(d),
                 "pancada": B.pancada}[nome]
            s = g()
            if not len(s): continue
            alvo = impacto if "mais alto" in e["item"] else efeitos
            s = pico(s, -1 if alvo is impacto else NIVEL[nome])
            a = i(t); k = min(len(s), N - a); alvo[a:a + k] += s[:k]
    for t in viradas(planos):
        s = pico(B.whoosh(), -26); a = i(mapear(t)); efeitos[a:a + len(s)] += s

    # silêncios (decupagem): fundo e efeitos quase zerados, com rampa curta
    if EP not in TABELA:
        textos = " ".join(p["ve"] + " " + p["som"] for p in planos)
        silencios = [(mapear(num(a)), mapear(num(b))) for a, b in re.findall(r"silêncio total \(" + TEMPO + "–" + TEMPO + r"\)", textos)]
    assert silencios, "a decupagem pede ~1 s de silêncio total"
    mudo = np.ones(N)
    for a, b in silencios: mudo[i(a):i(b)] = 0.03
    mudo = np.convolve(mudo, k50, "same")

    # vozes: Prefeito do alto no megafone (plano do "megafone"); Mãe [far] e [sweetly] vêm escada abaixo; exclamação +2 dB
    tags = {f["id"]: f["texto"] for f in json.loads((SERIE / f"public/voz/ep{EP}/falas.json").read_text())}
    p_mega = next(p for p in planos if "megafone" in p["som"].lower())
    voz = np.zeros(N)
    for f in tem["falas"]:
        x = B.carregar(f["arquivo"]); tg = tags[f["id"]]
        if f["personagem"] == "prefeito" and p_mega["rini"] <= f["ini"] < p_mega["rfim"]: x = pico(megafone(x), -3)
        elif f["personagem"] == "mae" and ("[far]" in tg or "[sweetly]" in tg): x = pico(de_baixo(x), -5 if "[far]" in tg else -3)
        if "[shouts]" in tg: x *= 10 ** (2 / 20)
        a = i(f["ini"]); k = min(len(x), N - a); voz[a:a + k] += x[:k]

    # ducking: o fundo (ambiente + trilha + efeitos) abaixa 8 dB sob a voz, rampa de 80 ms; o impacto não abaixa
    tem_voz = np.convolve(np.abs(voz) > 10 ** (-45 / 20), np.ones(int(0.05 * SR)), "same") > 0
    r = np.hanning(int(0.16 * SR)); r /= r.sum()
    duck = 1 - (1 - 10 ** (-8 / 20)) * np.clip(np.convolve(tem_voz.astype(float), r, "same"), 0, 1)
    fundo_final = (fundo * 10 ** (7 / 20) + efeitos) * duck * mudo
    return voz + fundo_final + impacto, voz, fundo_final, impacto, tem, sobra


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
