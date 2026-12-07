# Montagem em 3D no Remotion: o que funciona

Aprendido montando um episódio inteiro (140 s, 55 planos). Vale para qualquer série em 3D.

## 1. Projeto
- Pacotes: `remotion`, `@remotion/cli`, `@remotion/three`, `three`, `@react-three/fiber`, `react`/`react-dom` 19. Use a mesma versão em todos os pacotes `@remotion/*`.
- `remotion.config.ts`: veja `modelos/remotion.config.ts`.
  - Em contêiner Linux sem placa de vídeo, use `setChromiumOpenGlRenderer("swangle")`, que é WebGL por software. No Windows, use `angle`.
  - Use quadros em `jpeg` e `concurrency` 4.
- **Fontes locais.** O navegador do render pode não alcançar o Google Fonts (erro de certificado atrás de proxy), e o `loadFont` trava o render por timeout. Baixe os `.woff2` para `public/fontes/` e carregue assim:
  ```ts
  const espera = delayRender("fonte");
  new FontFace("Nunito", `url(${staticFile("fontes/nunito-latin.woff2")})`, { weight: "200 1000" })
    .load().then((f) => { document.fonts.add(f); continueRender(espera); }, () => continueRender(espera));
  ```
- A composição tem `durationInFrames = tempos.total_frames` e lê tudo do `tempos.json`, que é a fonte única de tempos.

## 2. O mundo
- **Um mundo 3D conectado por série.** Por exemplo, sala → corredor → cozinha num só sistema de coordenadas. A câmera anda e vira lá dentro, e a geografia nunca se contradiz.
- Desenhe o mapa antes: a medida de cada cômodo, onde fica a porta, onde fica a TV e onde o POV senta. Combine uma convenção e anote, por exemplo: yaw positivo = esquerda; 0 = olhando para −z.
- Renderize só o lugar onde a câmera está (`onde = "sala" | "cozinha"`). O que se vê pela porta (o fim do corredor) entra como um cenário falso dentro do lugar atual.
- **Peças prontas** (`modelos/pecas.tsx`):
  - `Caixa`, `Cil` e `Bola`, com material toon em 4 degraus (`GRAD`);
  - `useCanvas` e `usePlaca`, para placas, papel de parede, fotos e telas, todos desenhados em canvas;
  - `Quadro`, um plano texturizado;
  - `rnd`, um aleatório determinístico. Usar `Math.random` faz a imagem tremer entre quadros.
- Use material toon com `GRAD` e **sombra projetada** (`modelos/acabamento.tsx`). A luz conta o clima:
  - `<ThreeCanvas shadows flat>` (sombras ligadas e sem tone mapping, que lava a cor);
  - uma luz principal com sombra (`<Luz>`: o lustre, o abajur, a lua pela janela), spot sem queda (`decay={0}`) para a exposição ser previsível;
  - preenchimento hemisférico e uma luz de contorno por trás; luz ambiente entre 0,1 e 0,2;
  - `<Sombras />` dentro do canvas faz tudo projetar e receber sombra;
  - a cor da ameaça invadindo a cena. Depois que a luz cai, a luz principal vira a lua (fria, mais fraca).

