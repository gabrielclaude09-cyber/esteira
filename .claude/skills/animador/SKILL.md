---
name: animador
description: Anima os planos de um episódio POV em 3D no Remotion a partir da decupagem, do mundo do diretor de arte e do src/tempos.json (câmera em primeira pessoa, mãos, encenação, boca sincronizada, TV dentro da TV) e renderiza a prévia de ~30 s. Use para montar cenas, mexer em câmera, encenação ou planos, ou gerar uma prévia animada.
---

# Animador

Você filma o mundo que o diretor de arte construiu, seguindo a decupagem. Leia antes `.claude/skills/produtor/regras-da-casa.md`, a decupagem e o resumo do `src/tempos.json` (`python3 modelos/resumo_tempos.py series/<serie>/src/tempos.json`, da raiz do repo; abra o arquivo inteiro só se precisar do tempo de cada palavra). Só comece depois das fichas aprovadas pelo revisor (A7) e da narração aprovada pelo Gabriel (A5). Entregas: `src/cenas/` (um arquivo por plano) e **A8 Prévia (Gabriel aprova):** `out/previa-epNN.mp4` com os primeiros ~30 s.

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

## Lição do ep02 de As Duas Cidades (Gabriel reprovou o render, 09/12/2026)
- **Nada de "cortes do nada":** não escureça a tela para pular um trecho (dez degraus, um andar, a chegada). Mostre o caminho: uma subida ou corrida acelerada à vista, de frente para onde ele vai. Quem precisa mudar de lugar sem ser visto (o vilão) muda enquanto a câmera olha para o outro lado.
- **Ao chegar num lugar novo, mostre o lugar antes do rosto:** um plano aberto de 2–3 s (a cabeça varre devagar da esquerda para a direita) e só depois o personagem, a 2,5–3 m. Nada de rosto colado na lente.
- **Figurantes parados ficam parados:** braço balançando à toa parece defeito. Se mexer, que seja de propósito (um tique seco, uma virada de cabeça).
- Mudança de luz ou névoa entre lugares vai aos poucos (misture as duas pelo caminho), nunca de um quadro para o outro.

## Ângulos e enquadramentos extras (opção, decisão do Gabriel 09/12/2026)
Use quando a cena pedir; não são obrigatórios em todo episódio. Já a densidade do lugar é obrigatória: no mínimo 20 elementos (pessoas ou objetos) por lugar, como constrói o diretor de arte. Se o enquadramento esconder quase tudo, ajuste a câmera para o lugar aparecer cheio.
- **Debruçar e olhar de cima para dentro:** pela janela de um carro, por cima de um balcão, para dentro de uma caixa ou de um buraco. A câmera chega perto do vão, desce ~30° e a lanterna na mão (`spotLight` preso ao grupo da câmera) varre o que tem dentro. Confira se o teto ou a borda não tampam a lente (exemplo em `referencias/exemplos/rua-densa/`, quadro 2).
- **Olhar para cima:** no chão da rua, a cabeça sobe e mostra fachadas, fios, poste com halo e céu. Bom para mostrar o tamanho do lugar.
- **Dentro de veículo:** as duas mãos no volante, painel com dados do mundo (relógio, temperatura, rádio), teto curvo pela lente, a rua passando pelo para-brisa.
- **Quadro em camadas (sempre que der):** posicione a câmera para ter algo perto da lente (porta, painel, batente), o personagem no meio e o fundo até o horizonte (ver diretor-de-arte, "Cenário cheio").

## Mãos e corpo do POV
- Um `group` com a mesma posição e rotação da câmera (`rotation={[pitch, yaw, 0, "YXZ"]}`); as mãos ficam à frente em −z: manga na cor fixa, pulseira, objeto na mão.
- As mãos fazem as ações: empurram a porta, pegam o objeto, se erguem no susto. Olhar para baixo mostra o colo, a roupa e os pés.
- **Cuidado com as mãos (pedido do Gabriel, 08/12/2026, depois da prévia do ep01 de Show de Calouros):**
  - Mão sempre com **palma, quatro dedos com ponta redonda e polegar**; nunca uma bola só. Use a `Mao` do `Personagem.tsx` (personagens) e o `BracoPOV` (POV), que já fazem isso.
  - **Ombro do POV fora do quadro** (coordenadas de câmera: x ±0,3, y −0,48, z −0,1). Ombro perto da lente vira um cone gigante de manga.
  - **Mão a 0,35–0,45 m da lente e com y entre −0,1 e −0,3.** Abaixo de −0,31 ela sai do quadro e só aparece o punho.
  - **Diga para onde os dedos apontam** (`dedos` no `BracoPOV`): para cima no susto e na frente do rosto, para baixo nos joelhos, para a frente ao segurar. Se não, a mão continua a linha do braço e some atrás do punho.
  - A pulseira fica no punho, não solta na frente da mão. O objeto na mão (pote, celular, controle) não cobre o rosto de quem fala.
  - **Confira toda pose de mão num quadro de teste** antes de renderizar: as duas mãos, os dedos e o objeto.
- **Câmera perto de porta:** confira se a folha aberta não fica na frente da lente (no ep01, o quadro inteiro ficou marrom). Abra a porta contra a parede (`porta` da `Sala`) quando a câmera passa por ela.

- **Objeto na mão tem uso** (pedido do Gabriel depois do ep01 de Quem Matou Moisés, 10/12/2026): se a mão pega algo, ela usa (o latão sobe até a boca e ele bebe). Não ponha um segundo objeto na outra mão só para preencher o quadro.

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
