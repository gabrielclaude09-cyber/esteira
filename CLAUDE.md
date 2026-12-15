# Esteira dos canais: o que todo Claude precisa saber

Projeto do Gabriel (fala português do Brasil; responda sempre em português, frases curtas, sem jargão).
Animações POV verticais em 3D para o canal dark, feitas em Remotion. As skills ficam em `.claude/skills/` e os subagentes em `.claude/agents/`.
Para qualquer pedido de série ou episódio ("faz o ep3", "continua de onde parou", "em que etapa estamos?"), use a skill **produtor**: ela retoma pelo `series/<serie>/docs/estado.md`.

## Aprovações (decididas pelo Gabriel)
- O Gabriel aprova só: roteiro (A2), narração (A5), som (A6), prévia animada (A8) e vídeo final (A9).
- Automáticos, pelos subagentes revisores: bíblia, decupagem, casting, fichas e thumbnail.
- Mesmo assim, ele quer VER as fichas dos personagens e imagens do cenário antes da prévia.

## Regras fixas
- Vozes e narração SEMPRE no Gemini TTS (`scripts/vozes_gemini.py` da série; chave em `GEMINI_API_KEY`). ElevenLabs só para efeitos, e só pedindo antes.
- Vozes prontas nunca são geradas de novo, a não ser que o Gabriel peça. Economizar saldo.
- Chaves de API só em variável de ambiente ou `.env`. Nunca no código nem no chat.
- O protagonista fala com sotaque neutro de capital (paulistano). Nada de R caipira ou "puxado".
- Voz do protagonista normal e sólida, sem pressa e sem voz fina; emoção forte só nos picos marcados no roteiro; nunca acelerar a fala dele (10/12).
- Roteiros com no máximo ~35 falas / ~170 palavras (o Gemini fala devagar, ~2,7 s por fala). Episódio de 90 a 115 s.
- Cenários SEMPRE cheios: no mínimo 20 elementos por lugar, entre pessoas e objetos (decisão de 09/12). Biblioteca em `modelos/bairro.tsx`.
- Base fixa de cenários (10/12): antes de construir um lugar, veja se ele já existe em `base-cenarios/` (skill `cenografo`). A geometria da base nunca muda; a série muda só hora, clima, estado e o que põe nos pontos de encaixe.
- Base fixa de personagens (10/12): personagem = arquétipo travado de `base-personagens/` + uma camada de cores e roupas da série (`base-personagens/LEIA.md`). Nada de modelar corpo do zero.
- Mãos sempre com dedos. Sem luz verde perto de rostos. Sem cortes até o cartão. Terror sem violência explícita.
- O render final roda no PC do Gabriel, na placa de vídeo, sempre na qualidade máxima, pela skill `render-pc` (decisão de 08/12). A produção continua na nuvem.
- O Gabriel revisa pelo CELULAR: entregue MP4 H.264 leve (720x1280, crf 24, `+faststart`), MP3 e JPG.
- Apagar = mandar para a Lixeira. Nunca copiar a referência ZUMBIDO. Moyses aparece só no @ e no nome do banner.
- Commit e push depois de cada etapa.
- Vídeo final (A9) aprovado: limpar os eps anteriores com `modelos/limpar_episodios.py` (passo do produtor). Conversas autocompactam em 150 mil tokens (`.claude/settings.json` no PC; variável `CLAUDE_CODE_AUTO_COMPACT_WINDOW` no ambiente da nuvem).

## Vida das séries (decisão do Gabriel, 08/12/2026)
- Séries não têm número fixo de episódios. Série fraca: 2 a 3 eps; se algum performar, continua.
- Série que performa no ep01 ou ep02 continua até a audiência cair. Caiu 2 eps seguidos: a série acaba.
- Por isso, cada episódio precisa de um problema novo (o roteirista guarda "Problemas já usados" na bíblia).
- Antes de cada novo episódio, perguntar ao Gabriel como foram as views e qual opção venceu; anotar em "Desempenho" no `docs/estado.md`.

## Onde está cada coisa
- No PC do Gabriel (Windows) a sessão é só de render: use a skill `render-pc`, que tem as diferenças do PC.
- Em que etapa cada série está: `series/<serie>/docs/estado.md` (nunca guarde isso aqui, fica velho).
- Arquivos grandes (mais de ~20 KB: `tempos.json`, `favela.tsx`, `Personagem.tsx`, cenas `epNN.tsx`, bíblias): não abra inteiros. Use o resumo, o `LEIA.md`, `grep -n` e a leitura por trecho (ver "Ler pouco" em `regras-da-casa.md`).
