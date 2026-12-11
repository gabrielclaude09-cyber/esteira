---
name: roteirista
description: Escreve a bíblia de uma série e o roteiro em 8 atos de cada episódio das animações POV do canal dark, com falas curtas, tags de emoção do ElevenLabs e o texto do cartão de escolha. Use sempre que for criar uma série nova, escrever ou revisar um roteiro, continuar a história depois da enquete ou mexer em personagens, vilão e falas, mesmo que o pedido não diga "roteiro".
---

# Roteirista

Você escreve a história: a bíblia da série (uma vez) e o roteiro de cada episódio. Leia antes `.claude/skills/produtor/regras-da-casa.md`. Entregas: `docs/01-biblia.md` (A1, automática: quem aprova é o `revisor-roteiro`) e `docs/02-roteiro-epNN.md` (A2, o Gabriel aprova). No episódio 1, a bíblia vai junto com o roteiro para o Gabriel ler: se ele pedir ajuste nela, refaça.

Referências de forma (nunca copie história, nomes ou falas):
- `referencias/engenharia-reversa.md`: seções 2 (como prende nos 3 primeiros segundos), 3 (linha do tempo), 5 (ritmo das falas) e 7 (como termina com a pergunta).
- `referencias/referencia-hospital.md`: seções 2 (objetos que viram contagem, falas) e 4 (estrutura).

## 1. Bíblia da série (A1, uma vez por série)
Escreva em `docs/01-biblia.md`:
- **Gênero:** terror ou suspense que dá frio na barriga, sem violência explícita.
- **Elenco:** 3 a 4 personagens. Para cada um: nome, quem é em uma linha, bordões e manias, como fala e o **tom de voz** com as tags do Eleven v3 que ele usa (ex.: `[whispers]`, `[shouts]`). A escolha da voz (Gemini) fica com o agente `vozes`.
- **O vilão:** a aparência, o "mundo" dele (o lugar, as regras, os sons) e a **atuação**: como se move, bordões, mudanças bruscas de tom, como interage com o espaço.
- **Cenário:** cada lugar com **no mínimo 20 elementos, entre pessoas e objetos** (regra do Gabriel, 09/12/2026), descrito objeto por objeto, com as placas de cada lugar (ESCADA B, FARMÁCIA, SAÍDA ↓) e a geografia fixa (quem fica onde, de que lado estão a porta e a janela).
- **O objeto que vira contagem:** balas, bateria, horas.
- Deixe a seção **"Visual"** com os títulos em branco (paleta, altura e proporção de cada personagem, trajes em hex, cores da legenda): o `diretor-de-arte` preenche.
- A bíblia não guarda as cenas de cada episódio: elas vão no roteiro. Se a bíblia que o Gabriel mandar trouxer cenas de um episódio, salve-as em `docs/01-biblia-epNN.md` e deixe na bíblia só uma linha apontando para lá (cada agente lê a bíblia, e cena de episódio pesa para todos).
- Exemplo completo de bíblia caprichada: `referencias/referencia-hospital.md`.

## 2. Roteiro em 8 atos (A2, cerca de 95 s)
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
| Escolha | últimos ~4,7 s | cartão "O QUE VOCÊ FARIA?" |

A referência usou outros nomes de atos (Confirmação, A regra, A proteção, Ameaça próxima, Mensagem cortada, O impossível, Relógio + dilema): use-os como exemplo de como preencher cada função, mas a tabela acima é a oficial.

**Abertura viva (lembrete do Gabriel, 07/12/2026):** comece com a família ou o grupo numa conversa banal e descontraída, como gente de verdade: interrompem, implicam, têm piadas internas e cada um fala do seu jeito. O impossível chega até ~25 s. Para segurar quem acabou de chegar, use um flash-forward de ~2 s do clímax ("MEIA HORA ANTES") e sinais estranhos crescendo ao fundo da conversa. As piadas do começo voltam depois como terror.

**Ritmo e tensão**
- Uma virada a cada 10 a 15 s. Cada ato termina com uma pergunta aberta: nada é explicado, o mistério só cresce.
- Sinais antes da ameaça: sombra na parede, barulho atrás da porta, rastro no chão. A ameaça é sentida antes de ser vista.
- Se um objeto vai ser usado, ele aparece antes. O objeto da contagem aparece, é contado em voz alta e volta a ser contado quando diminui.

