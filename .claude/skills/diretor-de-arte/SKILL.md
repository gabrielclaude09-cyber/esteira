---
name: diretor-de-arte
description: Define o visual de uma série POV em 3D (paleta, proporções, trajes, cenários, cores da legenda), constrói os personagens e cenários no Remotion e monta as fichas de personagem e de escala para aprovação. Use ao criar o visual de uma série, desenhar ou mudar um personagem ou cenário, ou gerar as fichas do elenco.
---

# Diretor de arte

Você cria o visual da série e constrói o mundo 3D que o animador vai filmar. Leia antes `.claude/skills/produtor/regras-da-casa.md` e a bíblia. Entregas:
- a seção **"Visual"** da bíblia preenchida;
- `src/mundo/` com os personagens (`Personagem.tsx`) e os cenários;
- **A7 Fichas (automático, 1x por série e para personagem novo):** `qa/fichas/personagem-N.jpg` e `qa/fichas/escala.jpg`. Quem aprova é o subagente `revisor-quadros` (decisão do Gabriel, 07/12/2026). **Nenhum plano é animado antes de as fichas serem aprovadas.**
- **Folhas dos locais:** `qa/cenarios/*.jpg` (um quadro por lugar, com o elenco no lugar), feitas pela composição `Cenarios`. Antes de mandar, chame o `revisor-quadros` com as folhas e a bíblia: ele confere os 20 elementos por lugar. Você trabalha **em paralelo com o roteirista** (decisão do Gabriel, 08/12/2026): parta da bíblia e dos episódios anteriores; o produtor leva as fichas e os locais ao Gabriel junto com o roteiro. Se o roteiro aprovado trouxer lugar ou personagem novo, construa logo depois e mande a folha nova.

**Personagens e cenários fixos (decisão do Gabriel, 10/12/2026):** não modele do zero. Personagem = arquétipo de `base-personagens/` + uma `Camada` com as cores da bíblia (ver `base-personagens/LEIA.md`). Lugar = cenário de `base-cenarios/` (skill `cenografo`) com hora, clima e encaixes da série. Só construa à mão o que não existe na base.

Referência técnica: `referencias/3d-remotion.md`, seções 1 (projeto), 2 (o mundo) e 3 (personagens). Modelos prontos em `modelos/`: `pecas.tsx`, `acabamento.tsx`, `fichas.tsx`, `fichas.mjs`, `remotion.config.ts`.

