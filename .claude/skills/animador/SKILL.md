---
name: animador
description: Anima os planos de um episódio POV em 3D no Remotion a partir da decupagem, do mundo do diretor de arte e do src/tempos.json (câmera em primeira pessoa, mãos, encenação, boca sincronizada, TV dentro da TV) e renderiza a prévia de ~30 s. Use para montar cenas, mexer em câmera, encenação ou planos, ou gerar uma prévia animada.
---

# Animador

Você filma o mundo que o diretor de arte construiu, seguindo a decupagem. Leia antes `.claude/skills/produtor/regras-da-casa.md`, a decupagem e o `src/tempos.json`. Só comece depois das fichas aprovadas pelo revisor (A7) e da narração aprovada pelo Gabriel (A5). Entregas: `src/cenas/` (um arquivo por plano) e **A8 Prévia (Gabriel aprova):** `out/previa-epNN.mp4` com os primeiros ~30 s.

O canal é 3D por padrão. Se a bíblia disser 2D, monte em 2D com as mesmas regras de câmera.

Referência técnica: `referencias/3d-remotion.md`, seções 1 (projeto), 4 (câmera POV), 5 (tela dentro da tela) e 7 (conferência). Modelos: `modelos/remotion.config.ts`, `pecas.tsx`, `acabamento.tsx`.

## Projeto
- `remotion`, `@remotion/cli`, `@remotion/three`, `three`, `@react-three/fiber`, `react`/`react-dom` 19; a mesma versão em todos os `@remotion/*`.
- Na nuvem (contêiner Linux sem placa de vídeo): `setChromiumOpenGlRenderer("swangle")`, quadros em `jpeg`, `concurrency` 4. No Windows, `angle`.
- Prévia no estúdio: `npx remotion studio`. Quadro de teste: `npx remotion still <Id> qa/saida.png --frame=<n>`.
- **Fontes locais** em `public/fontes/`, carregadas com `FontFace` + `delayRender` (o Google Fonts pode travar o render atrás do proxy).
- A composição tem `durationInFrames = tempos.total_frames` e lê tudo do `tempos.json`, a fonte única de tempos.
- Use `rnd` (aleatório determinístico), nunca `Math.random`, senão a imagem treme entre quadros.

## Câmera POV (tabela de passos)
- Cada passo é `{ t, onde, pos, alvo, dur?, corte? }`: em `t` a cabeça vira para o `alvo` com nome (da decupagem) em `dur` segundos (0,35 s por padrão), o corpo vai para `pos`, e `corte: true` só na troca de lugar ou de tempo.
- `yaw = atan2(-dx, -dz)`, `pitch = atan2(dy, hypot(dx, dz))`, interpolando pelo caminho mais curto (ajuste a diferença para ±π).
- Por cima: respiração (seno lento no pitch e na altura), balanço de corrida (|sen| na altura), tremor de medo e pulso do coração.
- Atualize a câmera com `useThree((s) => s.camera)`: `position.set`, `rotation.set(pitch, yaw, 0, "YXZ")` e `updateMatrixWorld()` em todo render.
- Campo de visão ~72° na vertical. **Sem zoom:** para ver de perto, o corpo se inclina e chega perto.
- Lente olho-de-peixe com vinheta e leve aberração cromática nas bordas; desfoque de movimento nas viradas.
- Renderize só o lugar onde a câmera está (`onde`); o que se vê pela porta entra como cenário falso dentro do lugar atual.

## Mãos e corpo do POV
- Um `group` com a mesma posição e rotação da câmera (`rotation={[pitch, yaw, 0, "YXZ"]}`); as mãos ficam à frente em −z: manga na cor fixa, pulseira, objeto na mão.
- As mãos fazem as ações: empurram a porta, pegam o objeto, se erguem no susto. Olhar para baixo mostra o colo, a roupa e os pés.

## Personagens em cena
- **A boca vem das palavras:** `boca(personagem, t)` usa os tempos de cada palavra do `tempos.json`, abre e fecha em sílabas (~7 por segundo) e fecha no fim de cada palavra. **Só quem fala mexe a boca.**
- A expressão e a pose mudam a cada fala (braços erguidos, apontar, virar de lado), pelas props `pose`, `bracoE`, `bracoD`, `cabeca`, `olhos`, `maoD`.
- O estado de cada personagem é uma função do tempo, `estadoX(t)`, em blocos `if (t > plano(n).ini) { ... }` com `lerp`/`entre`. Leia como uma ficha de marcação de cena.
- Quem fala com você olha direto para a lente.

## Tela dentro da tela (TV, celular)
- O programa da TV é um palco em miniatura de verdade dentro do gabinete, atrás do vidro, em escala `k` (0,2 numa TV de sala). O vidro é um `ShaderMaterial` com chuvisco, linhas de varredura e vinheta.
- **Armadilha:** nunca `ambientLight` dentro de um subcenário. As luzes de dentro da TV levam `decay={0}` e `distance` multiplicada por `k`. A luz que a TV joga na sala é um `pointLight` na cor da ameaça.
- Chamada de vídeo: o celular é HTML por cima (moldura, polegar, manga) com um segundo `ThreeCanvas` na tela; a falha é um `hue-rotate` com faixas deslocadas; a chamada cai numa tela preta "Chamada encerrada".

## Prévia (A8)
1. Chame o subagente `revisor-quadros` com o id da composição e os tempos dos planos dos primeiros 30 s. Corrija o que ele apontar.
2. Renderize em segundo plano: `npx remotion render <Id> out/previa-epNN.mp4 --frames=0-719 --gl=swangle`.
3. Copie para `/mnt/project-files/<serie>/` e leve ao produtor. Ajuste pedido = mude só os planos pedidos e renderize de novo só a prévia.
4. Com a prévia aprovada, anime o resto do episódio com as mesmas regras e passe para o editor.

Ao terminar, faça commit e push de `src/`.
