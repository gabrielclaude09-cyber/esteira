"""Vozes pelo Gemini TTS (gemini-3.8-flash-tts), uma fala por pedido.

python3 scripts/vozes_gemini.py criar <personagem>        cria a voz desenhada (Voice design) e guarda o id
python3 scripts/vozes_gemini.py teste <personagem> <id>    gera só a fala <id> em public/voz/epNN/gemini/teste/
python3 scripts/vozes_gemini.py todas                      gera as falas que faltam em public/voz/epNN/gemini/bruto/

Chave em GEMINI_API_KEY (variável do ambiente da nuvem). Nunca gera de novo um arquivo que já existe.
As tags do roteiro (estilo Eleven v3) viram: estado contínuo -> speech_metadata.style; som curto -> tag <...> no texto.
"""
import base64, json, os, pathlib, re, sys, time, urllib.error, urllib.request

SERIE = pathlib.Path(__file__).resolve().parent.parent
EP = os.environ.get("EP", "01")
MODELO = "gemini-3.8-flash-tts"
API = "https://generativelanguage.googleapis.com/v1beta"
VOZES_JSON = SERIE / "docs/vozes-gemini.json"

# Descrição fixa de cada voz (timbre, idade, sotaque). A emoção de cada fala vai no style.
DESCRICAO = {
    "dudu": ("male", "A 15-year-old Brazilian teenage boy from São Paulo, voice still changing, slightly cracking, youthful and expressive, casual slang, sarcastic but scared easily. Native Brazilian Portuguese."),
    "mae": ("female", "A 41-year-old Brazilian woman, a tired nursing technician, firm and fast-talking, warm underneath, voice breaks when emotional. Native Brazilian Portuguese, São Paulo accent."),
    "bia": ("female", "An 8-year-old Brazilian little girl, sweet, high-pitched and lively, slight lisp from a missing front tooth, curious. Native Brazilian Portuguese."),
    "vo": ("male", "A 72-year-old Brazilian grandfather, retired bus driver, raspy and husky voice, good-humored, slow drawling speech, laughs easily. Native Brazilian Portuguese, countryside São Paulo accent."),
    "pai": ("male", "A 45-year-old Brazilian man, night security guard, serious, dry and terse, deep tired voice. Native Brazilian Portuguese."),
    "tio": ("male", "A 1980s Brazilian TV game-show host, theatrical announcer voice, cheerful drawling showman with an uncanny, creepy edge, like a clown who smiles too much. Native Brazilian Portuguese."),
}
ESTADO = {  # tag do roteiro -> direção contínua (style)
    "calm": "calm, steady, clear", "serious": "serious, grounded, firm", "whispers": "whispering", "shouts": "shouting", "scared": "scared, trembling", "angry": "angry",
    "excited": "excited", "crying": "crying, voice breaking", "showman": "booming game-show host, theatrical",
    "sweetly": "sickly sweet, fake kindness", "cold": "cold, flat and menacing", "mocking": "mocking, sarcastic",
}
SOM = {"laughs": "<laugh>", "sighs": "<sigh>", "gasps": "<gasp>"}  # som curto -> tag no começo


def converter(texto):
    tags = re.findall(r"\[([^\]]+)\]", texto)
    limpo = re.sub(r"\[[^\]]*\]\s*", "", texto).strip()
    estilo = ", ".join(ESTADO[t] for t in tags if t in ESTADO) or "natural, conversational"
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


def vozes():
    return json.loads(VOZES_JSON.read_text()) if VOZES_JSON.exists() else {}


def criar(p):
    v = vozes()
    if p in v: return print("já existe:", p, v[p])
    genero, desc = DESCRICAO[p]
    r = chamar("voices", {"store": True, "voice": {"model": MODELO, "type": "prompted", "display_name": f"show-de-calouros-{p}",
                                                    "gender": genero, "language_code": "pt-BR", "prompted": {"input": desc}}})
    v[p] = r["id"]
    VOZES_JSON.write_text(json.dumps(v, indent=1))
    amostra = SERIE / f"public/voz/ep{EP}/gemini/amostra-{p}.wav"
    amostra.parent.mkdir(parents=True, exist_ok=True)
    amostra.write_bytes(base64.b64decode(r["sample_audio"]["data"]))
    print(p, r["id"])


def falar(texto, voz, saida):
    if saida.exists() and saida.stat().st_size: return False
    t, estilo = converter(texto)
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
    if cmd == "criar":
        criar(sys.argv[2])
    elif cmd == "teste":
        p, i = sys.argv[2], sys.argv[3]
        f = next(x for x in falas() if x["id"] == i)
        print(falar(f["texto"], vozes()[p], SERIE / f"public/voz/ep{EP}/gemini/teste/{i}-{p}.wav"))
    elif cmd == "todas":
        v = vozes()
        for f in falas():
            if "igual_a" in f: continue
            if falar(f["texto"], v[f["personagem"]], SERIE / f"public/voz/ep{EP}/gemini/bruto/{f['id']}.wav"): print("ok", f["id"])
