"""Som de Quem Matou Moisés? (sem créditos): ambiente, efeitos e trilha sintetizados com numpy, mixados com as falas.

Uso: python3 scripts/som.py [EP]  ->  public/sons/epNN/mix.wav (mono, 44,1 kHz)
- Tempos: os planos e as falas do src/tempos.json (a decupagem já está em tempo real). Cada efeito é preso a um plano
  (P(n) + deslocamento), na mesma marcação da câmera em src/cenas/ep01.tsx.
- Ambiente por lugar e hora: laje de dia (pagode sem letra, resenha, pipa, linguiça, TV), laje e beco de noite (torcida longe,
  radinho, fogos), quarto (ventilador). O loop 2 tem um eco leve ("como lembrança").
- O impacto principal é o ESTALO do tiro (morte 1): canal à parte, não abaixa sob a voz.
- Mortes: tudo abafa (passa-baixa), o coração desacelera e vem o silêncio da tela preta.
"""
import importlib.util, json, subprocess, sys, pathlib
import numpy as np
sys.dont_write_bytecode = True

SERIE = pathlib.Path(__file__).resolve().parent.parent
EP = sys.argv[1] if len(sys.argv) > 1 else "01"
# shortcut: os sons genéricos vêm do som.py do Show de Calouros (como na Noite Feliz); mover para modelos/ se mudar de novo.
_spec = importlib.util.spec_from_file_location("base", SERIE.parent / "show-de-calouros/scripts/som.py")
B = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(B); B.SERIE = SERIE
SR, tt, ruido, db, pico, lp, hp, bp, env, decai, nota, batidas = (B.SR, B.tt, B.ruido, B.db, B.pico, B.lp, B.hp, B.bp,
                                                                  B.env, B.decai, B.nota, B.batidas)
rng = np.random.default_rng(27)
TEM = json.loads((SERIE / "src/tempos.json").read_text())
P = lambda n: TEM["planos"][n - 1]
ini = lambda n: P(n)["ini"]
fim = lambda n: P(n)["fim"]
FALA = {f["id"]: f for f in TEM["falas"]}


# ---------- sons da série ----------
def pagode(d):  # caixinha de som: surdo, pandeiro e um cavaquinho em acordes (sem letra, sem melodia conhecida)
    bpm = 96; b = 60 / bpm; x = np.zeros(int(d * SR))
    surdo = lambda: np.sin(2 * np.pi * (60 + 40 * np.exp(-tt(0.3) / 0.03)) * tt(0.3)) * decai(0.3, 0.09)
    pand = lambda: bp(ruido(0.06), 3000, 9000) * decai(0.06, 0.012)
    acordes = [(62, 66, 69), (59, 62, 66), (64, 67, 71), (57, 61, 64)]  # ré, si m, mi m, lá
    for k, t0 in enumerate(np.arange(0, d, b / 2)):
        a = int(t0 * SR)
        s = (surdo() if k % 4 == 2 else 0.25 * surdo()) if k % 2 == 0 else pand() * 0.8
        s = np.atleast_1d(s); x[a:a + len(s)] += s[:len(x) - a]
        if k % 2 == 1:  # cavaquinho: acorde dedilhado curto
            ac = acordes[(k // 8) % 4]; n = int(0.18 * SR)
            c = sum(np.sign(np.sin(2 * np.pi * nota(m + 12) * tt(0.18))) * 0.3 for m in ac) * decai(0.18, 0.05)
            x[a:a + n] += lp(c, 2500)[:len(x) - a]
    return lp(x, 3500)  # caixinha pequena


def resenha(d):  # vozes ao fundo: ruído em sílabas, sem palavras
    t = tt(d); sil = 0.5 + 0.5 * np.sin(2 * np.pi * 4.3 * t + 2 * np.sin(2 * np.pi * 0.3 * t))
    return bp(ruido(d), 250, 2200) * sil * (0.7 + 0.3 * np.sin(2 * np.pi * 0.11 * t))


def narra_tv(d):  # narração do jogo na TV, ao fundo (sílabas rápidas, sem palavras)
    t = tt(d); sil = (np.sin(2 * np.pi * 6.5 * t + 3 * np.sin(2 * np.pi * 0.7 * t)) > 0) * (np.sin(2 * np.pi * 0.25 * t) > -0.6)
    return bp(ruido(d) * lp(sil.astype(float), 40), 400, 3000)


def pipa(d): t = tt(d); return np.sin(2 * np.pi * (1800 + 300 * np.sin(2 * np.pi * 0.4 * t)) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * t))
def chiando(d): return hp(batidas(d, rng.uniform(0, d, int(60 * d)), lambda: bp(ruido(0.01), 3000, 9000) * decai(0.01, 0.002)) + 0.2 * hp(ruido(d), 5000), 2000)
def ventilador(d): t = tt(d); return lp(ruido(d), 500) * (0.8 + 0.2 * np.sin(2 * np.pi * 14 * t)) + 0.3 * np.sin(2 * np.pi * 120 * t)
def torcida(d): t = tt(d); return lp(ruido(d), 900) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t) ** 2)
def radinho(d): return np.tanh(3 * bp(narra_tv(d), 500, 2500)) * 0.5


