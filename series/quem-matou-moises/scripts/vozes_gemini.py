"""Vozes pelo Gemini TTS (gemini-3.8-flash-tts), uma fala por pedido.

python3 scripts/vozes_gemini.py teste <personagem> <id>    gera só a fala <id> em public/voz/epNN/gemini/teste/
python3 scripts/vozes_gemini.py refazer <id>...           gera de novo só essas falas em public/voz/epNN/gemini/refeito/ (pedido do Gabriel)
python3 scripts/vozes_gemini.py todas                      gera as falas que faltam em public/voz/epNN/gemini/bruto/

Chave em GEMINI_API_KEY (variável do ambiente da nuvem). Nunca gera de novo um arquivo que já existe.
As tags do roteiro (estilo Eleven v3) viram: estado contínuo -> speech_metadata.style; som curto -> tag <...> no texto.
"""
import base64, json, os, pathlib, re, sys, time, urllib.error, urllib.request

SERIE = pathlib.Path(__file__).resolve().parent.parent
EP = os.environ.get("EP", "01")
MODELO = "gemini-3.8-flash-tts"
API = "https://generativelanguage.googleapis.com/v1beta"

# Vozes prontas do Gemini (bíblia); nada de Voice design nesta série. Timbre base de cada personagem vai no style.
CARIOCA = ("natural Rio de Janeiro (carioca) Brazilian Portuguese accent: S at the end of syllables sounds soft 'sh', "
           "relaxed and musical, never exaggerated, no slang added")
# Timbre e sotaque de cada personagem (bíblia, seção de personagens). Vozes prontas do Gemini, sem Voice design.
BASE = {"moises": "young man, 22, medium-low voice, " + CARIOCA,
        "tchelo": "young man, deep, warm and laughing voice, " + CARIOCA,
        "lara": "young woman, medium voice, ironic and dry tone, " + CARIOCA,
        "socorro": "Brazilian mother in her late forties, firm voice, soft northeastern Brazilian accent",
        "pipoca": "9-year-old boy from a Rio favela, high-pitched and fast, " + CARIOCA,
        "narrador": "Brazilian TV football commentator, explosive goal call, stretched GOOOL",
        "todos": "a group of friends celebrating a goal together, loud chant"}
ESTADO = {  # tag do roteiro -> direção contínua (style)
    "calm": "calm, steady, clear", "serious": "serious, grounded, firm", "whispers": "whispering", "shouts": "shouting", "scared": "scared, trembling", "angry": "angry",
    "excited": "excited", "crying": "crying, voice breaking", "showman": "booming game-show host, theatrical",
    "sweetly": "sickly sweet, fake kindness", "cold": "cold, flat and menacing", "mocking": "mocking, sarcastic",
    "eerie": "eerily over-cheerful, unnaturally happy, sing-song", "phone": "urgent, fast, talking on a bad phone line",
    "confused": "puzzled, uneasy, slowing down",
}
SOM = {"laughs": "<laugh>", "sighs": "<sigh>", "gasps": "<gasp>"}  # som curto -> tag no começo


def converter(texto, p=None):
    tags = re.findall(r"\[([^\]]+)\]", texto)
    limpo = re.sub(r"\[[^\]]*\]\s*", "", texto).strip()
    estilo = ", ".join(([BASE[p]] if p in BASE else []) + [ESTADO[t] for t in tags if t in ESTADO]) or "natural, conversational"
    sons = " ".join(SOM[t] for t in tags if t in SOM)
    return (f"{sons} {limpo}".strip(), estilo)


def chamar(caminho, corpo):
    req = urllib.request.Request(f"{API}/{caminho}", data=json.dumps(corpo).encode(), method="POST",
                                 headers={"x-goog-api-key": os.environ["GEMINI_API_KEY"], "Content-Type": "application/json"})
    for tentativa in range(8):  # 429 = limite de pedidos por minuto: espera e tenta de novo (não gasta nada)
        try: return json.load(urllib.request.urlopen(req, timeout=180))
        except urllib.error.HTTPError as e:
            if e.code != 429 or tentativa == 7: raise
            time.sleep(int(e.headers.get("Retry-After") or 30))


def falar(texto, voz, saida, p=None):
    if saida.exists() and saida.stat().st_size: return False
    t, estilo = converter(texto, p)
    r = chamar("interactions", {"model": MODELO, "response_format": {"type": "audio"},
                                "generation_config": {"speech_config": [{"voice": voz}]},
                                "input": [{"type": "user_input", "content": [{"type": "text", "text": t,
                                           "annotations": [{"type": "speech_metadata", "style": estilo}]}]}]})
    audio = [c for s in r["steps"] if s["type"] == "model_output" for c in s["content"] if c["type"] == "audio"][-1]
    saida.parent.mkdir(parents=True, exist_ok=True)
    saida.write_bytes(base64.b64decode(audio["data"]))
    return True


def falas():
    return json.loads((SERIE / f"public/voz/ep{EP}/falas.json").read_text())


if __name__ == "__main__":
    assert converter("[angry][shouts] Oi!") == ("Oi!", "angry, shouting")
    assert converter("[laughs][excited] É!") == ("<laugh> É!", "excited")
    cmd = sys.argv[1]
    assert converter("[whispers] Oi.", "moises")[1].startswith("young man")
    if cmd == "teste":
        p, i = sys.argv[2], sys.argv[3]
        f = next(x for x in falas() if x["id"] == i)
        print(falar(f["texto"], f["voice_id"], SERIE / f"public/voz/ep{EP}/gemini/teste/{i}-{p}.wav", p))
    elif cmd == "refazer":
        for i in sys.argv[2:]:
            f = next(x for x in falas() if x["id"] == i)
            if falar(f["texto"], f["voice_id"], SERIE / f"public/voz/ep{EP}/gemini/refeito/{i}.wav", f["personagem"]): print("ok", i, flush=True)
    elif cmd == "todas":
        for f in falas():
            if "igual_a" in f or "cortado_de" in f: continue
            if falar(f["texto"], f["voice_id"], SERIE / f"public/voz/ep{EP}/gemini/bruto/{f['id']}.wav", f["personagem"]):
                print("ok", f["id"], flush=True)