## 3. Personagens
- Um componente `Personagem` serve para todos. Ele é montado com formas simples: tronco torneado (`torno`), cabeça com orelhas, olhos com íris, pupila, brilho e pálpebra, coxa e canela com joelho, braço com cotovelo, mão com polegar e sapato com sola.
- Uma tabela `VISUAL[tipo]` define **altura em metros**, raio da cabeça, largura, pele e íris; o corpo sai daí: `k = (altura − 2·raio) / 1,48`. Uma tabela `PERFIL[tipo]` dá o formato do tronco (cintura, barriga, peito, ombro).
- O traje é desenhado peça por peça (gola, botões, cinto e fivela, punhos, barra, saia, xale com franja) e preso à curva do corpo com `raio(tipo, y)`. Os tecidos vêm de texturas em canvas com cache (`tex`): veludo com dobras, pelo, tricô, feltro, jeans, estampa.
- `useContorno` coloca contorno escuro e sombra em cada malha do personagem; marque `userData={{ sem: true }}` no que não leva contorno (boca, bochecha, olho que brilha).
- Antes dos planos, gere as **fichas** (`modelos/fichas.tsx`, composição `Fichas`, 1920×1080: frente, lado, costas, rosto de frente e 3/4, e a escala com porta de 2,10 m) e espere a aprovação.
- As props controlam o personagem: `pose` (em pé, sentado, ajoelhado, agachado), `bracoE` e `bracoD` (frente e abertura em radianos), `cabeca` (rotação), `olhos` (normal, vidrado, fechado, arregalado), `pb` (preto e branco), `maoD` (objeto na mão) e `escala`.
- **A boca vem das palavras.** `boca(personagem, t)` usa os tempos de cada palavra do `tempos.json`: abre e fecha em sílabas, cerca de 7 por segundo, e fecha no fim de cada palavra. Só quem fala mexe a boca.
- O estado de cada personagem é uma função do tempo, `estadoX(t)`, escrita em blocos `if (t > plano(n).ini) { ... }` com `lerp`/`entre` para andar e virar. Leia como uma ficha de marcação de cena.

## 4. Câmera POV (tabela de passos)
- Cada passo é `{ t, onde, pos, alvo, dur?, corte? }`:
  - em `t`, a cabeça começa a virar para `alvo` (um ponto 3D com nome) e leva `dur` segundos, 0,35 s por padrão;
  - o corpo vai para `pos` no mesmo tempo;
  - `corte: true` muda sem transição, e só se usa ao trocar de lugar ou de tempo.
- O yaw e o pitch saem do alvo: `yaw = atan2(-dx, -dz)`, `pitch = atan2(dy, hypot(dx, dz))`. Interpole pelo caminho mais curto (ajuste a diferença para ±π).
- Por cima da interpolação entram:
  - a respiração (seno lento no pitch e na altura);
  - o balanço de corrida (|sen| na altura);
  - o tremor de medo;
  - o pulso do coração.
- **Mãos do POV:** um `group` com a mesma posição e rotação da câmera, `rotation={[pitch, yaw, 0, "YXZ"]}`. As mãos ficam em coordenadas de câmera, à frente em −z: manga na cor fixa, pulseira, objeto na mão.
- Para atualizar a câmera, chame `useThree((s) => s.camera)` e em todo render faça `position.set`, `rotation.set(pitch, yaw, 0, "YXZ")` e `updateMatrixWorld()`.
- O campo de visão é de cerca de 72° na vertical. Em 9:16 isso dá cerca de 46° na horizontal, então o que está longe fica pequeno.
  - **Para mostrar uma tela de perto, o corpo se inclina e chega perto.** Nunca use zoom.
  - **Distâncias mínimas:** um personagem a menos de ~1,2 m da câmera vira um borrão de corpo, e um objeto grande logo abaixo do olho vira uma mancha. Teste com quadros.

## 5. Tela dentro da tela (TV, monitor)
- O programa que passa na TV é um **palco em miniatura de verdade dentro do gabinete**, atrás do vidro, montado em escala `k` (0,2 numa TV de sala). Assim a mesma transmissão aparece em todas as TVs, cada uma com a sua escala.
- O vidro é um `ShaderMaterial`:
  - chuvisco de ruído;
  - linhas de varredura;
  - vinheta;
  - opcional: uma imagem que se forma no chuvisco.
- Para o rosto chegar no vidro, aproxime e aumente o personagem. Deixe ele atrás da frente do móvel para as pernas sumirem.
- **Armadilha das luzes:** nunca use `ambientLight` dentro de um subcenário, porque ele ilumina o mundo inteiro. As luzes de dentro da TV levam `decay={0}` e `distance` multiplicada por `k`. Sem isso, a casa fica estourada de branco.
- A luz que a TV joga na sala é um `pointLight` na frente da tela, na cor da ameaça.
- **Chamada de vídeo no celular:** o celular é HTML por cima (moldura, polegar, manga) com um segundo `ThreeCanvas` dentro da tela. A falha é um `hue-rotate` com faixas deslocadas. A chamada cai numa tela preta escrita "Chamada encerrada".

