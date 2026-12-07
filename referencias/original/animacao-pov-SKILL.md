---
name: animacao-pov
description: O processo completo para criar séries de animação viral em primeira pessoa (POV), do roteiro ao vídeo pronto, com Remotion, vozes por IA e som sintetizado. Carregue antes de criar, roteirizar, animar, sonorizar, revisar ou renderizar qualquer episódio.
---

# Animação viral em primeira pessoa (POV)

Este é o conjunto de instruções do método. Siga sempre, em todo episódio, sem precisar que eu repita.

## O que é o formato
- **Quem assiste é o protagonista.** A câmera é a cabeça dele. As mãos, os braços e os joelhos aparecem em quadro.
- Os personagens olham direto para a câmera quando falam com você.
- Cada episódio termina com uma **escolha**: o público comenta o que faria e o próximo episódio segue pela opção mais comentada.
- Formato vertical **1080×1920**, **24 quadros por segundo**, de 90 a 115 segundos.

## Organização das pastas
Cada série tem a sua pasta, com estilo próprio:

```
<serie>/
  docs/01-biblia.md        estilo, paleta, elenco, vozes, regras do mundo
  docs/02-roteiro-ep01.md  roteiro em 8 atos
  docs/03-decupagem.md     plano a plano, com tempos
  src/tempos.json          fonte única de tempos (som e imagem leem daqui)
  src/cenas/               um arquivo por plano
  scripts/vozes.py         gera as vozes
  scripts/som.py           ambiente, efeitos, trilha e mixagem
  public/voz/              vozes prontas (nunca gerar de novo)
  qa/                      quadros de revisão
  out/                     vídeos renderizados
```

Antes de tudo, leia o documento de **engenharia reversa** salvo no projeto. Ele traz a fórmula do vídeo de referência.

## A ordem do trabalho
1. **Bíblia da série:** gênero (terror ou suspense de verdade, que dê frio na barriga, mas sem violência explícita: ninguém se machuca na tela), paleta própria, 3 a 4 personagens, cada um com uma cor de roupa fixa e uma voz.
2. **Roteiro em 8 atos** (abaixo).
3. **Decupagem:** cada plano com início, fim, o que se vê, para onde a cabeça olha e quem fala. Grave os tempos em `src/tempos.json`.
4. **Vozes** (ElevenLabs, modelo **Eleven v3**): **um pedido por fala**, um arquivo por fala (`public/voz/<personagem>-<nn>.mp3`). Salve cada voz pronta e nunca gere de novo (o ElevenLabs cobra por caractere).
   - **Voz fixa por personagem**, escolhida na biblioteca do ElevenLabs e anotada na bíblia: `- NOME | nome da voz | voice_id | criativo/natural/robusto` (estabilidade 0,0 / 0,5 / 1,0). Personagens expressivos usam `criativo`. O voice_id vem da biblioteca, nunca da memória.
   - **Emoção em cada fala:** escreva o tom com tags do Eleven v3 no começo ou no meio do texto: `[scared]`, `[whispers]`, `[shouts]`, `[angry]`, `[crying]`, `[sighs]`, `[laughs]`, `[gasps]`. Exclamações ("Oxe!", "Eita!") levam `[shouts]` ou `[excited]` e saem mais altas e fortes que o resto; gere-as como fala à parte se precisar e deixe-as alguns dB acima na mixagem.
   - Iguale o volume de todas as falas (ffmpeg `loudnorm=I=-16:TP=-1.5`) e meça a duração real de cada uma para o `tempos.json`.
   - **O protagonista fala bastante:** reações e pensamentos o vídeo inteiro, nunca mais de ~5 s calado.
