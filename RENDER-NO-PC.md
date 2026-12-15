# Renderizar o vídeo final no PC (com placa de vídeo)

A produção é feita na nuvem. No PC, uma sessão do Claude Code faz só o render, na qualidade máxima, com a skill **`render-pc`**
(`.claude/skills/render-pc/SKILL.md`): ela baixa o episódio, confere o PC, renderiza, gera a versão de celular e a thumbnail
e entrega tudo em `entregas/<serie>/`.

Primeira vez no PC: siga o `COMECAR-NO-PC.md`. Depois, a cada episódio, abra o Claude Code na pasta `esteira` e escreva:
```
Renderiza o epNN da <série> (ramo <ramo>) com a skill render-pc.
```
A nuvem avisa quando um episódio está "pronto para renderizar" e manda o ramo certo.

Se preferir rodar sem o Claude, os comandos estão na skill (passos 2 a 6).