def latido():
    t = tt(0.22); f = 520 * np.exp(-t / 0.15)
    return lp(np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f) / SR)), 2200) * decai(0.22, 0.06)
def latidos(): return batidas(0.8, [0, 0.35], latido)
def gelo(): return batidas(0.6, rng.uniform(0, 0.5, 9), lambda: bp(ruido(0.02), 2500, 8000) * decai(0.02, 0.004))
def ferro(): return np.sin(2 * np.pi * 900 * tt(0.25)) * decai(0.25, 0.04) + 0.6 * np.sin(2 * np.pi * 1370 * tt(0.25)) * decai(0.25, 0.03) + np.pad(B.passo(), (0, int(0.25 * SR)))[:int(0.25 * SR)]
def degraus_ferro(d, passo=0.45): return batidas(d, np.arange(0.05, d, passo), ferro)


def bexiga():  # PÁ (mão batendo numa bexiga): baque oco com borracha
    t = tt(0.35); x = np.sin(2 * np.pi * (180 + 120 * np.exp(-t / 0.02)) * t) * decai(0.35, 0.07)
    return x + 0.5 * bp(ruido(0.35), 600, 2500) * decai(0.35, 0.02)
def pa_pa(): return batidas(1.0, [0, 0.55], bexiga)


def estalo():  # o tiro: estalo seco e curto, diferente dos fogos, com cauda no morro
    d = 1.6; x = hp(ruido(d), 1500) * decai(d, 0.004) * 3 + lp(ruido(d), 600) * decai(d, 0.05)
    return x + 0.35 * lp(np.roll(ruido(d) * decai(d, 0.3), int(0.12 * SR)), 900)


def fogo():  # um rojão: assobio subindo + estouro com chiado
    t = tt(0.5); sob = np.sin(2 * np.pi * np.cumsum(1200 + 1600 * t / 0.5) / SR) * env(len(t), 0.05, 0.05) * 0.3
    est = lp(ruido(1.2), 300) * decai(1.2, 0.18) + 0.5 * batidas(1.2, rng.uniform(0.05, 1.0, 40), lambda: bp(ruido(0.008), 2000, 7000) * decai(0.008, 0.002))
    return np.concatenate([sob, est])
def fogos(d): return batidas(d, np.sort(rng.uniform(0, d, int(1.6 * d))), fogo)


def agua(d): return bp(ruido(d), 500, 4000) * (0.8 + 0.2 * rng.random(int(d * SR))) * env(int(d * SR), 0.02, 0.3)
def corrida(d, passo=0.3): return batidas(d, np.arange(0.03, d, passo), B.passo)
def risada_geral(): return B.risada(1.4)
def moto125(d):
    t = tt(d); f = 70 + 50 * t / d + 6 * np.sin(2 * np.pi * 0.6 * t)
    return lp(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)), 1500) * np.linspace(0.2, 1, len(t))
def whoosh_longo(d=2.4):
    t = tt(d); return bp(ruido(d), 300, 3000) * np.sin(np.pi * t / d) ** 2 + 0.3 * np.sin(2 * np.pi * np.cumsum(200 + 600 * t / d) / SR) * np.sin(np.pi * t / d)
def coracao_lento(d):  # batimento que desacelera até parar
    vezes, t, per = [], 0.0, 0.8
    while t < d: vezes += [t, t + 0.22]; t += per; per *= 1.35
    return batidas(d, vezes, lambda: np.sin(2 * np.pi * 50 * tt(0.25)) * decai(0.25, 0.06))
def empurrao(): return lp(ruido(0.4), 500) * decai(0.4, 0.05) + 0.6 * np.sin(2 * np.pi * 70 * tt(0.4)) * decai(0.4, 0.08)
def queda(): return B.pancada()[:int(0.6 * SR)] * decai(0.6, 0.08)


def eco(x, atraso=0.18, g=0.35): return x + g * np.roll(x, int(atraso * SR)) + 0.5 * g * g * np.roll(x, int(2 * atraso * SR))
def parede(x): x = lp(x, 1800); return x + 0.25 * np.roll(x, int(0.05 * SR))  # voz vinda da cozinha
def tv(x): return np.tanh(1.5 * bp(x, 180, 6000)) / 1.5


