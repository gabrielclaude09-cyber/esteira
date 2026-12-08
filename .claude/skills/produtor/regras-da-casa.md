# Regras da casa (todos os agentes leem antes de trabalhar)

## O formato
- Animação viral em primeira pessoa (POV): **quem assiste é o protagonista**. A câmera é a cabeça dele; mãos, braços e joelhos aparecem em quadro. Os personagens olham direto para a câmera quando falam com você.
- Cada episódio termina com uma **escolha**: o público comenta o que faria e o próximo episódio segue pela opção mais comentada.
- Vertical **1080×1920**, **24 fps**, de **90 a 115 s**, H.264 + AAC.
- **3D é o padrão do canal** (decisão do Gabriel, 07/12/2026). 2D só se o Gabriel pedir para uma série.
- **Terror de verdade, sem violência explícita** (decisão do Gabriel, 06/12/2026): dá frio na barriga, mas ninguém se machuca na tela. As pessoas somem, são puxadas, ficam.
- Etiqueta **"PARTE N" desde o episódio 1** (decisão do Gabriel, 06/12/2026).
- **O Gabriel aprova pelo celular** (pedido dele, 08/12/2026): todo vídeo enviado vai numa versão leve que abre no celular (`ffmpeg -i X.mp4 -vf "scale=720:1280,format=yuv420p" -c:v libx264 -profile:v main -crf 24 -c:a aac -b:a 128k -movflags +faststart X-celular.mp4`, ~5 MB por 30 s); áudio em MP3. Mensagem curta: o que é e "aprova ou o que mudar".

## Nunca copiar
Inspire-se nas referências (`referencias/`), mas **nunca copie** história, personagens, nomes, falas, lugares, objetos-chave ou arte de outra obra. Delas usamos só a estrutura e a linguagem.

## Pastas de uma série
```
series/<serie>/
  docs/01-biblia.md            estilo, paleta, elenco, vozes, regras do mundo
  docs/02-roteiro-epNN.md      roteiro em 8 atos
  docs/03-decupagem-epNN.md    plano a plano, com tempos
  docs/estado.md               onde a esteira parou e o que foi aprovado
  src/tempos.json              fonte única de tempos (som e imagem leem daqui)
  src/cenas/                   um arquivo por plano
  src/mundo/                   personagens e cenários 3D
  scripts/                     vozes.py, montar_tempos.py, som.py
  public/voz/epNN/             vozes prontas (nunca gerar de novo)
  public/sons/epNN/            ambiente, efeitos, trilha e mix
  public/fontes/               fontes locais (.woff2, .ttf)
  qa/                          quadros de revisão e fichas
  out/                         prévias, vídeos e thumbnails
```
Os caminhos `docs/`, `src/`, `scripts/`, `public/`, `qa/` e `out/` são da pasta da série; `referencias/`, `modelos/` e `.claude/` ficam na raiz do repositório.

Ao continuar uma série, reaproveite cenários e personagens: o mundo cresce, não troca.

## Quando duas regras discordam
Vale a skill do agente, exceto as decisões marcadas como do Gabriel, que valem sempre. Os arquivos em `referencias/original/` são o material de origem, guardado só para consulta: não siga direto deles.

## Salvar na nuvem
A produção roda na nuvem (decisão do Gabriel, 07/12/2026), e o contêiner é apagado depois de um tempo parado. Então, ao fim de cada etapa:
- faça commit e push de `docs/`, `src/`, `scripts/`, `public/voz/`, `public/sons/` e `qa/fichas/` (as vozes são o cache mais caro: perder uma é pagar de novo);
- vídeos e thumbnails (`out/`) não vão para o git: copie-os para a pasta de arquivos do projeto (`/mnt/project-files/<serie>/`) e entregue por lá.

## Chaves de API
- **Narração no Gemini TTS, efeitos no ElevenLabs** (decisão do Gabriel, 08/12/2026). Chave do Gemini em `GEMINI_API_KEY` (variável do ambiente de nuvem).
- Na nuvem, a chave do ElevenLabs fica como variável de ambiente `ELEVENLABS_API_KEY` do ambiente de nuvem (configurada pelo Gabriel nas configurações do projeto), ou num `.env` que nunca vai para o git.
- Nunca escreva uma chave no código, num commit ou numa mensagem.

## Registro
Guarde as decisões importantes do Gabriel em `docs/estado.md` da série, com data. Uma decisão que vale para o canal todo entra também aqui, nesta página, marcada como "decisão do Gabriel".