5. **Som:** ambiente contínuo que nunca some (silêncio só em tela preta), um efeito em cada ação (um a cada ~3 s) e trilha baixa que cresce no final. O impacto principal (tiro, porta, grito) é o som mais alto do vídeo. A voz sempre pelo menos 6 dB acima do fundo.
6. **Aprovação dos personagens (antes de qualquer quadro):** monte uma **ficha por personagem** (`modelos/fichas.tsx` + `modelos/fichas.mjs`) e envie ao usuário. Só comece os planos depois que ele aprovar.
   - Cada ficha mostra o personagem inteiro **de frente, de lado e de costas**, mais o **rosto de perto** (de frente e de 3/4), com nome, altura em metros, quantas cabeças tem o corpo e as cores do traje em hex.
   - Uma **ficha de escala** com todo o elenco lado a lado, com régua e uma porta de 2,10 m de referência, para conferir os tamanhos entre eles.
   - Se o usuário pedir ajuste, refaça a ficha e envie de novo antes de seguir. Se ele quiser ver em cena antes do episódio inteiro, renderize só os primeiros ~30 s (`--frames=0-719`).
7. **Planos** no Remotion, em 2D ou 3D (pergunte qual antes de começar). No 3D, siga `referencias/3d-remotion.md`: um mundo conectado, uma tabela de passos da câmera, as mãos presas à câmera, a TV como um palco em miniatura atrás do vidro e as luzes de subcenas com alcance limitado.
8. **Revisão por quadros** (abaixo, com `modelos/qa.mjs` e uma folha de contato) e só então o render final, em segundo plano.
9. **Thumbnail** a partir de um frame sem legenda (`modelos/thumbnail.py`).

## Roteiro em 8 atos (cerca de 95 s)
| Ato | Tempo | Função |
|---|---|---|
| 1 Gancho | 0–3 s | rotina e algo impossível já nos 2 primeiros segundos |
| 2 Todo mundo | 3–7 s | a anomalia é coletiva |
| 3 O sinal | 7–10 s | um detalhe íntimo e estranho |
| 4 Ordem | 10–25 s | uma autoridade manda fazer algo; movimento |
| 5 Deslocamento | 25–45 s | ir para outro lugar, perder alguém |
| 6 Espera | 45–55 s | respiro curto |
| 7 Contato de fora | 55–75 s | alguém que você ama diz o contrário |
| 8 Confronto e dilema | 75–90 s | a autoridade bloqueia; a última fala termina em ~89 s |
| Escolha | últimos ~4,7 s | cartão "O QUE VOCÊ FARIA?", duas opções, "Comenta aqui 👇" e, embaixo, em amarelo, o que está em jogo ("Quatro balas.") |

- **Abertura viva (lembrete do usuário, 07/12/2026):** comece com a família ou o grupo numa conversa banal e descontraída, como gente de verdade: interrompem, implicam, têm piadas internas e cada um fala do seu jeito (bordões, manias). O impossível chega até ~25 s. Para segurar quem acabou de chegar, use um flash-forward de ~2 s do clímax ("MEIA HORA ANTES") e sinais estranhos crescendo ao fundo da conversa. As piadas do começo voltam depois como terror.
- Uma virada a cada 10 a 15 segundos.
- Troca de plano a cada 2,5 a 4 s, nunca mais de 7 s no mesmo plano.
- Falas curtas, com até 8 palavras, e no máximo duas por plano.
- As duas opções são ações concretas: uma de ficar ou obedecer (azul) e outra de ir ou arriscar (vermelho).
- Do episódio 2 em diante: etiqueta "PARTE N" no topo, e a história retoma exatamente onde a escolha parou.

## Câmera em primeira pessoa
- Lente grande-angular (olho-de-peixe) na altura do olho, com respiração leve sempre ligada.
- **A câmera vira em vez de cortar.** Dentro do mesmo lugar não há corte: a cabeça gira (0,3 a 0,4 s), sobe, desce e anda.
- **Sem zoom.** Para mostrar algo de perto, a cabeça vira, o personagem chega perto ou a mão traz o objeto até o rosto.
- Corte ou escurecimento só na troca de lugar ou na passagem de tempo.
- Fixe a geografia: quem fica onde, de que lado está a porta e a janela.
- **As mãos fazem as ações:** empurram a porta, pegam o objeto, se erguem no susto. Olhar para baixo mostra o corpo e a roupa.
- **No susto, a câmera recua e cambaleia** e a cabeça vira rápido para a fuga. Um piscar de olhos (escurece e volta) serve para acordar ou desmaiar.
- **Revele em camadas:** o personagem aparece primeiro por uma fresta, vidro ou sombra, e só depois inteiro.
- **Objeto importante vai para o centro** com o fundo escurecido (um bilhete, uma foto), em vez de zoom.
- Opcional: começar pelo clímax (2–3 s), cortar para "X HORAS ANTES" e alcançar essa cena no ato 8.

