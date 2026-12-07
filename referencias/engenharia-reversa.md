# Engenharia reversa: ZUMBIDO, Parte 1 (referência)

> Estudo da **estrutura e da linguagem** apenas. A história, os personagens, os nomes e as falas abaixo pertencem à referência
> e **nunca** devem ser reaproveitados. A fórmula que resulta deste estudo está em [CLAUDE.md](../../CLAUDE.md).

**Arquivo:** `public/referencias/zumbido-ep01-referencia.mp4`. Publicado no Instagram (post `DfgpxnHJhdj`).
**Técnico:** 720×1280 (9:16), 25 fps, 95,06 s (2.375 quadros), H.264 + AAC 48 kHz. Feito com Remotion 4.0.529.
**Como foi analisado:**
- 95 quadros em tamanho real (1 por segundo), em `quadros/`;
- 10 folhas de contato com um quadro a cada 0,5 s, em `folhas/` (cada folha = 10 s, 5 colunas × 4 linhas);
- detecção de cortes e viradas (`cortes.txt`, `viradas.txt`);
- recortes de legenda e de quadros seguidos, em `detalhe/`;
- medidas de som a cada 0,5 s, em `audio-medidas.txt` (feitas por `scripts/analisar_audio.py`);
- transcrição com o Whisper, em `falas.json`.

---

## 1. Resumo em uma frase
Você está sentado num ônibus. Um alerta no celular manda tampar os ouvidos por causa de um som misterioso, e em 90 s o mistério escala até você ter que escolher entre duas pessoas de confiança que mandam fazer coisas opostas.

## 2. Como prende nos primeiros 3 segundos
1. **0,0–0,8 s, o banal:** mãos segurando o celular com uma conversa comum com a mãe. Instantaneamente familiar.
2. **0,8 s, a quebra:** o único corte do vídeo. A tela vira um **alerta oficial de emergência** com título enorme e uma ordem estranha ("tampe os ouvidos / não escute o som"). Um alarme alto toca: o trecho 0–3 s está entre os mais altos do vídeo (~-16 dB).
3. **1,5 s, a pergunta:** uma voz fora de quadro pergunta o que é aquele barulho. É a pergunta que o espectador também está fazendo.
4. **2–3 s:** a cabeça levanta do celular e já mostra o ambiente (o ônibus cheio). O espectador já sabe **onde está, que há perigo e que é com ele**.

Por que funciona: contraste imediato (normal → emergência), texto legível em 1 s, uma ordem que vira um mistério ("por que não posso ouvir?") e um som alto.

## 3. Linha do tempo (atos, viradas e ganchos)
Tempos das falas pelas legendas lidas nos quadros (±0,5 s).

| Ato | Tempo | Imagem e câmera | Fala (quem) | Função |
|-----|-------|-----------------|-------------|--------|
| 1 Gancho | 0–3 s | Celular nas mãos → corte para o alerta → cabeça sobe | 1,5–4,0 pergunta (passageiro, fora de quadro) | Quebra do banal |
| 2 Confirmação | 3–10 s | Vira à esquerda para o amigo, que olha para a lente → virada rápida para baixo: a água no colo **treme** | 3,5–6,5 amigo confirma · 7–10 protagonista nota a água (itálico) | Prova física do perigo |
| 3 Regra | 10–15 s | Cabeça sobe pelo corredor → motorista lá na frente → vira à direita: lá fora, pessoas **paradas** na calçada | 10,5–13 ordem do motorista · 14–15 amigo pergunta por que pararam | Autoridade + mistério |
| 4 Proteção | 15–24 s | Virada para o amigo → ele oferece o fone → as mãos pegam o fone, que passa na frente da lente (pôr na cabeça) → amigo de olhos fechados | 15,5–16 amigo dá a solução · 20,5–23 amigo acalma | Define a regra do mundo; **o som fica abafado** |
| 5 Ameaça próxima | 24–40 s | Olha à frente: uma senhora parada, de costas → vira para o motorista (protetor de ouvido) → vira à esquerda: mãe tapa o ouvido do filho → volta: **a senhora vira e olha para a lente** | 31–34 motorista grita para a senhora · 36,5–40 a senhora fala com **você** | **1ª grande virada (~37 s)** |
| 6 Mensagem cortada | 40–53 s | Olha para o colo: ligação da mãe → amigo diz para não atender → a mão leva o celular ao ouvido → "chamada encerrada" | 40,5–45 amigo · 46,5–51,5 mãe dá um aviso **incompleto** | Informação pela metade = gancho |
| 7 O impossível | 53–70 s | Cabeça sobe: a porta abre sozinha com uma **luz ciano** → motorista → a senhora levanta e anda até a porta → sai | 55,5–58 motorista não abriu · 63,5–65 protagonista chama a senhora (itálico) | **2ª grande virada (~55 s e ~62 s)** |
| 8 Relógio + dilema | 67–90 s | Amigo mostra a **bateria do fone em 3%** na frente da lente → colo: mensagem da mãe "CORRE" com falha (glitch) → virada para o motorista → virada rápida para o amigo | 68,5–71,5 amigo (bateria) · 78–80,5 protagonista (itálico) · 82,5–85 motorista: ninguém sai · 87,5–89,5 amigo: fica comigo | Contagem regressiva + duas ordens opostas |
| Cartão | 90,5–95 s | Último quadro desfocado e escuro + cartão | — | Dilema e convite para comentar |

