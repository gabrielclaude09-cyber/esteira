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

## Combinações decididas (07/12/2026)
| Etapa | Agente | Quem aprova |
|---|---|---|
| A1 Bíblia da série (1x por série) | roteirista | automático (revisor-roteiro); vai junto com o roteiro do ep01 |
| A2 Roteiro | roteirista | **Gabriel** |
| A3 Decupagem | diretor-de-cena | automático (revisor-decupagem) |
| A4 Casting de vozes (1x por série) | vozes | automático (casting-vozes) |
| A5 Narração | vozes | **Gabriel** |
| A6 Som | sonoplasta | **Gabriel** |
| A7 Fichas dos personagens (1x por série) | diretor-de-arte | automático (revisor-quadros) |
| A8 Prévia animada (~30 s) | animador | **Gabriel** |
| A9 Vídeo final | editor | **Gabriel** |
| A10 Thumbnail | thumbnail | automático (revisor-quadros), entregue junto com o vídeo |

Outras decisões: a bíblia fica com o roteirista; a decupagem é um agente próprio; 3D é o padrão do canal; a produção roda na nuvem; o diretor de arte constrói os personagens e cenários 3D. O agendamento de posts ainda não está na esteira.
