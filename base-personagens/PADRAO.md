# Padrão dos personagens (base fixa)

Decisão do Gabriel (10/12/2026): personagens fixos, como os cenários, para não criar do zero a cada episódio.
Este é o padrão tirado das bíblias e do código das séries em uso (Noite Feliz e As Duas Cidades, mais o que veio do Show de Calouros).

## Como funciona

O personagem tem duas partes, igual ao cenário:

1. **O corpo (fixo, nunca muda):** um dos arquétipos abaixo. Altura, cabeça, tronco, rosto, mãos, olhos, poses e o braço do POV já vêm prontos e travados.
2. **A camada da série (muda):** roupa e cores, estampa, cabelo, acessórios, olhos especiais, estado (molhado, sujo, machucado sem sangue) e a voz.

Uma série nova só escolhe o arquétipo e preenche a camada. A ficha sai na hora, sem desenhar o corpo de novo.
Os arquétipos repetem de série em série: o protagonista de 16 anos, a criança de 7, a mãe, o pai, a vó, o vilão gentil e o coro.

## Os arquétipos (corpo travado)

Medidas em metros. `rc` = raio da cabeça. O resto do corpo sai da altura e do `rc` (perna 0,78k, tronco 0,64k, k = (altura − 2·rc) / 1,48).

| Arquétipo | Altura | rc | Rosto (largura, altura, fundura) · olho · cílios | Usado em |
|---|---|---|---|---|
| **protagonista** (rapaz de 16, é "você" no POV) | 1,68 a 1,70 | 0,18 | 1 · 1,02 · 0,96 · olho 1 · sobrancelha de medo (ponta de dentro levantada) | Léo, Davi, Dudu |
| **crianca** (7 anos) | 1,15 a 1,22 | 0,17 | 1,06 · 1,0 · 1,0 · olho grande 1,25 | Nina, Bento, Bia |
| **mae** | 1,62 a 1,64 | 0,162 | 0,94 · 1,06 · 0,95 · olho 0,95 · cílios | Sandra, Sônia, mãe do Dudu |
| **pai** (e "morador" adulto) | 1,72 a 1,78 | 0,176 | 1,06 · 1,0 · 0,98 · olho 0,85 · sobrancelha grossa | Marcos, pai do Dudu, morador |
| **vo** (senhora) | 1,56 | 0,165 | 1,0 · 1,02 · 0,96 · olho 0,85 | Vó Cida, vó do Dudu |
| **vo_homem** (senhor) | 1,66 | 0,172 | igual ao pai, olho 0,8, corpo mais curvado | (reserva) |
| **moradora** (adulta jovem) | 1,60 | 0,162 | 0,95 · 1,04 · 0,95 · cílios | moradora da Cidade de Cima |
| **gentil** (o vilão humano que sorri) | 1,80 | 0,178 | 1,02 · 1,04 · 0,98 · olho 0,85 · nunca pisca | Prefeito Otávio, Tio do Show |
| **gigante** (a ameaça alta demais, passa abaixado na porta) | 2,35 | 0,22 | 1,05 · 1,0 · 0,98 · olho pequeno fundo | Papai Noel |
| **coro_pequeno** (do tamanho de criança, boneco) | 1,05 | 0,19 | 1,08 · 0,98 · 0,92 · sem sobrancelha | Ajudantes |
| **coro_adulto** (homem e mulher do coro, rosto esticado) | 1,74 / 1,62 | 0,176 / 0,165 | 0,86 · 1,22 · 0,92 (comprido) · olho 0,82 | Molhados |

Tons de pele de referência (escolher um por personagem e manter):
`#C99272` morena-clara · `#A86F4C` morena · `#9C6648` morena-escura · `#B8805A` parda · `#D9A47E` clara-quente · `#E2B596` clara · `#A3B3AE` pálida-afogada (só coro).

## O que já vem pronto em todo arquétipo
- **Mãos sempre com dedos:** palma, quatro dedos de ponta redonda e polegar; `fecha` de 0 a 1 dobra os dedos. Nunca mão de bola.
- **Olhos:** normal, vidrado, fechado, arregalado, espiando. Olhos especiais da série: botão (boneco), pontinho gelado que brilha (ameaça), fechados sempre (coro).
- **Boca** que abre com a fala (0 a 1) para o sincronismo.
- **Poses:** em pé, sentado, no chão, ajoelhado; braços por ângulo; cabeça vira.
- **Braço do POV** (`BracoPOV`): as mãos do protagonista na câmera, com a pele dele.
- **Contorno escuro só nos personagens** (o cenário não tem contorno).
- Sem luz verde perto do rosto.

