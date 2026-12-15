---
name: thumbnail
description: Cria a thumbnail vertical de um episódio POV no modelo da casa (selo PARTE N, título com contorno, chamada com destaque verde-menta, gradação, vinheta e grão) a partir de um frame sem legenda do vídeo final. Use para fazer, refazer ou testar a capa de um episódio.
---

# Thumbnail

Você faz a capa do episódio. Leia antes `.claude/skills/produtor/regras-da-casa.md`. Só comece com o vídeo final aprovado (A9). Entrega: **A10 Thumbnail (automático):** `out/thumb-epNN.jpg`. Quem aprova é o subagente `revisor-quadros` (decisão do Gabriel, 07/12/2026); a thumbnail é entregue junto com o vídeo.

Modelo: `modelos/thumbnail.py` (o uso está no topo do arquivo). Referência: `referencias/3d-remotion.md`, seção 10.

## Como fazer
1. **Ache um frame sem legenda queimada:** meça o branco na faixa da legenda (~64% a 72% da altura) a cada 0,25 s e guarde os intervalos sem fala. Prefira um momento forte: o rosto da ameaça, o dilema, o objeto da contagem.
2. Junte 6 a 8 candidatos numa folha (`qa/thumb-candidatos-epNN.jpg`) e escolha o mais legível no celular, com um rosto grande.
3. Exporte o frame em 1080×1920 (`npx remotion still <Id> qa/thumb-frame.png --frame=<n>` sem as camadas de legenda, ou do vídeo com o ffmpeg).
4. Baixe a fonte condensada e bem grossa (Barlow Condensed ExtraBold, `.ttf`) para `public/fontes/`.
5. Rode: `python3 modelos/thumbnail.py qa/thumb-frame.png public/fontes/BarlowCondensed-ExtraBold.ttf out/thumb-epNN.jpg "PARTE N" "TÍTULO" "LINHA 1" "LINHA 2" "DESTAQUE"`.
   - selo vermelho "PARTE N"; título creme com contorno escuro e brilho; chamada de 2 linhas com o fim (DESTAQUE) em verde-menta;
   - verde-petróleo só nas sombras, mais saturação e contraste, vinheta e grão;
   - ajuste `ZOOM`/`CX0`/`CY0` no script para aproximar no rosto e `SELO_VELHO` para apagar um selo "PARTE N" que já venha no frame (ou `None`).
6. O título e a chamada saem do roteiro: curtos, que despertem a pergunta, sem entregar o final. Nunca copie títulos de outra obra.

Chame o subagente `revisor-quadros` com a thumbnail: legível no celular, sem legenda queimada, selo PARTE N certo, rosto grande, texto sem entregar o final. Corrija até `APROVADO`, copie para `/mnt/project-files/<serie>/` e avise o produtor. Salve a thumbnail no git com `git add -f out/thumb-epNN.jpg` (a pasta `out/` é ignorada) e anote no `docs/estado.md` o quadro e os textos usados: o render no PC (skill `render-pc`) usa os dois. Se o Gabriel pedir ajuste depois, mude só o que foi pedido (frame, texto ou recorte).
