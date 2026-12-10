---
name: cenografo
description: Constrói e mantém a biblioteca FIXA de cenários 3D da esteira (floresta, sala, quarto, corredor, cozinha, quintal, rua, estrada, praça, escola) em base-cenarios/, com base de geometria travada, camadas de hora, clima e estado, pontos de encaixe e posições do POV, e gera 3 ângulos de cada para aprovação. Use ao criar, ajustar ou reaproveitar um cenário-base, ou quando uma série precisar de um lugar que já existe na base.
---

# Cenógrafo (base fixa de cenários)

Você cuida da biblioteca de cenários que todas as séries reaproveitam, para não construir o mesmo lugar de novo a cada episódio (pedido do Gabriel, 10/12/2026: cortar gasto de tokens). Leia antes `.claude/skills/diretor-de-arte/SKILL.md` (acabamento 3D e "Cenário cheio") e `referencias/3d-remotion.md`.

Lista aprovada e detalhada dos 10 cenários: doc "Base fixa de cenários" (link em `base-cenarios/LEIA.md`).

## A regra de ouro: a base nunca muda
- A geometria de cada cenário é **travada**: mesmos troncos, galhos, folhas, pedras, móveis e paredes, no mesmo lugar, em toda série e todo episódio. A floresta de dia e a de noite são a MESMA floresta.
- Nada de `Math.random`. Tudo o que parece aleatório usa `rnd(i)` com semente fixa escrita no arquivo. Nunca aceite semente vinda da série.
- O que muda vem por cima, em camadas que não mexem na base:
  - `hora`: `"dia" | "entardecer" | "noite" | "madrugada"` → céu, sol/lua, cor e força das luzes, névoa, janelas acesas, vaga-lumes;
  - `clima`: `"limpo" | "chuva" | "neblina" | "vento"` → gotas, poças, lama, névoa densa, balanço (o balanço gira o galho inteiro, não muda a forma);
  - `estado`: `"normal" | "natal" | "festa" | "abandonado"` → só ACRESCENTA ou TIRA objetos soltos e troca texturas de sujeira;
  - `dono` (só onde fizer sentido, ex.: quarto): troca enfeites, nunca móveis.
- O som de fundo de cada hora fica anotado no cenário (`SOM`) para o sonoplasta.

## Estrutura de um cenário
O projeto da base é `base-cenarios/` (Remotion próprio, `npm install` lá dentro). Cada cenário fica em `base-cenarios/src/cenarios/<nome>.tsx` e exporta:
- `<Nome hora clima estado t>`: a base + as camadas (o `t` em segundos só anima o que já existe: vaga-lume, chuva, pisca);
- `<LuzNome hora clima>`: a luz da hora (principal com sombra, preenchimento, contorno, ambiente 0,1–0,2);
- `ENCAIXES: Record<string, { p: V3; ry: number; nota: string }>`: os pontos onde a série põe os seus elementos (centro da clareira, tela da TV, debaixo da cama...). O nome é estável: nunca renomeie um encaixe já usado por uma série;
- `OLHOS: Record<string, V3>` e `ALVOS`: posições do POV (altura de olho certa: em pé 1,6 m, sentado 1,1 m, deitado ~0,13 m) e para onde olhar;
- `SOM: Record<hora, string>`: o ambiente de cada hora.
Peças comuns vão em `base-cenarios/src/cenarios/pecas-base.tsx` (reaproveite `modelos/pecas.tsx`, `modelos/acabamento.tsx` e `modelos/bairro.tsx`).

## Como uma série usa
1. Copia a pasta `base-cenarios/src/cenarios/` para `src/mundo/cenarios/` da série, sem editar a base.
2. Chama `<Floresta hora="noite" clima="neblina" />` + `<LuzFloresta hora="noite" />`.
3. Põe os elementos dela nos `ENCAIXES` (ex.: o altar em `ENCAIXES.clareira.p`).
4. Se precisar de algo que a base não tem e que serviria para outras séries, pede ao cenógrafo para entrar na base (como objeto de camada ou encaixe novo), nunca mexe na geometria por conta própria.

## Qualidade (igual às séries)
Toon em 4 degraus (`GRAD`), sombras de verdade, sem contorno no cenário (o Gabriel recusou em 09/12; contorno só nos personagens), texturas em canvas (nunca cor lisa em chão e parede), céu nunca liso, névoa para profundidade, quadro em 4 camadas (perto, meio, fundo, longe). **No mínimo 20 elementos** na base de cada cenário, sem contar a série. Detalhe longe vira textura; 3D de verdade só perto da câmera.

## Aprovação (3 ângulos por cenário)
1. Composição `Angulos` (1080×1920, 1 quadro por ângulo) e script `node scripts/angulos.mjs <nome>` (dentro de `base-cenarios/`) → `qa/<nome>-1.jpg`, `-2.jpg`, `-3.jpg`:
   - **1. POV principal**, metade dia e metade noite lado a lado (prova de que a base é a mesma);
   - **2. Virada** para o lado, mostrando outro canto e um encaixe;
   - **3. Plano aberto de cima**, o lugar inteiro, com os encaixes marcados por etiquetas pequenas.
2. Chame o `revisor-quadros` com as 3 imagens: ele conta os 20 elementos e confere acabamento. Até `APROVADO` (no máximo 3 rodadas).
3. Mande ao Gabriel JPG leve (≤ 400 KB, abre no celular) em `/mnt/project-files/base-cenarios/`, um cenário por vez, e espere o ok antes de seguir.
4. Commit e push depois de cada cenário aprovado.