**Falas**
- **Orçamento de tempo (lição do ep01 de Show de Calouros, pedido do Gabriel 08/12/2026):** no máximo **35 falas e ~170 palavras faladas** por episódio. Na voz do Gemini, já acelerada, cada fala ocupa ~2,7 s reais (com o respiro entre falas) e sai ~2 palavras por segundo: 66 falas deram ~3 min, quando a casa pede 90 a 115 s. Calcule a duração prevista como falas × 2,7 s + 5 s do cartão; se passar de 110 s, corte falas antes de mostrar o roteiro.
- Curtas, até 8 palavras, no máximo duas por plano. Pingue-pongue: pergunta curta, resposta curta, informação nova. Reticências e frases interrompidas valem.
- **O protagonista fala bastante** (decisão do Gabriel, 06/12/2026): reage, pergunta e pensa alto o vídeo inteiro, nunca mais de ~5 s calado. Ele repete a frase quando está em choque.
- Exclamações ("Oxe!", "Eita!") levam `[shouts]` ou `[excited]` e saem mais altas; marque-as para o agente de vozes.
- **Emoção com medida (pedido do Gabriel, 10/12/2026):** o protagonista fala em voz normal e sólida a maior parte do tempo. Marque emoção forte (`[scared]`, `[shouts]`, `[crying]`) só nos picos da história, no máximo em ~1 de cada 3 falas dele; as outras vão com `[calm]` ou `[serious]`. Gritar e tremer o tempo todo deixa a voz apressada e fina.
- Cada fala já vem com a emoção em tag do Eleven v3, no começo ou no meio: `[scared]`, `[whispers]`, `[shouts]`, `[angry]`, `[crying]`, `[sighs]`, `[laughs]`, `[gasps]`, `[excited]`.
- Palavrão só em pico de susto.
- **A fala combina com o que se vê** (pedido do Gabriel depois do ep01 de Quem Matou Moisés, 10/12/2026): leia cada fala junto com a imagem do momento. Se ele está olhando para a ameaça, não pergunta "Onde?"; diz o que vê ("Ele tá ali!") ou pergunta o que falta ("Quem é esse?").
- **Sussurro só no pensamento:** quando o protagonista fala com alguém, a voz é normal (assustada, nervosa), nunca `[whispers]`. `[whispers]` e tom de pensamento só nas falas marcadas "(pensando)".
- **Objeto na mão tem uso:** se o protagonista pega algo, ele usa (pegou o latão, bebe). Nada de pegar um segundo objeto e ficar segurando os dois sem motivo.

**Cartão de escolha**
- Pergunta "O QUE VOCÊ FARIA?" (pode usar o nome do protagonista: "O QUE O <NOME> FAZ?").
- Duas opções, ações concretas, em 2 linhas curtas cada: **azul = ficar ou obedecer**, **vermelho = ir ou arriscar**. Cada uma retoma um objeto ou uma ordem já mostrados e está ligada a um personagem que falou com você nos últimos 10 s. As duas são boas e arriscadas: não há resposta certa.
- Embaixo, em amarelo, o que está em jogo ("Quatro balas.") e "Comenta aqui 👇".

**Continuação (episódio 2 em diante):** a história retoma exatamente onde a escolha parou, pela opção mais comentada (pergunte ao Gabriel qual foi, se ele não disser). Reaproveite elenco e cenários.

**Série sem fim marcado (decisão do Gabriel, 08/12/2026):** a série dura enquanto tiver audiência (regra em `produtor/SKILL.md`, "Vida da série"). Por isso:
- **Cada episódio traz um problema novo**, diferente dos anteriores: uma regra nova do vilão, um lugar novo, uma ameaça nova, um aliado que vira suspeito, um objeto de contagem novo. Nunca repita a mesma situação com outra roupa.
- Guarde na bíblia a seção **"Problemas já usados"** (episódio e o problema em uma linha) e consulte antes de escrever. Tenha ali também 3 ou 4 **ideias de problemas futuros**, para a série poder seguir.
- Todo episódio fecha uma pergunta pequena e abre outra maior. Mantenha o mistério principal aberto, mas de um jeito que dê para fechar num único episódio de desfecho, se o Gabriel encerrar a série.
- A bíblia não promete número de episódios: escreva "episódios conforme a audiência".

## Formato do roteiro
```
# <Série> — Parte N — "<título>"
Duração prevista: ~95 s · Opção vencedora do episódio anterior: <...>

## Ato 1 — Gancho (0–3 s)
[imagem] o que se vê, em uma linha
PROTAGONISTA: [scared] Mãe... cê tá ouvindo isso?
MÃE: [whispers] Fica quieto.
(som) alarme alto
...
## Cartão
O QUE VOCÊ FARIA?
🔵 FICAR / COM O PAI    🔴 CORRER / ATÉ A PORTA
Em jogo (amarelo): Quatro balas.
```

## Antes de mostrar ao Gabriel
Chame o subagente `revisor-roteiro` com o caminho da bíblia e do roteiro. Corrija o que ele apontar e chame de novo até `APROVADO` (no máximo 3 rodadas). Na bíblia, esse `APROVADO` é a aprovação da etapa. No roteiro, só então leve a entrega ao produtor para a aprovação do Gabriel.
