"""Thumbnail vertical no modelo da casa: selo vermelho "PARTE N", título creme com contorno,
chamada de 2 linhas embaixo com as últimas palavras em verde-menta, tom verde-escuro só nas sombras,
vinheta e grão.

Uso: python3 thumbnail.py quadro.png fonte.ttf saida.jpg "PARTE 1" "TÍTULO" "LINHA 1" "LINHA 2" "DESTAQUE"
  - quadro: frame 1080x1920 SEM legenda queimada (procure um intervalo sem fala)
  - fonte: condensada e bem grossa (ex.: Barlow Condensed ExtraBold, baixe o .ttf do Google Fonts)
  - DESTAQUE: o fim da linha 2 que fica em verde-menta
Ajuste ZOOM/CX0/CY0 para centrar o rosto e SELO_VELHO para apagar um selo "PARTE N" que já venha no frame.
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

frame, fonte, saida, SELO, TITULO, LINHA1, LINHA2, DESTAQUE = sys.argv[1:9]
SELO_VELHO = None  # quadro limpo (composição Ep03Limpo)
# ep03: o ajudante com o rosto de pano no vão (plano 06, quadro 590); CY0 negativo desce o rosto para baixo do título (a faixa de cima fica escura). ep02 era: 90, 120, 1.2, brilho 1.75, olhos do Noel.
# ep04: a roda de ajudantes de costas em volta da árvore com a carta (plano 14, quadro 948 de Ep04Limpo). ep03 era: 98, -133, 1.1 (brilho 1,15).
CX0, CY0, Z = 300, 330, 1.55
W, H = 1080, 1920
im = Image.open(frame).convert("RGB").resize((W, H))
from PIL import ImageEnhance
im = ImageEnhance.Brightness(im).enhance(1.0)  # ep04: sem clarear. O ep03 já sai claro (exposição 1,15 no vídeo); clareia só um pouco antes da gradação
# apaga o selo queimado no frame (preenche por difusão a partir das bordas)
x0, y0, x1, y1 = SELO_VELHO or (0, 0, 0, 0)
a = np.asarray(im).astype(np.float32)
m = np.zeros((H, W), bool); m[y0:y1, x0:x1] = True
if m.any(): a[m] = a[y0 - 4:y1 + 4, x0 - 4:x1 + 4][~m[y0 - 4:y1 + 4, x0 - 4:x1 + 4]].mean(axis=0)
for _ in range(200 if m.any() else 0):
    b = Image.fromarray(a.clip(0, 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(6))
    a[m] = np.asarray(b).astype(np.float32)[m]
im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
# aproxima no rosto (CY0 negativo: a faixa de cima repete a primeira linha do frame em vez de preto)
if CY0 < 0: im = Image.fromarray(np.vstack([np.repeat(np.asarray(im)[:1], -CY0, 0), np.asarray(im)])); CY0 = 0
im = im.crop((CX0, CY0, CX0 + W / Z, CY0 + H / Z)).resize((W, H), Image.LANCZOS)
a = np.asarray(im).astype(np.float32) / 255

# gradação: escurece de leve, sombras azul-noite neutras (sem verde: nada de luz verde no rosto), vinheta e grão
lum = a @ np.array([0.3, 0.59, 0.11], dtype=np.float32)
a = np.clip(lum[..., None] + (a - lum[..., None]) * 1.6, 0, 1)  # mais saturação: as cores do personagem voltam
a = np.clip((a - 0.45) * 1.35 + 0.45, 0, 1)  # mais contraste
lum = a @ np.array([0.3, 0.59, 0.11], dtype=np.float32)
som = ((1 - lum) ** 1.6)[..., None]  # azul-noite só nas sombras; o rosto e o vermelho seguem vivos
a = a * 0.97 * (1 - 0.3 * som) + som * np.array([0.03, 0.05, 0.09], dtype=np.float32)
yy, xx = np.mgrid[0:H, 0:W]
d = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H * 0.47) / (H * 0.58)) ** 2)
a *= np.clip(1.2 - d * 0.7, 0.3, 1)[..., None]
a += np.random.default_rng(7).normal(0, 0.035, (H, W, 1)).astype(np.float32)
im = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))

ESCURO = (22, 34, 30)
def texto(img, cx, y, partes, tam, contorno=10, brilho=None):
    """partes = [(texto, cor)], centralizadas numa linha."""
    f = ImageFont.truetype(fonte, tam)
    larg = sum(f.getlength(t) for t, _ in partes)
    x = cx - larg / 2
    if brilho:
        g = Image.new("RGBA", img.size, (0, 0, 0, 0))
        gd = ImageDraw.Draw(g)
        xx = x
        for t, _ in partes:
            gd.text((xx, y), t, font=f, fill=brilho, stroke_width=contorno + 8, stroke_fill=brilho)
            xx += f.getlength(t)
        img.alpha_composite(g.filter(ImageFilter.GaussianBlur(18)))
    dr = ImageDraw.Draw(img)
    for t, cor in partes:
        dr.text((x + 4, y + 7), t, font=f, fill=(0, 0, 0, 150), stroke_width=contorno, stroke_fill=(0, 0, 0, 150))
        dr.text((x, y), t, font=f, fill=cor, stroke_width=contorno, stroke_fill=ESCURO)
        x += f.getlength(t)

im = im.convert("RGBA")
# brilho gelado nos olhos do Noel (#CFE9FF): no frame clareado eles perdem o brilho
OLHOS = []  # ep02: [(440, 864), (632, 864)] (olhos do Noel)
g = Image.new("RGBA", im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
for x, y in OLHOS: gd.ellipse((x - 34, y - 34, x + 34, y + 34), fill=(207, 233, 255, 255))
im.alpha_composite(g.filter(ImageFilter.GaussianBlur(26)))
im.alpha_composite(g.filter(ImageFilter.GaussianBlur(8)))
# selo PARTE 1 (cobre o selo queimado no frame)
dr = ImageDraw.Draw(im)
dr.rounded_rectangle((412, 284, 668, 380), radius=12, fill=(226, 52, 42))
f = ImageFont.truetype(fonte, 66)
dr.text((540, 333), SELO, font=f, fill="white", anchor="mm")
# título
texto(im, 540, 405, [(TITULO, (236, 228, 212))], 136, 11, brilho=(10, 12, 20, 200))
# chamada
texto(im, 540, 1320, [(LINHA1, "white")], 118, 11)
texto(im, 540, 1445, [(LINHA2 + " ", "white"), (DESTAQUE, (142, 224, 200))], 118, 11)
im.convert("RGB").save(saida, quality=95)
