# Estúdio de animação POV — regras do projeto

Vídeos verticais curtos (Reels, TikTok, Shorts), animação POV em 2D ou 3D, com final de escolha.
**Todo vídeo novo segue a FÓRMULA abaixo.** A análise completa da referência está em
[analise/zumbido-ep01/ENGENHARIA-REVERSA.md](analise/zumbido-ep01/ENGENHARIA-REVERSA.md).

**Nunca copie** história, personagens, nomes, falas, lugares ou objetos-chave da referência (série ZUMBIDO).
Use só a estrutura e a linguagem. Cada série tem história, elenco e paleta próprios.

Antes de criar um vídeo, **pergunte se é 2D ou 3D**.

**Processo oficial: a skill `animacao-pov`** ([.claude/skills/animacao-pov/SKILL.md](.claude/skills/animacao-pov/SKILL.md)).
Carregue a skill antes de criar, roteirizar, animar, sonorizar, revisar ou renderizar qualquer episódio. **Se a skill e este arquivo discordarem, vale a skill.**
Na prática, isso significa:
- **8 atos e tempos:** use a tabela da skill. A tabela abaixo mostra como a referência fez.
- **Duração:** de 90 a 115 s.
- **Troca de plano:** a cada 2,5 a 4 s (uma virada de cabeça conta como troca), nunca mais de 7 s no mesmo plano. Corte ou escurecimento só na troca de lugar ou na passagem de tempo.
- **Opções do cartão:** azul = ficar ou obedecer, vermelho = ir ou arriscar.
- **Exceção decidida pelo usuário (06/12/2026):** a etiqueta **"PARTE N" aparece desde o episódio 1** ("PARTE 1"), ao contrário do que a skill diz.
- **Decisão do usuário (07/12/2026):** a legenda segue o modelo da 2ª referência (etiqueta com o nome + fala na cor do personagem, ver seção 6 e `referencia-hospital.md`). Isso substitui a legenda grande sem nome, e o protagonista deixa de usar itálico.
- **Pastas:** cada série na sua própria pasta (`<serie>/docs`, `src/tempos.json`, `scripts/`, `public/voz/`, `qa/`, `out/`), como diz a skill.

---

## A FÓRMULA

### 1. POV de verdade
- Quem assiste é o protagonista. A câmera é a cabeça dele, na altura dos olhos (sentado ou em pé).
- Lente grande-angular com distorção olho-de-peixe forte (barril), vinheta escura nas bordas e uma leve aberração cromática (o vermelho e o azul se separam nas bordas).
- As mãos, os braços, as mangas e os joelhos do protagonista aparecem em quadro, sempre com a mesma roupa e a mesma cor. Olhar para baixo mostra o colo.
- Os personagens olham **direto para a lente** quando falam com você.
- O protagonista **fala bastante**: reage, comenta e pensa alto ao longo do vídeo inteiro, nunca mais de ~5 s calado (decisão do usuário em 06/12/2026). Falas curtas, com emoção; exclamações ("Oxe!") num tom mais alto e forte que o resto. Legenda em branco.

### 2. A câmera vira em vez de cortar
- Praticamente **um plano contínuo**. A referência tem 1 corte em 95 s, e ele acontece numa tela de celular.
- Para mostrar outra coisa, a cabeça **vira rápido** (0,3–0,5 s, com desfoque de movimento) e **para** no novo alvo.
- Para ver algo de perto, a cabeça abaixa até o colo, a mão traz o objeto até o rosto ou o personagem se aproxima. **Sem zoom.**
- Parada, a câmera nunca fica morta: tem um balanço leve de respiração ou de mão.
- Nos momentos de tensão, um **pulso visual** curto (aberração e brilho) a cada ~0,4 s, como um batimento.

### 3. Cada cena se entende em 1 segundo
- O que importa fica no centro do quadro e grande.
- As telas (celular, placas, alertas) usam texto enorme e curto, legível em 1 s.
- **Se um objeto vai ser usado, ele aparece antes.** Os objetos do dilema final já foram mostrados na história.
- Uma ideia por enquadramento. Os trechos sem fala (5 a 10 s) contam a história só pela imagem.