## A camada da série (o que cada série preenche)

| Campo | Exemplo |
|---|---|
| arquétipo | protagonista |
| pele, íris, cabelo | `#A86F4C`, `#3A2416`, `#1C1410` |
| roupa (peças e cores fixas da bíblia) | moletom `#C2562B`, punho `#9E4321`, calça `#26304A`, tênis `#F2F0EA` |
| estampa (textura) | rena no moletom, xadrez, liso |
| cabelo | curto, coque, preso, rabo, calota, chapéu |
| acessórios | celular na mão, tiara de chifre, gorro, óculos, flor na lapela, luvas, sino |
| estado | normal, molhado pingando, sujo de lodo, assustado |
| voz (Gemini) e cor da legenda | Fenrir, branco itálico |

## As séries em uso, já no padrão

### Noite Feliz
| Personagem | Arquétipo | Camada |
|---|---|---|
| Léo (você) | protagonista | pele `#C99272`; moletom vermelho com rena `#B8322B`, bermuda jeans `#3E5A86`, chinelo; voz Puck; legenda branca itálica |
| Mãe (Sandra) | mae | pele `#C08A62`; blusa verde-garrafa `#2F6B4F`, brinco de bolinha de Natal `#C8302C`; voz Despina; legenda `#8FE0A8` |
| Pai (Marcos) | pai | pele `#B8805A`; camisa de rena `#3A6FB0`, bermuda `#C9B28A`, gorro de Natal torto; voz Sadachbia; legenda `#FFB347` |
| Nina | crianca | pele `#C99272`; vestido branco `#F4F1EA`, tiara de chifre de rena; voz Leda; legenda `#FF9CC8` |
| Vó Cida | vo | pele `#D9A47E`; xale dourado `#D9A441`, vestido `#5E4B6B`, óculos, coque branco; voz Gacrux; legenda `#FFD866` |
| Papai Noel | gigante | veludo vinho `#7E1620`, barba enorme que não mexe, olhos gelados `#CFE9FF` que brilham, luvas brancas, sino; voz Algenib; legenda `#CFE9FF` |
| Ajudantes | coro_pequeno | feltro verde `#2F7A3A`, gorro com guizo, rosto de pano, olhos de botão, sorriso costurado; sem fala |

### As Duas Cidades
| Personagem | Arquétipo | Camada |
|---|---|---|
| Davi (você) | protagonista | pele `#A86F4C`; moletom laranja-queimado `#C2562B`, calça jeans escura `#26304A`, tênis branco, celular com lanterna; voz Fenrir; legenda branca itálica |
| Mãe (Sônia) | mae | pele `#9C6648`; casaco azul-marinho `#2B3A67`, cabelo preso, brinco dourado; voz Kore; legenda `#FFC857` |
| Bento | crianca | pele `#A86F4C`; capa de chuva amarela `#F2C230`, galocha `#A8402E`; voz Leda; legenda `#9BE38A` |
| Prefeito Otávio | gentil | pele `#E2B596`; terno bege `#CDBB97`, flor na lapela `#E8556B`, luvas brancas, nunca pisca; voz Algieba; legenda `#D7A6FF` |
| Molhados (coro) | coro_adulto | pele pálida `#A3B3AE`; roupa de época encharcada `#3A4743`, olhos fechados, algas no cabelo, pingando (água `#8FE3C8`); voz Enceladus + gargarejo; legenda `#8FE3C8` |
| Moradores da Cidade de Cima | pai / moradora | camisa `#F2A541` com suspensório; vestido `#E8556B` com avental; sem fala |

## Regras
- O corpo do arquétipo nunca muda. Se um personagem precisar de outra altura ou rosto, é um arquétipo novo, que entra aqui com o ok do Gabriel.
- A camada de cada personagem fica na bíblia da série (seção Elenco) e no código da série; as cores são as mesmas nos dois.
- Personagem novo numa série: escolher o arquétipo, preencher a camada, gerar a ficha e passar no revisor. Nada de modelar do zero.
- Protagonista sempre com sotaque neutro de capital (paulistano). Vozes só no Gemini.
- Terror sem violência explícita: "machucado" é sujeira, rasgo de roupa, olhar; nunca sangue.

## Base 3D (pronta, 10/12)
Código em `base-personagens/src/` (ver `LEIA.md`): `ARQUETIPOS` travados em `corpo.tsx`, a `Camada` em `Personagem.tsx` e os dois elencos já no padrão em `elenco.ts`. O coro adulto virou dois arquétipos: `coro_adulto` (1,74) e `coro_adulta` (1,62). Fichas: `node scripts/fichas.mjs`.