## Visual
- Acabamento cartoon, em 2D ou 3D. No 3D, cenários e personagens são de fato 3D, sem recortes 2D.
- Cada série tem a sua paleta. A cor do mistério só aparece quando o mistério age.
- Cada plano precisa ser entendido em menos de 1 segundo no celular. Se um objeto vai ser usado, ele aparece antes.

## Sombra, contraste e acabamento (3D)
- **Sombras de verdade:** uma luz principal (spot ou direcional) projeta sombra, e tudo recebe e projeta sombra (`castShadow`/`receiveShadow`). Personagens e móveis deixam sombra no chão e na parede. Sem sombra, a cena parece recortada. Pronto em `modelos/acabamento.tsx` (`Luz`, `Sombras`).
- **Três luzes:** principal quente de um lado, preenchimento fraco e frio (hemisférica) e uma luz de contorno por trás que separa o personagem do fundo. Luz ambiente baixa (0,1 a 0,2).
- **Sombreamento toon em degraus:** material toon com o mapa de gradiente `GRAD` (4 tons: sombra, meio-tom, luz, brilho), para o volume aparecer. Sem brilho emissivo em pele, roupa ou cabelo; só luzes, telas e olhos mágicos brilham.
- **Contorno escuro** fino em volta dos personagens (casca invertida, `useContorno`), para ler no celular. Boca, bochechas e olhos que brilham ficam sem contorno.
- **Cor saturada e sem lavar:** desligue o tone mapping que dessatura (`<ThreeCanvas flat shadows>`) e controle a exposição pela intensidade das luzes.
- **Proporção definida na bíblia:** a altura de cada um em metros e quantas cabeças tem o corpo (adulto ~1:5, criança ~1:3,5, boneco ~1:2,8). O corpo sai da altura e do tamanho da cabeça; a ameaça é maior que a porta só se a bíblia disser.
- **Corpo com forma:** tronco torneado (`torno`: cintura, barriga, peito e ombro), nunca cilindro de lata; detalhes do traje presos à curva do corpo (cinto, faixa, botões seguem a barriga).
- **Trajes detalhados:** costura, gola, botões, cinto e fivela, punho, barra, estampa ou textura de tecido desenhada em canvas (veludo com dobras, tricô, feltro, jeans, pelo), sapato com sola, mãos com polegar. O rosto tem íris, pupila, brilho no olho, pálpebra, sobrancelha, orelha e boca com lábio.
- **Cenário com textura e desgaste:** rodapé, batente de porta, moldura de janela, cortina, tomada com fio, quadro torto, abajur, tapete. Paredes e chão nunca de cor lisa.

## Riqueza de detalhes (o que faz parecer caro)
- **Placa em tudo:** cada porta e cada lugar tem nome escrito (ESCADA B, FARMÁCIA, SAÍDA ↓). As placas contam onde estamos e fixam a geografia.
- **Bagunça com sentido:** objetos fora do lugar que contam o que aconteceu (papéis espalhados, cadeira tombada, trilha que leva a algum lugar). Nada de cenário limpo e vazio.
- **Sinais antes da ameaça:** sombras na parede, barulho atrás da porta, rastro no chão. A ameaça é sentida antes de ser vista.
- **Detalhe no corpo do POV:** pulseira, relógio, curativo, roupa que muda com a história.
- **Um objeto vira contagem:** balas, bateria, horas. Ele aparece, é contado em voz alta e volta a ser contado quando diminui.
- **Personagens vivos:** a boca só se mexe em quem fala; a expressão e a pose mudam a cada fala (braços erguidos, apontar, virar de lado).
- **Luz conta o clima:** cenário de cor fria e apagada; quem está vivo tem cor quente; a ameaça é escura e sem cor.
- **Bíblia caprichada (lembrete do usuário):** descreva o cenário objeto por objeto, o "mundo" do vilão (o lugar dele, as regras, os sons), a aparência e a **atuação** do vilão (como se move, bordões, mudanças bruscas de tom, como interage com o espaço) e o **tom de voz** de cada personagem, com as tags do ElevenLabs que ele usa.
- Exemplo completo: `referencias/referencia-hospital.md`.

