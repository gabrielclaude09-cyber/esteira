"""Limpa os arquivos pesados dos episódios ANTERIORES ao que acabou de ser aprovado no vídeo final (A9).

Uso (da raiz do repo):
  python3 modelos/limpar_episodios.py <serie> <ep_aprovado>            # só mostra o que sairia
  python3 modelos/limpar_episodios.py <serie> <ep_aprovado> --apagar   # apaga (git rm + pasta do projeto)

Exemplo: aprovou o ep04 da noite-feliz -> `python3 modelos/limpar_episodios.py noite-feliz 4`
limpa os eps 01 a 03. O ep aprovado fica inteiro (pode ter ajuste depois).

SAI (só de eps < ep aprovado):
  public/voz/epNN/ e public/sons/epNN/ (vozes por fala, brutos, mixes)
  docs/03-decupagem-epNN.md
  src/cenas/epNN.tsx e o src/Episodio*.tsx que só serve a ele (se nada que fica importar)
  qa/: quadros e folhas com "epNN" no nome, e os quadros soltos sem ep (t12.jpg, folha3.jpg...),
       estes só se nenhum ep depois do aprovado já começou (senão podem ser do ep em produção)
  /mnt/project-files/<serie>/: cópias de revisão do epNN (narração, som, quadros, prévias, folhas,
  cenario/epNN-*)
FICA SEMPRE: bíblia(s), estado.md, roteiros (docs/02-roteiro-epNN.md), scripts/, src/mundo/,
  src/tempos.json, qa/fichas/, qa/cenarios/, out/thumb-epNN.jpg, base-cenarios/, base-personagens/,
  e na pasta do projeto o vídeo final (*final*.mp4), a thumbnail e o roteiro de cada ep.
Tudo o que sai do repo continua no histórico do git (git log -- <caminho>; git checkout <commit> -- <caminho>).
"""
import os, re, shutil, subprocess, sys

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PROJETO = "/mnt/project-files"
QA_FIXO = {"fichas", "cenarios"}  # pastas de qa/ da série inteira


def tam(p):
    if os.path.isfile(p):
        return os.path.getsize(p)
    return sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(p) for f in fs)


def mb(n):
    return f"{n / 1e6:.1f} MB" if n >= 1e5 else f"{n / 1e3:.0f} KB"


def ep_no_nome(nome):
    """Número do ep citado no nome (ep02, ep3, Episodio3), ou None."""
    m = re.search(r"ep(?:isodio)?0*(\d+)", nome, re.I)
    return int(m.group(1)) if m else None


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    apagar = "--apagar" in sys.argv
    if len(args) != 2:
        sys.exit(__doc__)
    serie, aprovado = args[0], int(args[1])
    pasta = os.path.join(RAIZ, "series", serie)
    if not os.path.isdir(pasta):
        sys.exit(f"série não encontrada: {pasta}")

    sai = []  # (caminho, motivo)

    def ant(n):
        return n is not None and n < aprovado

    for sub in ("public/voz", "public/sons"):
        base = os.path.join(pasta, sub)
        for d in sorted(os.listdir(base)) if os.path.isdir(base) else []:
            if ant(ep_no_nome(d)):
                sai.append((os.path.join(base, d), "vozes/sons de ep antigo"))

    docs = os.path.join(pasta, "docs")
    for f in sorted(os.listdir(docs)):
        if f.startswith("03-decupagem-") and ant(ep_no_nome(f)):
            sai.append((os.path.join(docs, f), "decupagem de ep antigo"))

    # código das cenas: só sai se nada que fica importa
    src = os.path.join(pasta, "src")
    candidatos = []
    cenas = os.path.join(src, "cenas")
    for f in sorted(os.listdir(cenas)) if os.path.isdir(cenas) else []:
        if ant(ep_no_nome(f)):
            candidatos.append(os.path.join(cenas, f))
    for f in sorted(os.listdir(src)):
        if not re.match(r"Episodio\d*\.tsx$", f):
            continue
        txt = open(os.path.join(src, f), encoding="utf-8").read()
        m = re.search(r"from\s+[\"']\./cenas/(ep\d+)", txt)
        if m and ant(ep_no_nome(m.group(1))):
            candidatos.append(os.path.join(src, f))
    while True:  # tira candidatos importados por arquivos que ficam
        fica = []
        for d, _, fs in os.walk(src):
            for f in fs:
                p = os.path.join(d, f)
                if p.endswith((".ts", ".tsx")) and p not in candidatos:
                    fica.append(p)
        presos = []
        for c in candidatos:
            nome = os.path.splitext(os.path.basename(c))[0]
            padrao = re.compile(r"from\s+[\"'][^\"']*/" + re.escape(nome) + r"(?:\.tsx?)?[\"']")
            if any(padrao.search(open(p, encoding="utf-8").read()) for p in fica):
                presos.append(c)
        if not presos:
            break
        candidatos = [c for c in candidatos if c not in presos]
    sai += [(c, "código de cena de ep antigo (ninguém mais importa)") for c in candidatos]

    # ep mais novo da série (roteiro ou vozes): quadros soltos sem ep só saem se nenhum ep depois do
    # aprovado já começou, senão podem ser do ep em produção
    eps = [ep_no_nome(f) for f in os.listdir(docs) if f.startswith("02-roteiro-")]
    eps += [ep_no_nome(d) for d in os.listdir(os.path.join(pasta, "public/voz"))] if os.path.isdir(os.path.join(pasta, "public/voz")) else []
    mais_novo = max([e for e in eps if e is not None] + [aprovado])
    if mais_novo > aprovado:
        print(f"(ep{mais_novo:02d} já começou: quadros soltos sem ep em qa/ ficam)")

    qa = os.path.join(pasta, "qa")
    for f in sorted(os.listdir(qa)) if os.path.isdir(qa) else []:
        if f in QA_FIXO:
            continue
        n = ep_no_nome(f)
        if ant(n):
            sai.append((os.path.join(qa, f), "quadro de revisão de ep antigo"))
        elif n is None and mais_novo == aprovado:
            sai.append((os.path.join(qa, f), "quadro solto de revisão (sem ep)"))

    proj = os.path.join(PROJETO, serie)
    if os.path.isdir(proj):
        for d, _, fs in os.walk(proj):
            for f in sorted(fs):
                if not ant(ep_no_nome(f)):
                    continue
                if "final" in f or f.startswith(("thumb-", "roteiro-")):
                    continue
                sai.append((os.path.join(d, f), "cópia de revisão na pasta do projeto"))

    total = 0
    print(f"Limpeza {serie}: ep{aprovado:02d} aprovado -> limpa eps < {aprovado:02d}"
          + ("" if apagar else "  (SIMULAÇÃO: nada foi apagado)"))
    for p, motivo in sai:
        t = tam(p)
        total += t
        rel = os.path.relpath(p, RAIZ) if p.startswith(RAIZ) else p
        print(f"  {mb(t):>9}  {rel}  [{motivo}]")
    print(f"Total: {len(sai)} itens, {mb(total)}")
    if not sai or not apagar:
        return

    for p, _ in sai:
        if p.startswith(RAIZ):
            r = subprocess.run(["git", "rm", "-r", "-q", "--ignore-unmatch", p], cwd=RAIZ)
            if r.returncode:
                sys.exit(f"git rm falhou em {p}")
            if os.path.exists(p):  # arquivo fora do git
                shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
        else:
            os.remove(p)
    print("Apagado. Faça o commit: git commit -m \"<serie>: limpeza dos eps antigos (ep aprovado)\" e push.")


if __name__ == "__main__":
    main()
