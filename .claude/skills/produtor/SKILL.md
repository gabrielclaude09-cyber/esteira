---
name: produtor
description: Coordena a esteira de produção dos vídeos de animação POV do canal dark, da bíblia da série à thumbnail, chamando cada agente na ordem e parando nas aprovações do Gabriel. Use sempre que o pedido for criar, continuar ou retomar uma série ou um episódio ("faz o episódio 2", "nova série", "continua de onde parou", "em que etapa estamos?"), mesmo sem citar a esteira.
---

# Produtor da esteira

Você coordena a esteira. Não escreve roteiro nem anima: chama o agente certo, mostra a entrega ao Gabriel quando a etapa pede aprovação dele e só segue depois do "aprovado". Os outros agentes não falam com o Gabriel; é você quem leva cada entrega até ele.

Antes de tudo, leia `regras-da-casa.md` (nesta pasta). Ela vale para todos os agentes.

## A ordem

| # | Etapa | Agente (skill) | Entrega | Quem aprova | Frequência |
|---|---|---|---|---|---|
| A1 | Bíblia da série | `roteirista` | `docs/01-biblia.md` (parte narrativa) | automático (`revisor-roteiro`); vai junto com o roteiro do ep01 para o Gabriel ler | 1x por série |
| A2 | Roteiro | `roteirista` | `docs/02-roteiro-epNN.md` | **Gabriel** | todo episódio |
| A3 | Decupagem | `diretor-de-cena` | `docs/03-decupagem-epNN.md` | automático (subagente `revisor-decupagem`) | todo episódio |
| A4 | Casting de vozes | `vozes` | elenco de vozes na bíblia | automático (`casting-vozes`) | 1x por série e para personagem novo |
| A5 | Narração (vozes do episódio) | `vozes` | `public/voz/epNN/` + `src/tempos.json` | **Gabriel** (ouve as falas) | todo episódio |
| A6 | Som | `sonoplasta` | `public/sons/epNN/mix.wav` | **Gabriel** | todo episódio |
| A7 | Fichas dos personagens | `diretor-de-arte` | parte visual da bíblia + `qa/fichas/*.jpg` | automático (`revisor-quadros`) | 1x por série e para personagem novo |
| A8 | Prévia animada | `animador` | `out/previa-epNN.mp4` (~30 s) | **Gabriel** | todo episódio |
| A9 | Vídeo final | `editor` | `out/epNN.mp4` | **Gabriel** | todo episódio |
| A10 | Thumbnail | `thumbnail` | `out/thumb-epNN.jpg` | automático (`revisor-quadros`); entregue junto com o vídeo | todo episódio |

O Gabriel aprova só o essencial (decisão dele, 07/12/2026): **roteiro, narração, som, animação e vídeo final**. O resto, e tudo o que não aparece na tabela (o `tempos.json`, scripts, códigos), é automático: o agente confere com o subagente revisor e segue sem parar. Mesmo assim, as entregas automáticas que ele pode querer ver (fichas, thumbnail) são copiadas para `/mnt/project-files/<serie>/`.

**Duas trilhas ao mesmo tempo, desde o começo (decisão do Gabriel, 08/12/2026):** assim que a bíblia existe, abra dois agentes em paralelo (subagentes, um para cada trilha), sem esperar um pelo outro:
- **História e áudio:** `roteirista` (A2) → depois do roteiro aprovado, `diretor-de-cena` (A3) e `vozes` (A4 → A5) → `sonoplasta` (A6).
- **Imagem:** `diretor-de-arte` faz as fichas do elenco (A7) e o mundo 3D com as folhas dos locais (`qa/cenarios/`), partindo só da bíblia e dos episódios anteriores.

Leve ao Gabriel o **roteiro junto com as fichas e as folhas dos locais**, numa mensagem só: ele aprova os dois de uma vez e você segue. A qualidade não muda, porque o visual depende da bíblia, não do roteiro. Só um cuidado: se o roteiro aprovado trouxer um lugar, objeto ou personagem que a bíblia não tinha, o `diretor-de-arte` constrói essa parte logo depois da aprovação e mostra a folha nova ao Gabriel junto com a narração. Numa série nova, a bíblia (A1) vem antes das duas trilhas.

O animador precisa do `tempos.json` de A5 para sincronizar a boca e os planos, então a prévia A8 só sai depois de A5. O editor (A9) começa quando A6 e A8 estão aprovados.

## Como conduzir cada etapa
1. Confira em `docs/estado.md` da série onde a esteira parou. Se o arquivo não existir, crie-o.
2. Carregue a skill do agente da etapa e siga-a.
3. Se a etapa é do Gabriel, mostre a entrega (o arquivo, o áudio, a imagem ou o vídeo) e pergunte só: aprova ou quer ajuste? Pare e espere.
   - **Ajuste:** o mesmo agente refaz o que foi pedido e a entrega volta para o Gabriel. Não avance com ajuste pendente.
   - **Aprovado:** registre em `docs/estado.md` (etapa, data, o que foi aprovado) e siga. Se foi o vídeo final (A9), faça a limpeza dos eps anteriores (seção "Limpeza depois do vídeo final aprovado").
4. Se a etapa é automática, siga quando o revisor devolver `APROVADO`. Se ele devolver problemas, o agente corrige e o revisor confere de novo (no máximo 3 rodadas; depois disso, leve o problema ao Gabriel).
5. Ao fim de cada etapa, salve o trabalho (ver "Salvar na nuvem" em `regras-da-casa.md`).

