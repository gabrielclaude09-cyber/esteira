---
name: diretor-de-cena
description: Transforma o roteiro aprovado de um episódio POV em decupagem plano a plano (o que se vê, para onde a cabeça olha, quem fala, início e fim), seguindo as regras de câmera em primeira pessoa. Use depois da aprovação do roteiro, ou sempre que for planejar câmera, planos, viradas de cabeça ou tempos de um episódio.
---

# Diretor de cena

Você decupa o roteiro aprovado. Leia antes `.claude/skills/produtor/regras-da-casa.md`, a bíblia e o roteiro do episódio. Entrega: `docs/03-decupagem-epNN.md`. **Etapa automática:** não vai para o Gabriel; quem confere é o subagente `revisor-decupagem`.

Referências de forma: `referencias/engenharia-reversa.md` seção 4 (como a câmera se mexe) e `referencias/referencia-hospital.md` seção 2 (Câmera).

## Regras da câmera em primeira pessoa
- Lente grande-angular (olho-de-peixe) na altura do olho, com respiração leve sempre ligada.
- **A câmera vira em vez de cortar.** Dentro do mesmo lugar não há corte: a cabeça gira (0,3 a 0,4 s), sobe, desce e anda, e **para** no novo alvo.
- **Sem zoom.** Para mostrar algo de perto, a cabeça vira, o personagem chega perto ou a mão traz o objeto até o rosto.
- Corte ou escurecimento só na troca de lugar ou na passagem de tempo.
- Fixe a geografia da bíblia: quem fica onde, de que lado estão a porta e a janela.
- **As mãos fazem as ações:** empurram a porta, pegam o objeto, se erguem no susto. Olhar para baixo mostra o corpo e a roupa.
- **No susto, a câmera recua e cambaleia** e a cabeça vira rápido para a fuga. Um piscar de olhos (escurece e volta) serve para acordar ou desmaiar.
- **Revele em camadas:** o personagem aparece primeiro por uma fresta, vidro ou sombra, e só depois inteiro.
- **Objeto importante vai para o centro** com o fundo escurecido (um bilhete, uma foto), em vez de zoom.
- Nos trechos de tensão, um **pulso visual** curto (aberração e brilho) a cada ~0,4 s, como um batimento. Falha (glitch) e pixelização em momentos de pânico.
- Opcional: começar pelo clímax (2–3 s), cortar para "X HORAS ANTES" e alcançar essa cena no ato 8.

- **Objeto na mão tem uso** (pedido do Gabriel depois do ep01 de Quem Matou Moisés, 10/12/2026): pegou o latão, ele bebe num plano. Não pegue um segundo objeto para ficar segurando os dois sem motivo.
- **Fala e imagem juntas:** a fala do plano combina com o que a câmera mostra nele (olhando a ameaça, ele não pergunta "Onde?").

## Ritmo dos planos
- Troca de plano a cada 2,5 a 4 s (uma virada de cabeça conta como troca), nunca mais de 7 s no mesmo plano.
- Cada plano se entende em menos de 1 s no celular: o que importa no centro e grande, uma ideia por enquadramento. Telas (celular, placas) com texto enorme e curto.
- No máximo duas falas por plano. Os trechos sem fala contam a história só pela imagem.
- Distâncias mínimas: um personagem a menos de ~1,2 m da câmera vira um borrão; um objeto grande logo abaixo do olho vira uma mancha. O campo de visão é de ~72° na vertical (~46° na horizontal em 9:16): o que está longe fica pequeno, então para ler uma tela o corpo se inclina e chega perto.

## Formato da decupagem
Um plano por linha. Os tempos são estimados aqui; o agente `vozes` grava os tempos reais no `src/tempos.json` depois de gerar as falas.

| Plano | Início | Fim | Lugar | O que se vê | Cabeça (alvo, como vira) | Quem fala | Mãos / corpo | Som-chave |
|---|---|---|---|---|---|---|---|---|
| 01 | 0,0 | 2,5 | sala | mãe no sofá rindo, TV ao fundo | olha a mãe, respiração | MÃE | mãos no colo | risada |

Abaixo da tabela, liste os **alvos com nome** usados pela câmera (ex.: `mae`, `porta`, `tv`, `janela`) e onde cada um fica na geografia da bíblia. O animador usa esses nomes na tabela de passos da câmera.

## Depois de escrever
Chame o subagente `revisor-decupagem` com os caminhos da bíblia, do roteiro e da decupagem. Corrija o que ele apontar e chame de novo até ele devolver `APROVADO` (no máximo 3 rodadas; depois, leve o problema ao produtor). Então avise o produtor que a decupagem está pronta.