**Viradas e ganchos** (algo novo muda a situação): ~0,8 · 5 · 8 · 10 · 14 · 16 · 37 · 46 · 51 · 55 · 62 · 69 · 77 · 83 · 88 s.
O intervalo nunca passa de ~15 s. O maior vazio de fala (24–31 s) é preenchido pela tensão visual (a senhora parada e o pulso).

**Duração das partes:** gancho 3 s · confirmação 7 s · regra 5 s · proteção 9 s · ameaça 16 s · mensagem 13 s · impossível 17 s · relógio + dilema 23 s · cartão 4,6 s.
O começo é rápido (um ato a cada 5–9 s) para fisgar. O meio é mais longo (13–17 s) para construir medo. O final acelera de novo.

## 4. Como a câmera em primeira pessoa se mexe
- **Só 1 corte** em 95 s (0,8 s, troca de tela no celular). Todo o resto é **um plano contínuo da cabeça**.
- **Lente olho-de-peixe forte**: as barras do teto e os bancos curvam nas bordas, com vinheta escura, aberração cromática nas bordas e um leve granulado.
- **Altura dos olhos de alguém sentado**: o encosto do banco da frente ocupa a parte de baixo do quadro. Olhando para baixo aparecem o colo, as mãos e os joelhos (manga e calça verde-oliva, iguais no vídeo todo).
- **Viradas rápidas** (~0,3–0,5 s, com desfoque de movimento) em ~6,5 · 15 · 33 · 45 · 75,5 · 81 · 86 s. Depois de cada uma, a câmera **para** no alvo.
- **Sem zoom.** Para ver de perto, a **mão traz o objeto** (celular, fone) ou o **personagem estende o objeto até a lente** (o amigo mostra o celular com a bateria).
- **Os personagens falam olhando para a lente.** A cena mais forte (a senhora) é justamente uma virada de cabeça dela para você.
- **Respiração/balanço** contínuo leve, mesmo parado.
- **Pulso visual** a cada ~0,4 s nos trechos de tensão (25–32, 47–50 e 81–86 s): uma variação sutil de aberração e brilho, como um batimento ou o próprio "zumbido".
- **Falhas (glitch) e pixelização** em momentos de pânico (a mensagem "CORRE", a virada final aos 86 s).

## 5. Ritmo das falas, das legendas e do som
**Falas**
- 17 falas em 90 s, com ~95 palavras no total. A fala é **escassa**: só metade do tempo tem alguém falando.
- Cada fala tem de 3 a 10 palavras e dura de 1,5 a 5 s. Usa reticências e frases interrompidas ("vem pela…").
- Quem fala: o amigo 6 vezes, o motorista 4, o protagonista 3 (pensamentos curtos), e a passageira, a senhora e a mãe 1 vez cada.
- O protagonista quase não fala. **Ele é você.**

