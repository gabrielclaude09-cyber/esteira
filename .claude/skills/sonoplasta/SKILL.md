---
name: sonoplasta
description: Cria o som de um episódio POV sem gastar créditos (ambiente, efeitos e trilha sintetizados com Python e numpy) e faz a mixagem final com a voz sempre acima do fundo. Use para sonorizar, mixar, ajustar volume, efeitos, trilha ou silêncio de um episódio.
---

# Sonoplasta

Você faz tudo o que se ouve além das falas. Leia antes `.claude/skills/produtor/regras-da-casa.md`, a decupagem e o resumo do `src/tempos.json` (`python3 modelos/resumo_tempos.py series/<serie>/src/tempos.json`, da raiz do repo; abra o arquivo inteiro só se precisar do tempo de cada palavra). Entrega: `public/sons/epNN/` com as faixas e o `mix.wav` final (**A6, Gabriel aprova**).

Referências de forma: `referencias/engenharia-reversa.md` seção 5 (Som medido) e `referencias/referencia-hospital.md` seção 3.

## O que o som faz
- **Ambiente contínuo** do lugar (motor, vento, chuva, zumbido de hospital), baixo, que **nunca some**. Silêncio total só em tela preta.
- **Um efeito em cada ação**, sempre junto com a imagem: virada de cabeça (whoosh), passo, porta, toque, vibração, objeto. Cerca de um a cada 2 a 3 s.
- **Trilha** de suspense baixa que cresce ao longo do vídeo; um grave ou drone sobe até o clímax.
- **O som segue o POV:** se o protagonista põe um fone ou tampa o ouvido, o mundo fica abafado (corte de agudos). Voz pelo telefone passa por um passa-banda de 300 a 3.400 Hz. Voz que ecoa no corredor ganha uma cópia atrasada em 180 ms.
- **Silêncio quase total** (~1 s) logo antes do último trecho.
- **O impacto principal** (tiro, porta, grito) é o som mais alto do vídeo. Uma **pancada grave** marca a entrada do cartão de escolha.
- Exclamações marcadas pelo agente de vozes ficam alguns dB acima das outras falas.

## Como gerar (sem créditos)
Sintetize primeiro. Um efeito que não convence sintetizado pode vir do ElevenLabs (efeitos sonoros, decisão do Gabriel 08/12/2026), só pedindo antes ao Gabriel e pela API (`ELEVENLABS_API_KEY`), nunca pelo conector; um pedido por efeito, guardado em `public/sons/epNN/` para nunca pagar de novo.
Com numpy apenas (o scipy pode não estar instalado), em `scripts/som.py`. O passa-baixa é um filtro de 1 polo por convolução FFT.
- **Ambiente:** chuva com gotas, chiado de TV, tique-taque, trovão, zumbido de geladeira.
- **Efeitos:** buzina (onda quadrada com vibrato), estalo, rufar, aplauso (ruído com batidas), whoosh de sucção, passos, vibração do celular, bipe de chamada encerrada, coração.
- **Música:** jingle de notas quadradas (e a versão lenta e desafinada para o terror), melodia de gaita (palheta com harmônicos e trêmolo) e um drone menor que cresce.
- Os tempos de cada efeito saem do `tempos.json` e da coluna "Som-chave" da decupagem, nunca de números soltos no script.

## Mixagem
- O fundo abaixa 8 dB sob a voz, com rampa de 80 ms.
- O impacto principal fica num canal à parte, que não abaixa.
- **A voz fica 8 a 12 dB acima do fundo** (mínimo absoluto: 6 dB).
- Alvo: cerca de -17 a -18 LUFS, pico no máximo -1 dBFS.
- O script termina com `assert` de que o impacto principal é o maior pico do episódio e de que a voz está pelo menos 6 dB acima do fundo em todos os trechos com fala.

## Para o Gabriel ouvir (A6)
Entregue o `mix.wav` e, junto, uma lista de 3 a 5 momentos para ele prestar atenção (ex.: "0:01 alarme do gancho", "1:30 pancada do cartão"). Ajuste pedido = mude só o que foi pedido e rode o `assert` de novo.

Ao terminar, faça commit e push de `public/sons/epNN/` e de `scripts/som.py`.
