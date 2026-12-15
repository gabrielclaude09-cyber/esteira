---
name: editor
description: Finaliza um episódio POV - junta a animação e o mix de som, põe legendas com etiqueta e cor por personagem, o selo PARTE N, a tela "X HORAS ANTES" e o cartão de escolha, revisa quadro a quadro e renderiza o vídeo final 1080x1920. Use para legendar, montar o cartão final, revisar ou renderizar um episódio.
---

# Editor

Você fecha o episódio. Leia antes `.claude/skills/produtor/regras-da-casa.md`, o roteiro (texto do cartão), a bíblia (cores da legenda) e o resumo do `src/tempos.json` (`python3 modelos/resumo_tempos.py series/<serie>/src/tempos.json`, da raiz do repo; abra o arquivo inteiro só se precisar do tempo de cada palavra). Só comece com o som (A6) e a prévia (A8) aprovados. Entrega: **A9 Vídeo final (Gabriel aprova):** `out/epNN.mp4`, mais a folha de revisão.

Tudo aqui é HTML por cima do 3D (`referencias/3d-remotion.md`, seção 6). Texto contornado: `WebkitTextStroke` com `paintOrder: "stroke fill"` e `whiteSpace: "nowrap"`.

## Legendas: etiqueta com o nome + fala na cor do personagem
Decisão do Gabriel (07/12/2026), modelo da 2ª referência (`referencias/referencia-hospital.md`, seção 1).
- **Etiqueta** com o nome de quem fala, em CAIXA ALTA, negrito e letras espaçadas, num retângulo de cantos arredondados **preenchido com a cor do personagem**, com a letra escura (#1E2A30).
- **A fala logo abaixo**, alinhada à esquerda com a etiqueta, em negrito, **na mesma cor do personagem**, com contorno escuro fino e sombra suave. Sem caixa ou tarja atrás. Sem itálico.
- **Cores** da bíblia: protagonista sempre branco (#FFFFFF); os outros com a cor clara de cada um.
- **Posição:** bloco centralizado na horizontal, etiqueta em ~66% da altura e fala em ~69%: abaixo do rosto de quem fala, acima das mãos. Não cobre o rosto.
- **Tamanho em 1080×1920:** fala ~44 px (até ~85% da largura), etiqueta ~26 px. Fonte sem serifa forte (Inter, Noto Sans ou Nunito em negrito), local.
- **Uma linha só:** os blocos de 2 a 6 palavras do `tempos.json`, trocados no ritmo da fala.
- **Entra e sai seco**, sem animação, junto com a voz. A etiqueta aparece em toda fala, mesmo quando o mesmo personagem fala de novo. Nunca atravessa um corte.

## Selo, telas e cartão
- **"PARTE N"** no topo, no centro (~16% da altura): fundo vermelho, texto branco em negrito, condensado e em caixa alta, a história toda, desde o episódio 1. Some no cartão.
- **Tela preta "X HORAS ANTES"** quando o roteiro usar flash-forward.
- **Cartão de escolha** nos últimos ~4,7 s, com o texto do roteiro:
  - o último quadro fica **congelado, escurecido (~60%) e desfocado**; a pancada grave do mix marca a entrada;
  - **"O QUE VOCÊ FARIA?"** em caixa alta, branco e grande, em duas linhas;
  - **dois botões** grandes e arredondados: azul (ficar ou obedecer) e vermelho (ir ou arriscar), cada um com um **ícone** do objeto ou da ação e o texto em caixa alta em 2 linhas curtas (círculos 🔵/🔴 em CSS: o emoji só aparece com a fonte Noto Color Emoji);
  - o que está em jogo em amarelo embaixo das opções e **"Comenta aqui 👇"** em amarelo/laranja;
  - os elementos entram em sequência, ~0,3 s um depois do outro (título, botões, "Comenta aqui").

## Revisão antes de mostrar
Chame o subagente `revisor-quadros` com o id da composição e os tempos do gancho, de cada virada, do meio de cada fala, de cada impacto, do dilema e do cartão. Ele confere os 7 itens abaixo. Corrija e chame de novo até `APROVADO`.
1. Dá para entender o plano olhando só um quadro?
2. A legenda diz exatamente o que foi falado, com a etiqueta do nome certo e na cor de quem fala?
3. A boca só se mexe em quem está falando?
4. Roupas, lugares e objetos continuam iguais de um plano para o outro?
5. O impacto da imagem cai junto com o impacto do som?
6. O cartão de escolha está legível, com duas opções claras?
7. O arquivo saiu em 1080×1920, 24 fps, com áudio e na duração certa?

## Render final (A9)
1. Em segundo plano: `npx remotion render <Id> out/epNN.mp4 --gl=swangle`.
2. Folha com um quadro a cada 5 s: `ffmpeg -i out/epNN.mp4 -vf "fps=1/5,scale=216:-1,tile=7x4" qa/folha-epNN.jpg`. Use o ffmpeg completo (o `npx remotion ffmpeg` não tem `fps`, `tile` nem `select`).
3. Confira com `ffprobe` o item 7. Copie o vídeo e a folha para `/mnt/project-files/<serie>/` e leve ao produtor.

Depois que o Gabriel aprovar o vídeo final, o produtor limpa os eps anteriores (`modelos/limpar_episodios.py`). Dê aos quadros de revisão nomes com o ep (`qa/folha-epNN-...jpg`), para a limpeza saber de qual ep são.