## Legendas (etiqueta com o nome + fala na cor do personagem)
- **Etiqueta** com o nome de quem fala, em CAIXA ALTA, negrito e letras espaçadas, num retângulo de cantos arredondados **preenchido com a cor do personagem**, com a letra escura (#1E2A30).
- **A fala logo abaixo**, alinhada à esquerda com a etiqueta, em negrito, **na mesma cor do personagem**, com contorno escuro fino e sombra suave. Sem caixa ou tarja atrás. Sem itálico.
- **Cores:** o protagonista é sempre **branco (#FFFFFF)**. Cada outro personagem tem uma cor clara e suave, legível no escuro (ex.: verde-menta #8FD5C9, rosa #F2A7C3, amarelo #F5D76E, azul-claro #9CC8F5), anotada na bíblia da série.
- **Posição:** bloco centralizado na horizontal, etiqueta em ~66% da altura e fala em ~69%: abaixo do rosto de quem fala, acima das mãos.
- **Tamanho em 1080×1920:** fala ~44 px (até ~85% da largura), etiqueta ~26 px.
- **Uma linha só.** Frase longa vira pedaços de 2 a 6 palavras, trocados no ritmo da fala.
- **Entra e sai seco**, sem animação, junto com a voz. A etiqueta aparece em toda fala. Nunca atravessa um corte.

## Revisão antes de entregar
Gere imagens de cada plano: no começo, no meio de cada fala e em cada impacto. Confira:
1. Dá para entender o plano olhando só um quadro?
2. A legenda diz exatamente o que foi falado, com a etiqueta do nome certo e na cor de quem fala?
3. A boca só se mexe em quem está falando?
4. Roupas, lugares e objetos continuam iguais de um plano para o outro?
5. O impacto da imagem cai junto com o impacto do som?
6. O cartão de escolha está legível, com duas opções claras?
7. O arquivo saiu em 1080×1920, 24 fps, com áudio e na duração certa?

Corrija o que não estiver claro e só então entregue.

## Regras gerais
- Inspire-se em referências, mas **nunca copie** história, personagens, nomes, falas ou arte de outra obra.
- Ao continuar uma série, reaproveite os cenários e os personagens: o mundo cresce, não troca.
- Guarde as conversas e as decisões importantes na pasta do projeto, para não perder o contexto.
- Chaves de API ficam só no arquivo `.env` (`ELEVENLABS_API_KEY`), nunca dentro do código nem em mensagens.

## Arquivos de apoio (nesta pasta)
- `referencias/regras-do-projeto.md`: a fórmula completa e as decisões do usuário (legendas, som, vozes, cartão, "PARTE N" desde o ep. 1). Leia junto com esta skill; se discordarem, vale a skill, exceto nas decisões marcadas como do usuário.
- `referencias/engenharia-reversa.md`: a análise do vídeo de referência. Use só a estrutura; nunca copie história, nomes ou falas.
- `referencias/3d-remotion.md`: como montar em 3D no Remotion (projeto, mundo, personagens, câmera, TV dentro da TV, conferência, som sintetizado e thumbnail).
- `modelos/`: `remotion.config.ts`, `pecas.tsx` (peças 3D, gradiente toon `GRAD` e texturas em canvas), `acabamento.tsx` (luz com sombra, sombras na cena, contorno, texturas de tecido com cache, tronco torneado), `fichas.tsx` + `fichas.mjs` (fichas de aprovação e escala do elenco), `qa.mjs` (quadros de conferência) e `thumbnail.py` (thumbnail no modelo da casa).
- `referencias/referencia-hospital.md`: a 2ª referência. Ela define a legenda (etiqueta + cor) e mostra a riqueza de detalhes: ambientação, câmera, som e objetos. Use só a forma; nunca copie história, nomes ou falas.