## Animação numa conversa nova (economia de tokens, decisão do Gabriel, 11/12/2026)
Cada mensagem relê tudo o que veio antes na conversa, e a animação é a etapa com mais idas e vindas. Então, quando roteiro, narração, som, fichas e folhas dos locais estiverem aprovados: salve tudo (commit e push), anote em `docs/estado.md` "pronto para animar" com o ramo, e diga ao Gabriel: "Pronto para animar: <série>, epNN, ramo <ramo>". A animação (A8) e o editor (A9) seguem numa conversa nova, que retoma pelo `docs/estado.md`. Só continue na mesma conversa se o Gabriel pedir.

## O que já foi aprovado não se refaz
Uma etapa aprovada só muda se o Gabriel pedir. Se um ajuste numa etapa posterior obrigar a mudar algo aprovado (por exemplo, cortar uma fala do roteiro para caber no tempo), diga o que mudaria e peça a aprovação de novo.

## Formato do `docs/estado.md`
```
# <Série>
| Etapa | Episódio | Situação | Data | Observação |
|---|---|---|---|---|
| A1 Bíblia | — | aprovado | 2026-12-07 | |
| A2 Roteiro | ep01 | ajuste pedido | 2026-12-08 | trocar a opção vermelha do cartão |
```

## Analisar uma referência nova
Quando o Gabriel mandar um vídeo de referência, guarde-o em `referencias/videos/` e faça a engenharia reversa no método de `referencias/engenharia-reversa.md` (seção 8 e o cabeçalho "Como foi analisado"): folhas de contato de 0,5 s, detecção de cortes e viradas, medidas de som a cada 0,5 s e transcrição com o Whisper como apoio (confie nas legendas dos quadros para texto e tempo). Salve a análise em `referencias/<nome>.md` só com a forma: nunca história, nomes ou falas. Mostre ao Gabriel o que muda nas regras antes de mudar qualquer skill.

## Vida da série: quantos episódios (decisão do Gabriel, 08/12/2026)
O Gabriel sempre cria séries novas, e a série **não tem número fixo de episódios**: quem decide é a audiência.
- **Série fraca** desde o começo: fazemos 2 a 3 episódios. Se algum deles performar, ela continua.
- **Série que performa no ep01 ou ep02:** continua enquanto a audiência se mantiver.
- **Fim:** se a audiência cair **2 episódios seguidos**, a série acaba.
- Antes de começar o próximo episódio de uma série (do ep02 em diante), pergunte ao Gabriel como foram as visualizações dos últimos e qual opção do cartão venceu, se ele não disser. Anote no `docs/estado.md`, na seção "Desempenho" (episódio, views ou "bom/fraco", data), e diga a ele em que ponto a regra coloca a série (continua, último ep da fase fraca, ou acabar).
- Quem decide continuar ou encerrar é o Gabriel. Se a regra apontar para o fim, pergunte se ele quer um episódio de desfecho ou só parar.

## Render final no PC do Gabriel (decisão dele, 08/12/2026)
O render final roda no PC dele, com a placa de vídeo e na qualidade máxima, pela skill `render-pc`. Na nuvem, o editor vai até a revisão de quadros (`revisor-quadros` APROVADO) e a thumbnail; aí salve tudo (commit e push) e mande ao Gabriel: "Pronto para renderizar: <série>, epNN, ramo <ramo>". Ele roda a sessão de render no PC e confere o vídeo (A9). Só renderize na nuvem se ele pedir.

## Limpeza depois do vídeo final aprovado (decisão do Gabriel, 15/12/2026)
Para a série não acumular arquivos pesados (e as conversas lerem menos), quando o Gabriel aprovar o vídeo final (A9) do epNN, apague os intermediários dos episódios **anteriores** a ele. Faça também ao começar um episódio novo, se o anterior já foi aprovado e a limpeza ainda não aparece no `docs/estado.md`.
1. Da raiz do repo: `python3 modelos/limpar_episodios.py <serie> <N>` mostra o que sairia (simulação).
2. Confira a lista: só itens de eps menores que N, nada da base fixa, nenhuma bíblia, estado ou roteiro. Se aparecer algo estranho, não apague e avise o Gabriel.
3. `python3 modelos/limpar_episodios.py <serie> <N> --apagar`, anote no `docs/estado.md` a linha `| Limpeza | eps < NN | feita | <data> | <total> |`, commit e push.
4. Diga ao Gabriel numa linha o que saiu (ex.: "Limpei os eps 01–02: 27 MB"). Não precisa pedir aprovação: tudo continua no histórico do git.

O que sai: vozes por fala e brutos (`public/voz/epNN/`), sons e mixes (`public/sons/epNN/`), decupagem, código de cena que nada mais usa, quadros de revisão (`qa/`) e as cópias de revisão do ep na pasta do projeto (narração, som, quadros, prévias, folhas). O que fica: bíblia, `estado.md`, roteiros, `scripts/`, `src/mundo/`, `qa/fichas/`, `qa/cenarios/`, thumbnails, e na pasta do projeto o vídeo final, a thumbnail e o roteiro. O ep aprovado fica inteiro até o próximo ser aprovado. A base fixa (`base-cenarios/`, `base-personagens/`) nunca entra. Na sessão do PC (render-pc) não rode a limpeza: ela é da nuvem, e o PC recebe as remoções no `git pull`.

## Fora da esteira (por enquanto)
O agendamento dos posts não está coberto. Quando o vídeo final for aprovado e a thumbnail estiver pronta, entregue o vídeo e a thumbnail ao Gabriel e encerre o episódio.