# ---------- montagem ----------
def montar():
    D = TEM["total_s"] + 1.0; N = int(D * SR); i = lambda t: int(t * SR)
    tempo = np.arange(N) / SR
    k = np.hanning(int(0.2 * SR)); k /= k.sum()
    suave = lambda g: np.convolve(g, k, "same")
    janela = lambda a, b: suave(((tempo >= a) & (tempo < b)).astype(float))

    # trechos (hora e lugar), na mesma marcação das camadas de src/cenas/ep01.tsx
    laje_dia = janela(0, ini(16) + 1.2) + janela(ini(24) + 2.0, ini(30) + 1.2)
    laje_noite = janela(ini(16) + 1.2, fim(21) - 1.0) + janela(ini(30) + 1.2, ini(34) + 1.5)
    beco = janela(ini(34) + 1.5, fim(37) - 1.0)
    quarto = janela(ini(22), ini(24) + 2.0) + janela(ini(38), ini(42))
    churras = janela(ini(4), ini(16)) + janela(ini(25), ini(30))

    fundo = (pico(pagode(D), -30) * (laje_dia + 0.5 * laje_noite) + pico(resenha(D), -34) * (laje_dia + laje_noite)
             + pico(narra_tv(D), -36) * (laje_dia + laje_noite) + pico(pipa(D), -44) * laje_dia + pico(chiando(D), -38) * churras
             + pico(torcida(D), -30) * (laje_noite + beco + 0.4 * janela(ini(41), ini(42))) + pico(radinho(D), -30) * janela(ini(35), fim(37) - 1.0)
             + pico(ventilador(D), -30) * quarto)
    # loop 2: o mesmo ambiente com eco leve, como lembrança
    l2 = janela(ini(25), ini(30))
    fundo = fundo * (1 - l2) + eco(fundo, 0.16, 0.4) * l2

    # trilha: drone que cresce em cada volta; silêncio quase total ~1 s antes do último trecho (a janela)
    dr = pico(B.drone(D), -24)
    curva = np.interp(tempo, [0, ini(13), fim(21), ini(22), ini(31), fim(37), ini(38), ini(41), ini(42), D],
                      [0.05, 0.25, 0.7, 0.15, 0.55, 0.85, 0.3, 0.45, 0.6, 0])
    fundo += dr * curva * (1 - janela(ini(42), D))

    ef = np.zeros(N); impacto = np.zeros(N)
    def poe(s, t, nivel, alvo=None):
        alvo = ef if alvo is None else alvo
        s = pico(s, nivel); a = i(t); n = min(len(s), N - a)
        if n > 0: alvo[a:a + n] += s[:n]

    poe(degraus_ferro(3.2), 0.0, -20); poe(degraus_ferro(1.4, 0.35), ini(24) + 2.2, -20)
    poe(gelo(), ini(3) + 0.5, -22); poe(gelo(), ini(8) + 0.4, -22)
    poe(latidos(), ini(6) + 0.6, -26); poe(latidos(), ini(25) + 0.3, -24)
    poe(risada_geral(), FALA["moises-04"]["fim"] + 0.1, -26)
    for n in (13, 40): poe(pa_pa(), ini(n) + 1.0, -16)
    poe(pa_pa(), ini(36) + 0.5, -14)
    poe(whoosh_longo(fim(16) - ini(16)), ini(16), -22); poe(whoosh_longo(fim(30) - ini(30)), ini(30), -22)
    for g, t1 in ((FALA["narrador-01"]["ini"] + 1.4, ini(22)), (FALA["narrador-02"]["ini"] + 1.4, ini(38))):
        poe(fogos(t1 - g), g, -14)
        poe(pico(torcida(3.0), -18) * env(int(3 * SR), 0.1, 1.5), g - 0.4, -18)  # a torcida explode no morro
    poe(estalo(), fim(20) - 0.15, -1, impacto)  # o tiro: impacto principal
    poe(estalo()[:int(0.6 * SR)], ini(33) + 0.9, -6); poe(agua(fim(33) - ini(33) - 0.9), ini(33) + 0.95, -20)
    poe(corrida(fim(34) - ini(34)), ini(34), -18)
    poe(empurrao(), ini(37), -8)
    for n in (21, 37):
        poe(queda(), ini(n) + 1.9, -12)
        poe(coracao_lento(fim(n) - ini(n) - 0.6), ini(n) + 0.6, -12)
    poe(moto125(ini(42) - ini(41)), ini(41), -30)
    poe(B.pancada(), ini(42), -6)  # pancada grave do cartão
    # whoosh nas viradas de cabeça: começo dos planos cuja coluna "Cabeça" vira, desce ou sobe
    for p in ler_cabecas():
        if p["vira"]: poe(B.whoosh(), p["ini"], -28)

    # mortes: tudo abafa até a tela preta; preto = silêncio (só o coração)
    for n in (21, 37):
        a, b = ini(n) + 0.2, fim(n)
        w = janela(a, b)
        fundo = fundo * (1 - w) + lp(fundo, 350) * w * np.interp(tempo, [a, b - 1.0, b], [1, 0.25, 0])
        ef_abaf = lp(ef, 450)
        ef = ef * (1 - w) + ef_abaf * w

    voz = np.zeros(N)
    tags = {f["id"]: f["texto"] for f in json.loads((SERIE / f"public/voz/ep{EP}/falas.json").read_text())}
    for f in TEM["falas"]:
        x = B.carregar(f["arquivo"]); tg = tags[f["id"]]
        if f["personagem"] == "socorro": x = pico(parede(x), -4)
        if f["personagem"] == "narrador": x = pico(tv(x), -3)
        if f["personagem"] == "todos":  # a galera: a mesma voz em camadas, desencontradas
            x = x + 0.7 * np.roll(np.pad(x, (0, int(0.2 * SR))), int(0.045 * SR))[:len(x)] + 0.5 * np.roll(np.pad(x, (0, int(0.2 * SR))), int(0.09 * SR))[:len(x)]
            x = pico(x, -3)
        if "[shouts]" in tg: x *= 10 ** (2 / 20)
        lv = 10 ** (-6 / 20)  # limitador suave: o grito nunca passa o impacto principal
        if np.max(np.abs(x)) > lv: x = np.tanh(x / lv) * lv
        a = i(f["ini"]); n = min(len(x), N - a); voz[a:a + n] += x[:n]

    tem_voz = np.convolve(np.abs(voz) > 10 ** (-45 / 20), np.ones(int(0.05 * SR)), "same") > 0
    r = np.hanning(int(0.16 * SR)); r /= r.sum()
    duck = 1 - (1 - 10 ** (-8 / 20)) * np.clip(np.convolve(tem_voz.astype(float), r, "same"), 0, 1)
    fundo_final = (fundo * 10 ** (8 / 20) + ef * 10 ** (3 / 20)) * duck  # ambiente presente: voz ~10–14 dB acima
    return voz + fundo_final + impacto, voz, fundo_final, impacto


