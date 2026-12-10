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

## Vida das séries (decisão do Gabriel, 08/12/2026)
- Séries não têm número fixo de episódios. Série fraca: 2 a 3 eps; se algum performar, continua.
- Série que performa no ep01 ou ep02 continua até a audiência cair. Caiu 2 eps seguidos: a série acaba.
- Por isso, cada episódio precisa de um problema novo (o roteirista guarda "Problemas já usados" na bíblia).
- Antes de cada novo episódio, perguntar ao Gabriel como foram as views e qual opção venceu; anotar em "Desempenho" no `docs/estado.md`.

## Rodando no PC do Gabriel (Windows)
- A sessão do PC é **só de render**: use a skill `render-pc` (baixa o episódio pronto, renderiza na qualidade máxima, entrega em `entregas/<serie>/`).
- As skills foram escritas para a nuvem. No PC:
  - Entregas que iam para `/mnt/project-files/<serie>/` vão para `entregas/<serie>/` na raiz do repo (pasta fora do git). Diga ao Gabriel o caminho do arquivo.
  - Use `python` em vez de `python3`. Os `.sh` rodam no Git Bash (`"C:\Program Files\Git\bin\bash.exe" scripts/arquivo.sh`).
  - O render usa a placa de vídeo (`remotion.config.ts` e os `scripts/*.mjs` detectam nuvem x PC sozinhos). Se sair preto, rode com `--gl=swangle`.
- Para conferir o PC: `powershell -ExecutionPolicy Bypass -File scripts\verificar-pc.ps1`.

## Onde cada série está (08/12/2026)
- **Noite Feliz** (`series/noite-feliz`): Parte 3 (ep03, "Debaixo da cama") PRONTA PARA RENDERIZAR no PC (composição `Ep03`), no ramo `claude/project-thread-26aeiy` (09/12). Parte 2 aprovada (08/12); a composição Ep02 saiu do Root (volta pelo git).
- **Show de Calouros** (`series/show-de-calouros`): ENCERRADA (09/12, série fraca; o Gabriel não quer gastar mais com ela).
- **As Duas Cidades** (`series/duas-cidades`): ep03 "O farol" (FINAL DA SÉRIE) PRONTO PARA RENDERIZAR no PC (composição `Ep03`), no ramo `claude/project-thread-e7hr36` (10/12). O ep02 saiu do Root (volta pelo git, commit b4e39d6). O ep01 foi feito fora da esteira.
- **Quem Matou Moisés?** (`series/quem-matou-moises`): série nova (10/12). Ep01 em produção no ramo `claude/project-thread-3253dl`. Cenário: base-favela (`base-cenarios/src/cenarios/favela.tsx`). Voz do Moisés carioca natural (pedido da bíblia).
- Ramo com tudo: `claude/project-thread-kwvobf` (inclui o 38xrw2 inteiro, o nk2qy0, o ep02 de As Duas Cidades, as trilhas em paralelo e a caixa de ferramentas de cenário cheio de 09/12).
