# Exemplo: rua de bairro densa (09/12/2026)
Três quadros de teste da biblioteca `modelos/bairro.tsx` (rua no asfalto, debruçado na janela do carro com lanterna, olhando para cima).
Resultado: `referencias/folhas/rua-densa-teste.jpg`. Render na nuvem: ~6 s por quadro (1080x1920, swangle).

Para rodar numa série que tenha `src/mundo/` (pecas, acabamento, Personagem com BracoPOV):
1. copie `modelos/bairro.tsx` para `src/mundo/bairro.tsx` e `Rua.tsx` para `src/Rua.tsx`;
2. registre a composição como em `index.ts` e rode `npx remotion still src/index.ts Rua qa/rua-0.png --frame=0`.