### 4. Estrutura em 8 atos (até ~90 s de história + ~4,7 s de cartão)
| # | Ato | Tempo aprox. | O que acontece |
|---|-----|--------------|----------------|
| 1 | **Gancho** | 0–3 s | Um momento banal (ex.: celular na mão) é quebrado em menos de 1 s por algo urgente, com um som alto e uma pergunta em voz alta. |
| 2 | **Confirmação** | 3–10 s | Alguém confirma que é real e aparece um **sinal físico** do perigo, perto de você. |
| 3 | **A regra** | 10–15 s | Uma autoridade dá uma ordem e o mundo lá fora mostra que algo está errado (mistério sem explicação). |
| 4 | **A proteção** | 15–25 s | O aliado te dá um objeto ou uma solução que define a regra do mundo ("faça X para ficar seguro"). |
| 5 | **Ameaça próxima** | 25–40 s | Alguém conhecido quebra a regra e **olha para a câmera** com uma fala estranha. Primeira grande virada. |
| 6 | **A mensagem cortada** | 40–53 s | Contato de fora (ligação ou mensagem) dá uma informação **incompleta**, e a ligação cai. |
| 7 | **O impossível** | 53–70 s | Algo acontece sozinho, ninguém controla, e alguém é levado ou sai. Segunda grande virada. |
| 8 | **Relógio + dilema** | 67–90 s | A proteção está acabando (contador, bateria, tempo) e duas pessoas de confiança mandam fazer coisas **opostas**. Corta no auge. |
| — | **Cartão de escolha** | últimos ~4,7 s | Veja a seção 5. |

- **Uma virada a cada 10–15 s** (na referência: ~1, 5, 10, 14, 16, 37, 46, 55, 62, 69, 77, 83, 88 s).
- Cada ato termina com uma pergunta aberta. Nada é explicado e o mistério só cresce.
- Dilema final: **duas opções boas e arriscadas**, cada uma ligada a um personagem que falou com você nos últimos 10 s.

### 5. Final com escolha
- Nos últimos **~4,7 s**, o último quadro fica **congelado, escurecido (~60%) e desfocado**, e uma pancada grave marca a entrada.
- Cartão no centro:
  - **"O QUE VOCÊ FARIA?"** em caixa alta, branco e grande, em duas linhas.
  - **Dois botões** grandes, arredondados, de cores contrastantes, cada um com um **ícone** do objeto ou da ação e o texto em caixa alta, em 2 linhas curtas.
  - **"Comenta aqui 👇"** em amarelo/laranja, embaixo.
- Os elementos entram em sequência (título, depois os botões e por último o "Comenta aqui"), ~0,3 s um depois do outro.
- A etiqueta "PARTE N" some no cartão.

### 6. Legendas (decisão do usuário em 07/12/2026)
- **Etiqueta com o nome** de quem fala (CAIXA ALTA, negrito, letras espaçadas) num retângulo arredondado **na cor do personagem**, com a letra escura.
- **Fala logo abaixo**, alinhada à esquerda com a etiqueta, em negrito, **na mesma cor**, com contorno escuro fino e sombra. Sem tarja, sem itálico.
- **Protagonista em branco**; cada outro personagem com uma cor clara fixa na série.
- Bloco centralizado, etiqueta em ~66% da altura, fala em ~69%. Fala ~44 px e etiqueta ~26 px em 1080×1920.
- Uma linha só: frases longas viram pedaços de 2 a 6 palavras, trocados no ritmo da fala.
- Entra e sai seco junto com a voz. Nunca atravessa um corte.
- Fonte sem serifa forte e legível (ex.: Inter ou Noto Sans em negrito, pelo `@remotion/google-fonts`).

### 7. Vozes com IA (ElevenLabs, decisão do usuário em 07/12/2026)
- API: `POST https://api.elevenlabs.io/v1/text-to-speech/<voice_id>?output_format=mp3_44100_128`, com `model_id: "eleven_v3"` e `voice_settings.stability` (criativo 0,0 · natural 0,5 · robusto 1,0). Chave em `ELEVENLABS_API_KEY`, no `.env`.
- **Um pedido por fala**, um arquivo por fala: `public/vozes/<serie>/<ep>/<personagem>-<nn>.mp3`. Assim o tempo de cada fala sai exato, sem cortar áudio depois.
- **Emoção com tags do Eleven v3** dentro do texto: `[scared]`, `[whispers]`, `[shouts]`, `[angry]`, `[sighs]`, `[gasps]`...
- Volume igualado com ffmpeg (`loudnorm=I=-16:TP=-1.5:LRA=11`) e duração medida com `ffprobe`.
- **Guarde as vozes prontas e nunca gere de novo** uma fala que já existe. Antes de gerar, confira se o arquivo já está lá.
- Cada personagem tem uma voz fixa na série, anotada na bíblia: `- NOME | nome da voz | voice_id | criativo/natural/robusto`. A voz é escolhida na biblioteca do ElevenLabs (o setor `narradores` tem o subagente `casting-vozes` para isso).
- Ritmo: falas rápidas e naturais. Entre uma fala e outra, 0,3–1 s de respiro.
- **Voz de criança (07/12/2026):** voz adulta com a tag `[childlike voice]` soa robótica, e o Voice Design do ElevenLabs bloqueia voz de criança. Use uma voz de menina ou menino da biblioteca (busca "little girl", "cute", idade young, uso characters_animation), mesmo que de outro idioma: o Eleven v3 faz ela falar português. Sem a tag `[childlike voice]`.
- **Gemini TTS (testado em 07/12/2026):** a cota gratuita é de 10 pedidos por dia por modelo, e o pedido único por personagem lê as instruções em voz alta. Só vale a pena com o plano pago, um pedido por fala.

