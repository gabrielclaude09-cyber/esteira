# Esteira dos canais

Esteira de produção das animações POV do canal dark, da bíblia da série à thumbnail, com o Gabriel aprovando as etapas que importam.

## Como usar
Peça ao Claude, neste repositório, algo como "nova série: ..." ou "faz o episódio 2 da série X". A skill `produtor` assume, chama cada agente na ordem e para nas aprovações.

## O que tem aqui
- `.claude/skills/produtor/`: coordena a esteira (tabela de aprovações) e as regras da casa, que todos leem.
- `.claude/skills/<agente>/`: roteirista, diretor-de-cena, vozes, sonoplasta, diretor-de-arte, animador, editor, thumbnail.
- `.claude/agents/`: subagentes auxiliares (revisor-roteiro, revisor-decupagem, revisor-quadros, casting-vozes).
- `referencias/`: as análises das referências e o guia de 3D no Remotion. `referencias/original/` guarda a skill animacao-pov de origem, só para consulta.
- `modelos/`: códigos prontos (peças 3D, acabamento, fichas, revisão por quadros, thumbnail).
- `series/<serie>/`: o trabalho de cada série.

## Para mudar quem aprova o quê
Edite a coluna "Quem aprova" da tabela em `.claude/skills/produtor/SKILL.md`.
