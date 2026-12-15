---
name: render-pc
description: Renderiza no PC do Gabriel (Windows, com placa de vídeo) o vídeo final e a thumbnail de um episódio já produzido na nuvem, sempre na qualidade máxima, e gera a versão de celular. Use numa sessão no PC cujo trabalho é só renderizar ("renderiza o ep02 da Noite Feliz", "puxa e renderiza", "render final", "tá pronto pra renderizar").
---

# Render no PC (só renderização, qualidade máxima)

A produção inteira (roteiro, vozes, som, animação, legendas, cartão e revisão) é feita na **nuvem** e salva no GitHub.
Esta sessão roda no PC do Gabriel e faz **uma coisa só**: baixa o episódio pronto, renderiza com a placa de vídeo na
**qualidade máxima** e entrega os arquivos. Fale com o Gabriel em português, frases curtas, sem jargão.

## Regras desta sessão
- No Windows: `python` em vez de `python3`; os `.sh` rodam no Git Bash (`"C:\Program Files\Git\bin\bash.exe" scripts/arquivo.sh`). Entregas que nas skills iam para `/mnt/project-files/<serie>/` vão para `entregas/<serie>/`.
- **Não edite nada da história nem do código** (`src/`, `docs/` de roteiro, vozes, som). Se algo estiver errado no vídeo
  (quadro preto, personagem faltando, legenda errada, som fora), **não conserte aqui**: descreva o problema (minuto e o que
  aparece) para o Gabriel levar à sessão da nuvem. A única coisa que você grava no git é a linha do render no `docs/estado.md`.
- **Qualidade máxima sempre.** Nunca use `--scale` menor que 1, nunca renderize só um trecho (`--frames`) como vídeo final,
  nunca baixe a qualidade para ganhar tempo. Se o render falhar, descubra o porquê; não troque por uma versão mais fraca
  sem avisar o Gabriel.
- Nunca peça, mostre ou grave chaves de API. Para renderizar não precisa de nenhuma.
- Nada de gastar créditos (ElevenLabs, Gemini): o render não gera voz nem som.

## 1. Conferir o PC (uma vez por sessão)
Na pasta `esteira`:
```
powershell -ExecutionPolicy Bypass -File scripts\verificar-pc.ps1
```
Para **só renderizar** bastam: **Node.js 20+, Git e ffmpeg**. Python, numpy, Pillow e `GEMINI_API_KEY` só são necessários
para refazer a thumbnail do zero (passo 5b). Se faltar algo, mostre o comando `winget` que o script indica.
Diga também qual placa de vídeo o script encontrou.

## 2. Baixar o episódio pronto
O Gabriel diz a série e o episódio (ex.: "Noite Feliz, ep02"). O ramo é o que a nuvem informou; se ele não disser, use o
do `CLAUDE.md` ("Ramo com tudo").
```
git fetch
git checkout <ramo>
git pull
cd series/<serie>
npm ci
```
- `npm ci` só é obrigatório na primeira vez da série ou quando o `package-lock.json` mudou (na dúvida, rode).
- Confira em `docs/estado.md` que o episódio está pronto para render (A8 aprovada e o editor terminou). Se não estiver,
  pare e avise: "esse episódio ainda não saiu da nuvem".
- O id da composição está em `src/Root.tsx` (`Ep02`, `Ep03`...). Confira que existe `public/sons/epNN/mix.wav`.

## 3. Renderizar na qualidade máxima
Dentro de `series/<serie>`:
```
npx remotion render EpNN out/epNN.mp4 --props=../../qualidade-maxima.json --image-format=png --crf=14 --x264-preset=slow --audio-bitrate=320k --pixel-format=yuv420p --color-space=bt709
```
O que cada coisa faz (todas no máximo de propósito):
- `--props=../../qualidade-maxima.json`: liga o modo `qualidade: "maxima"` das cenas: sombras 4096 e supersampling 2x
  no 3D (bordas lisas, sem serrilhado). É um arquivo para o PowerShell não estragar as aspas do JSON.
- `--image-format=png`: cada quadro sai sem perda antes de virar vídeo.
- `--crf=14 --x264-preset=slow`: vídeo H.264 quase sem perda (arquivo grande, ~150 a 300 MB, ideal para subir no YouTube/TikTok).
- `--audio-bitrate=320k`: áudio no máximo.
- `--pixel-format=yuv420p --color-space=bt709`: as cores certas em qualquer celular e plataforma.
- A placa de vídeo é escolhida sozinha pelo `remotion.config.ts` (`angle`).

Deve levar de 5 a 15 minutos. Mostre o progresso ao Gabriel de vez em quando.

**Se der problema:**
- Quadros pretos ou 3D faltando: atualize o driver da placa de vídeo e tente de novo; se continuar, rode com `--gl=swangle`
  (fica bem mais lento, mas sai certo) e avise o Gabriel.
- Erro de memória ou travando: acrescente `--concurrency=2`.
- Notebook: precisa estar **na tomada** (na bateria a placa de vídeo economiza e o render fica lento).
- "npx não é reconhecido": feche e abra o PowerShell depois de instalar o Node.

## 4. Conferir antes de entregar
```
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate:format=duration -of compact out/epNN.mp4
ffmpeg -y -i out/epNN.mp4 -vf "fps=1/5,scale=216:-1,tile=7x3" -frames:v 1 qa/folha-epNN.jpg
```
- Tem que dar **1080x1920, 24 fps, com áudio**, e a duração igual ao `total_s` do `src/tempos.json` (±0,1 s).
- Olhe a folha `qa/folha-epNN.jpg`: nenhum quadro preto fora da tela de olhos fechados, legendas presentes, selo PARTE N
  no topo e o cartão de escolha no último quadro. Se algo estiver estranho, avise antes de entregar.

## 5. Thumbnail
a) Se a nuvem já deixou `out/thumb-epNN.jpg` no git, use essa.
b) Se não, refaça na qualidade máxima com o quadro e o texto anotados no `docs/estado.md` (linha A10):
```
npx remotion still EpNNLimpo qa/thumb-frame.png --frame=<quadro> --props=../../qualidade-maxima.json --image-format=png
python scripts/thumbnail.py qa/thumb-frame.png public/fontes/BarlowCondensed-ExtraBold.ttf out/thumb-epNN.jpg "PARTE N" "TÍTULO" "LINHA 1" "LINHA 2" "DESTAQUE"
```

## 6. Entregar
Crie `entregas/<serie>/` na raiz do repositório (fica fora do git) e coloque:
1. `epNN-final.mp4`: o render do passo 3 (para publicar).
2. `epNN-celular.mp4`: a versão leve para o Gabriel conferir no celular:
   ```
   ffmpeg -y -i out/epNN.mp4 -vf scale=720:1280 -c:v libx264 -crf 24 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart ../../entregas/<serie>/epNN-celular.mp4
   ```
3. `thumb-epNN.jpg`.

Diga ao Gabriel o caminho completo da pasta (ex.: `C:\...\esteira\entregas\noite-feliz\`), o tamanho e a duração do vídeo.
Sugira passar o `epNN-celular.mp4` para o celular (Google Drive, WhatsApp para ele mesmo, cabo) para conferir antes de publicar.

## 7. Registrar
Acrescente no `docs/estado.md` da série uma linha: `| Render PC | epNN | feito | <data> | qualidade máxima, <duração>, <placa de vídeo> |`.
Depois:
```
git add docs/estado.md
git commit -m "<Série> epNN: render final no PC (qualidade máxima)"
git push
```
Não faça commit de vídeos, da pasta `entregas/` nem de `out/`.