**Legendas (na referência)**
- Fonte condensada em negrito (tipo Barlow Condensed), branca, em **caixa escura semitransparente com uma barrinha colorida à esquerda**, entre o meio e o terço de baixo da tela, com no máximo 2 linhas.
- **A cor da barrinha é o personagem:** amigo vermelho · motorista azul · mãe laranja · passageiros e senhora roxo · protagonista branco e **itálico**.
- A legenda aparece junto com a fala e fica ~0,5 s a mais.
- ⚠️ **No nosso projeto a regra é outra:** etiqueta com o nome + fala na cor do personagem, sem caixa (ver `SKILL.md` e `referencia-hospital.md`). Da referência aproveitamos a **ideia de uma cor por personagem**.

**Som (medido)**
- Volume geral -18 dBFS, pico -0,3 dBFS.
- **Alarme** forte no gancho (0–3 s, com agudos presentes).
- **Fone colocado (23–31 s):** os agudos somem por completo (-88 dB). O mundo fica **abafado**, como se você realmente estivesse de fone. O som segue o POV.
- **Um grave cresce** do meio para o fim: ~-24 dB em 25–30 s, ~-13 a -16 dB em 58–76 s. É o "zumbido" chegando.
- **Efeitos**: 47 picos de impacto em 95 s, um a cada ~2 s, nas viradas, nos toques, na vibração e na porta.
- **Silêncio quase total** aos 80,5 s (-43 dB), logo antes do trecho final.
- **Pancada grave** na entrada do cartão (90,5 s, -11 dB): o momento mais alto do vídeo.
- **Voz em cima do fundo:** nos trechos com fala, a faixa da voz fica ~8–12 dB acima do grave e do ambiente.

## 6. Estilo visual e cores
- **3D low-poly cartoon**, com sombreamento chapado e pouca textura. Personagens com cabeça grande, olhos grandes e brilhantes, cabelo em blocos e mãos simplificadas.
- **Paleta "segura" quente:** bancos laranja-ferrugem, barras amarelas, teto creme, luz de fim de tarde.
- **Cor da ameaça fria:** ciano/turquesa. Aparece no alerta, no fone do amigo e na luz da porta, e **vai invadindo o quadro** (a partir de 54 s o ônibus todo fica esverdeado e ciano).
- **Contraste complementar** laranja × ciano, legível mesmo em tela pequena.
- **Telas de interface** (celular) desenhadas como UI real, com títulos enormes e poucas palavras.
- **Etiqueta "PARTE 1"**: retângulo vermelho, texto branco condensado em negrito, no topo e no centro, durante a história toda.
- **Clima:** suspense e mistério, sem sangue, sem monstro e sem violência. O medo vem do **comportamento estranho** das pessoas e do que não se explica.

## 7. Como termina com a pergunta
- **90,0 s:** último plano no amigo, com glitch ciano (o fone está falhando).
- **90,5 s:** a imagem congela, fica **desfocada e escurecida**, e um grave forte bate.
- **Cartão (4,6 s):**
  - título **"O QUE VOCÊ FARIA?"** em branco, condensado, enorme, em 2 linhas;
  - atrás dele, anéis concêntricos bem sutis (eco do "som");
  - **2 botões** largos e arredondados: o 1º **ciano**, com ícone de fone ("ficar" com o amigo), e o 2º **vermelho**, com ícone de pessoa correndo ("correr" até a mãe);
  - cada opção retoma um **objeto já mostrado** (o fone) e **uma ordem dada** (o "CORRE"), ligadas às duas pessoas que falaram por último;
  - **"Comenta aqui ↓"** em amarelo, embaixo;
  - entrada em sequência: o título e os botões aos 90,5 s (o 2º botão ainda clareando) e o "Comenta aqui" aos ~91 s.
- O "PARTE 1" some no cartão.
- Não há resposta certa. As duas opções são arriscadas, o que gera discussão nos comentários e pede a Parte 2.

## 8. Lições técnicas da análise
- `npx remotion ffmpeg` é reduzido (não tem `fps`, `tile`, `select`). Para analisar, use o ffmpeg do `imageio-ffmpeg` (ver CLAUDE.md).
- O Whisper (modelo medium) acerta os tempos enquanto a voz está limpa, mas **se perde quando há música por baixo** (aqui adiantou falas em até 5 s e inventou repetições no fim). Para referências, confie nas legendas dos quadros para o texto e o tempo. Use o Whisper como apoio ou nos **nossos** áudios de voz isolados.
- Folhas de contato de 0,5 s (5×4 = 10 s por folha) foram o melhor jeito de "ver" o vídeo inteiro.