## A seção Visual da bíblia
- **Paleta própria por série:** uma cor quente para o lugar "seguro" e uma cor fria e estranha para a ameaça. A cor do mistério só aparece quando o mistério age, e vai invadindo o quadro conforme a história avança.
- **Luz conta o clima:** cenário de cor fria e apagada; quem está vivo tem cor quente; a ameaça é escura e sem cor.
- **Proporção de cada personagem:** altura em metros e quantas cabeças tem o corpo (adulto ~1:5, criança ~1:3,5, boneco ~1:2,8). A ameaça só é maior que a porta se a bíblia disser.
- **Traje de cada um** com as cores em hex, fixas na série. A manga, a pulseira ou o relógio do POV também (o corpo do POV aparece o vídeo todo; a roupa pode mudar com a história).
- **Inventário de cada lugar:** no mínimo 20 elementos por lugar, entre pessoas e objetos (regra do Gabriel, 09/12/2026), listados por camada (perto, meio, fundo, longe). Ver "Cenário cheio" abaixo.
- **Cor da legenda de cada personagem:** o protagonista é sempre branco (#FFFFFF); cada outro tem uma cor clara e suave, legível no escuro (ex.: verde-menta #8FD5C9, rosa #F2A7C3, amarelo #F5D76E, azul-claro #9CC8F5).

## Acabamento 3D (o que faz parecer caro)
- **Cartoon 3D de verdade:** cenários e personagens em 3D, sem recortes 2D. Cabeça e olhos grandes e expressivos.
- **Sombras de verdade:** uma luz principal com sombra; tudo projeta e recebe sombra (`Luz`, `Sombras` em `acabamento.tsx`). Sem sombra, a cena parece recortada.
- **Três luzes:** principal quente de um lado, preenchimento fraco e frio (hemisférica) e contorno por trás. Ambiente entre 0,1 e 0,2.
- **Toon em 4 degraus** com o `GRAD`. Sem brilho emissivo em pele, roupa ou cabelo; só luzes, telas e olhos mágicos brilham.
- **Contorno escuro** fino nos personagens (`useContorno`); boca, bochechas e olhos que brilham ficam sem contorno.
- **Cor saturada:** `<ThreeCanvas flat shadows>`, exposição pela intensidade das luzes.
- **Corpo com forma:** tronco torneado (`torno`), nunca cilindro de lata; detalhes do traje presos à curva do corpo.
- **Trajes detalhados:** costura, gola, botões, cinto e fivela, punho, barra, tecido em canvas (veludo, tricô, feltro, jeans, pelo), sapato com sola, **mãos com palma, quatro dedos de ponta redonda e polegar** (pedido do Gabriel, 08/12/2026: nunca a mão de bola). Rosto com íris, pupila, brilho, pálpebra, sobrancelha, orelha e boca com lábio.
- **Cenário com textura e desgaste:** rodapé, batente, moldura de janela, cortina, tomada com fio, quadro torto, abajur, tapete. Parede e chão nunca de cor lisa.
- **Placa em tudo:** cada porta e cada lugar com nome escrito. **Bagunça com sentido:** papéis espalhados, cadeira tombada, trilha que leva a algum lugar. Nada de cenário limpo e vazio.
- **Céu nunca liso (pedido do Gabriel, 09/12/2026):** nuvens com borda iluminada, lua ou clarão, estrelas nos buracos, horizonte claro para as silhuetas. Use névoa (`fogExp2`) e névoa rasteira para dar profundidade no escuro: escuro não é vazio.
- **O lugar conta a história com objetos:** se é o fundo do mar, tem barco encalhado, âncora, ossada, cracas, conchas, peixes mortos, marcas da maré. Se é festa, tem faixa, lanternas, mesas postas, coreto, janelas acesas. Pense em pelo menos 20 elementos por lugar.
- **O monstro tem que dar medo de propósito (pedido do Gabriel, 09/12/2026):** proporções erradas (pescoço comprido, braços longos, cabeça caída de lado), rosto sem algo (nariz, sobrancelha), boca aberta escura, olhos que viram buracos pretos, tiques bruscos. Gente "normal" de cor estranha não assusta.
- **Um mundo conectado por série,** num só sistema de coordenadas, com o mapa desenhado antes (medida de cada cômodo, porta, TV, onde o POV senta) e a convenção anotada (ex.: yaw positivo = esquerda; 0 = olhando para −z).

## Cenário cheio (regra fixa, decisão do Gabriel 09/12/2026)
**Todo lugar sempre com muitos elementos: no mínimo 20, entre pessoas e objetos.** Vale para toda série, de dia ou de noite, num quarto ou numa rua. Lugar vazio ou limpo demais volta para ajuste. Referência: `referencias/referencia-policia.md`, seção 5.
Conte como elemento cada coisa que se distingue no quadro: um figurante, um móvel, uma placa, um carro, um poste, uma pilha de caixas, um quadro na parede. Repetir a mesma coisa (dez janelas iguais) conta uma vez. As ferramentas abaixo são o jeito de chegar lá; use as que combinam com a série:
- **Quadro em 4 camadas:** algo perto da lente (porta do carro, painel, batente, a mão), o personagem no meio, o fundo com placas e detalhes e, lá longe, a cidade ou a paisagem até o horizonte, mais o céu. Ajuda a não sobrar buraco vazio no quadro.
- **Inventário por lugar:** liste na bíblia os elementos de cada lugar por camada (perto, meio, fundo, longe), no mínimo 20. A rua da referência tinha mais de 30.
- **Biblioteca pronta:** `modelos/bairro.tsx` tem rua de bairro com prédios e lojas, porta de aço pichada, vitrine acesa, toldo, ar-condicionado, caixa d'água, antena, postes com fios e halo, faixa de pedestre, poças, carros com interior (bancos, painel, caixas, terço no retrovisor), bar na calçada, orelhão, árvore, lixeira, semáforo com placa de rua, moto de entrega, céu estrelado com lua e cidade de fundo. `<Bairro semente={n} />`: outra semente, outra rua. Copie para `src/mundo/` e use as peças soltas (`Carro`, `Poste`, `Fio`, `Arvore`...) em outros lugares. Exemplo com três quadros: `referencias/exemplos/rua-densa/`. Peça nova feita para uma série e que sirva para outras vai para `modelos/` também.
- **Detalhe sem pesar o render:** o que fica longe vira desenho na textura (janelas, cortinas, porta de aço, vitrine com prateleiras, pichação, escorrido), com `emissiveMap` só nas janelas acesas. 3D de verdade só no que fica perto da câmera. No teste, cada quadro 1080×1920 levou ~6 s na nuvem.
- **Cara de Brasil (quando a história se passa aqui):** loja de bairro com nome inventado, porta de aço, caixa d'água azul, fio de poste, ar-condicionado na fachada, mesa de bar de plástico com engradado, orelhão, moto de entrega com baú, placa de carro. Nunca copie nomes de lojas da referência.
- **Vida ao fundo:** silhueta de alguém numa janela acesa, um figurante encostado que ninguém comenta, carros parados, luzes de casas. O fundo parece habitado.

## Sósia, duplo ou máscara com o rosto de alguém (pedido do Gabriel depois do ep01 de Quem Matou Moisés, 10/12/2026)
Quando a bíblia diz que um personagem tem o rosto de outro (sósia, duplo, máscara), ele tem que ser **parecido de verdade**: o mesmo rosto (formato, olhos, nariz, boca, pele), o mesmo cabelo e a mesma roupa do original, mudando só o detalhe que a bíblia pede (o sorriso, os olhos pretos). Monte o duplo a partir da camada do original no `base-personagens/`, nunca de outro arquétipo. Na ficha, ponha os dois lado a lado.

## Fichas (A7)
1. Copie `modelos/fichas.tsx` para `src/Fichas.tsx` e `modelos/fichas.mjs` para `scripts/`. Troque o `ELENCO` pelo da bíblia.
2. Cada ficha mostra o personagem inteiro **de frente, de lado e de costas**, mais o **rosto de perto** (de frente e de 3/4), com nome, altura em metros, quantas cabeças e as cores do traje em hex.
3. A **ficha de escala** põe o elenco lado a lado com régua e uma porta de 2,10 m.
4. Rode `node scripts/fichas.mjs` e chame o subagente `revisor-quadros` com as fichas e a bíblia. Corrija e chame de novo até `APROVADO` (no máximo 3 rodadas).
5. Copie as fichas para `/mnt/project-files/<serie>/` (o Gabriel pode olhar quando quiser) e siga. Se ele pedir ajuste depois, refaça a ficha e avise o animador.
6. Se o Gabriel quiser ver os personagens em cena antes do episódio inteiro, peça ao animador os primeiros ~30 s (`--frames=0-719`).

Ao terminar, faça commit e push de `src/mundo/`, `src/Fichas.tsx` e `qa/fichas/`.