### 8. Som
- **Ambiente** contínuo do lugar (motor, vento, multidão), baixo.
- **Efeito em cada ação**: virada de cabeça (whoosh), objeto, toque, vibração, porta.
- **Trilha** de suspense que cresce ao longo do vídeo. Um grave ou drone sobe até o clímax.
- O som acompanha o POV: se o protagonista põe um fone ou tampa o ouvido, o mundo fica **abafado** (corte de agudos).
- **Silêncio quase total** (~1 s) logo antes do último trecho, e uma **pancada grave** na entrada do cartão (o momento mais alto).
- **A voz fica sempre 8 a 12 dB acima do fundo.** Mixagem geral em ~-18 dBFS, pico no máximo -1 dBFS.
- Os sons são gerados e mixados com Python (numpy; o scipy pode não estar instalado) e guardados em `public/sons/`. A receita completa está em `3d-remotion.md`, seção 9.

### 9. Formato e visual
- **1080×1920, 24 fps**, H.264 + AAC.
- Etiqueta **"PARTE N"** no topo, no centro (~16% da altura): fundo vermelho, texto branco em negrito, condensado e em caixa alta.
- **Acabamento cartoon**: 3D low-poly com sombreamento chapado, ou 2D vetorial chapado. Personagens com cabeça grande e olhos grandes e expressivos.
- **Paleta própria por série**: uma cor quente para o lugar "seguro" e uma cor fria e estranha para a ameaça, que **vai invadindo o quadro** conforme a história avança.
- **Terror de verdade, sem violência explícita** (decisão do usuário em 06/12/2026): o medo tem que dar frio na barriga, mas ninguém se machuca na tela. As pessoas somem, são puxadas, ficam. O medo vem do que não se explica e do que chega perto quando você não olha.

### 10. Revisão antes de entregar
- Extrair quadros dos momentos principais (gancho, cada virada, dilema e cartão) e conferir:
  - se cada um se entende em 1 s;
  - se a legenda está legível e não cobre o rosto que fala;
  - se as mãos e o corpo do POV estão visíveis;
  - se o cartão está correto.
- Ouvir o mix: a voz precisa estar sempre acima do fundo.
- Corrigir o que não estiver claro antes de entregar.

---

## Como o projeto está organizado
- `src/cenas/` → as cenas (componentes Remotion). Cada vídeo é uma `<Composition>` em `src/Root.tsx`.
- `public/vozes/`, `public/sons/` → áudios usados nos vídeos (cache: nunca apagar).
- `public/referencias/` → vídeos de referência. Análises em `analise/<nome>/`.
- `videos-prontos/` → MP4 finais.
- `scripts/` → `vozes.py` (ElevenLabs, Eleven v3), `transcrever.mjs` (Whisper, PT), `analisar_audio.py` (medidas de som).
- `.env` → `ELEVENLABS_API_KEY` (nunca publicar e nunca mostrar no chat).

## Comandos
- Estúdio (prévia): `npm run estudio`
- Renderizar: `npx remotion render <Id> videos-prontos/<nome>.mp4`
- Quadro de teste: `npx remotion still <Id> saida.png --frame=<n>`
- Python: `%LOCALAPPDATA%\Programs\Python\Python315\python.exe`
- ffmpeg completo (com filtros): `python -c "import imageio_ffmpeg as f; print(f.get_ffmpeg_exe())"`. O `npx remotion ffmpeg` é reduzido e não tem os filtros `fps`, `tile` e `select`.
- O 3D renderiza com `angle` no Windows e com `swangle` em contêiner Linux sem placa de vídeo (ver `3d-remotion.md`).