def ler_cabecas():
    out = []
    for l in (SERIE / f"docs/03-decupagem-ep{EP}.md").read_text().splitlines():
        c = [x.strip() for x in l.strip().strip("|").split("|")]
        if len(c) == 9 and c[0].isdigit():
            out.append({"ini": float(c[1].replace(",", ".")), "vira": any(w in c[5] for w in ("vira", "desce", "sobe", "volta"))})
    return out


if __name__ == "__main__":
    mix, voz, fundo, impacto = montar()
    ganho = 10 ** ((-17.5 - B.lufs(mix)) / 20)
    mix, voz, fundo, impacto = (x * ganho for x in (mix, voz, fundo, impacto))
    lim = 10 ** (-1.2 / 20)
    if np.max(np.abs(mix)) > lim: mix = np.tanh(mix / lim) * lim  # teto em -1,2 dBFS
    a, b = np.flatnonzero(impacto)[[0, -1]]
    pico_imp = np.max(np.abs(mix[a:b])); fora = np.max(np.abs(np.concatenate([mix[:a], mix[b:]])))
    assert pico_imp >= fora, f"impacto {20*np.log10(pico_imp):.1f} dBFS não é o maior pico ({20*np.log10(fora):.1f})"
    margens = [(db(voz[int(f["ini"] * SR):int(f["fim"] * SR)]) - db(fundo[int(f["ini"] * SR):int(f["fim"] * SR)]), f["id"]) for f in TEM["falas"]]
    pior = min(margens)
    print("piores:", ", ".join(f"{i} {m:.1f}" for m, i in sorted(margens)[:6]))
    out = SERIE / f"public/sons/ep{EP}/mix.wav"; out.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(mix, -1, 1) * 32767).astype("<i2")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-", str(out)], input=pcm.tobytes(), check=True)
    print(f"mix {B.lufs(mix):.1f} LUFS, pico {20*np.log10(np.max(np.abs(mix))):.1f} dBFS; voz sobre o fundo: pior {pior[0]:.1f} dB ({pior[1]}), "
          f"mediana {np.median([m for m, _ in margens]):.1f} dB")
    assert pior[0] >= 6, f"voz só {pior[0]:.1f} dB acima do fundo em {pior[1]}"
    print(out)