## 6. Por cima do 3D (HTML)
- Legenda (etiqueta e fala), selo "PARTE N", tela preta com "X HORAS ANTES" e cartão de escolha.
- O texto contornado usa `WebkitTextStroke` com `paintOrder: "stroke fill"` e `whiteSpace: "nowrap"`.
- No cartão, as opções 🔵/🔴 podem ser círculos em CSS. O emoji só aparece se a fonte Noto Color Emoji estiver instalada.

## 7. Conferência por quadros
- `modelos/qa.mjs` empacota uma vez e gera vários quadros em escala 0,5: `node scripts/qa.mjs 4.5 40 132`.
- Junte os quadros numa folha de contato com o PIL e olhe tudo de uma vez.
- Confira em toda folha:
  - se o rosto cabe no quadro;
  - se a TV está legível;
  - se há borrão de objeto colado na câmera;
  - se as luzes estão vazando;
  - se a legenda está sobre o rosto.
- Depois do render, faça uma folha com um quadro a cada 5 s (`ffmpeg -vf "fps=1/5,scale=216:-1,tile=7x4"`).
- Rode o render inteiro em segundo plano: `npx remotion render <Id> out/ep.mp4 --gl=swangle`.

## 8. Tempo e vozes
- Fique na duração pedida acelerando as vozes (`atempo=1.1`), escolhendo o take falado mais curto e cortando falas dispensáveis.
- Um script (`montar_tempos.py`) monta a sequência de falas e pausas e grava:
  - o início e o fim de cada fala e de cada palavra;
  - as legendas, em blocos de 2 a 6 palavras quebrados na pontuação;
  - os planos.
  
  O script termina com `assert total < limite`.
- `-ss corte_ini` no ffmpeg pula o silêncio e as tags do começo do arquivo. Depois disso, o áudio decodificado começa exatamente em `audio_ini`.

## 9. Som sintetizado (sem créditos)
- Com numpy apenas (o scipy pode não estar instalado). O passa-baixa é um filtro de 1 polo por convolução FFT.
- **Ambiente:** chuva com gotas, chiado da TV, tique-taque, trovão, zumbido de geladeira.
- **Efeitos:** buzina (onda quadrada com vibrato), estalo, rufar, aplauso (ruído com batidas, ou no ritmo), whoosh de sucção, passos, vibração do celular, bipe de chamada encerrada, coração.
- **Música:** jingle de notas quadradas (e a versão lenta e desafinada para o terror), uma melodia de gaita (palheta com harmônicos e trêmolo) e um drone menor que cresce.
- **Mixagem:**
  - o fundo abaixa 8 dB sob a voz, com rampa de 80 ms;
  - o impacto principal fica num canal à parte, que não abaixa, e é o pico do episódio;
  - no fim, o script faz `assert` de que o impacto é o maior pico e de que a voz está pelo menos 6 dB acima do fundo;
  - resultado bom: cerca de -17 LUFS, pico em -1 dBFS e voz uns 14 dB acima do fundo.
- A voz pelo telefone passa por um passa-banda de 300 a 3.400 Hz. Uma voz que ecoa pelo corredor ganha uma cópia atrasada em 180 ms.

## 10. Thumbnail
- Use um frame **sem legenda queimada**. Para achar um, meça o branco na faixa da legenda a cada 0,25 s e confira as candidatas numa folha.
- `modelos/thumbnail.py` faz o modelo da casa:
  - selo vermelho "PARTE N";
  - título creme com contorno escuro e brilho;
  - chamada de 2 linhas com o fim em verde-menta;
  - verde-petróleo só nas sombras, mais saturação e contraste para as cores do personagem voltarem, vinheta e grão.
- O script também apaga um selo antigo do frame e aproxima no rosto.
- A fonte é condensada e bem grossa (Barlow Condensed ExtraBold).
