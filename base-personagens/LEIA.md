# Base fixa de personagens (3D)

Corpo travado por arquétipo + camada da série (dado). Padrão e regras: `PADRAO.md`.

## Arquivos
- `src/corpo.tsx`: os 12 arquétipos (`ARQUETIPOS`), mãos com dedos, olhos, pernas, calçados e tecidos. **Nunca muda.**
- `src/Personagem.tsx`: o tipo `Camada` (o que a série preenche) e os componentes `Personagem` e `BracoPOV`.
- `src/elenco.ts`: as camadas prontas de Noite Feliz e As Duas Cidades (exemplos para copiar) e os arquétipos crus.
- `src/Fichas.tsx` + `scripts/fichas.mjs`: as fichas (corpo inteiro e rostos).

## Usar numa série
1. Copie `corpo.tsx`, `Personagem.tsx`, `acabamento.tsx` e `pecas.tsx` para `series/<serie>/src/mundo/base/`, sem editar.
2. Escreva `series/<serie>/src/mundo/elenco.ts` com uma `Camada` por personagem (arquétipo + cores da bíblia). Copie um bloco de `src/elenco.ts`.
3. Na cena: `<Personagem c={ELENCO.davi} p={[0,0,-2]} ry={0.3} boca={b} olhos="arregalado" bracoD={[0.6,0.2]} maoD={<Celular/>} />`; câmera POV: `<BracoPOV c={ELENCO.davi} lado={1} mao={[...]} />`.
4. Peça que não existe no vocabulário (`Peca`, `Cabelo`, `Tecido`): acrescente aqui na base, uma vez, e copie de novo. Corpo diferente = arquétipo novo, com o ok do Gabriel.

## Rodar
- `npm install` uma vez (ou, na nuvem, `ln -s ../base-cenarios/node_modules node_modules`).
- Fichas: `node scripts/fichas.mjs [arquetipos noite-feliz duas-cidades] [--para=/mnt/project-files/base-personagens]` (~4 s por quadro na nuvem). Saem em `qa/` e as de celular em `qa/celular/`.
