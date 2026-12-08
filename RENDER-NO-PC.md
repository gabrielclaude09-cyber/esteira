# Renderizar o vídeo final no PC (com placa de vídeo)

Na nuvem não há placa de vídeo: o 3D sai a ~2,5 s por quadro (~1h40 por episódio).
No PC, com a placa de vídeo, deve levar de 5 a 15 minutos. O Claude continua fazendo tudo na nuvem
(roteiro, vozes, som, animação, revisão); no PC só roda o render final.

## Uma vez só (instalar)
1. Instale o **Node.js LTS** (https://nodejs.org) e o **Git** (https://git-scm.com). Aceite as opções padrão.
2. Abra o **PowerShell** (ou o Terminal, no Mac) e baixe o projeto:
   ```
   git clone https://github.com/gabrielclaude09-cyber/esteira.git
   ```
   (o repositório é privado: o Git pede para entrar na sua conta do GitHub.)

## A cada episódio
O Claude avisa o nome do ramo, da série e do episódio. Exemplo da Noite Feliz, Parte 2:
```
cd esteira
git fetch
git checkout claude/project-thread-nk2qy0
git pull
cd series/noite-feliz
npm ci
npx remotion render Ep02 out/ep02.mp4
```
- `npm ci` só demora na primeira vez de cada série (baixa as bibliotecas).
- Na primeira vez o Remotion também baixa um navegador próprio (~100 MB). É normal.
- O vídeo sai em `series/noite-feliz/out/ep02.mp4`.
- Para assistir e mexer no tempo antes de renderizar: `npx remotion studio` (abre no navegador).

## Se der problema
- **"npx não é reconhecido"**: feche e abra o PowerShell depois de instalar o Node.
- **Imagem preta ou 3D faltando**: rode com `--gl=swangle` no fim do comando (mais lento, mas sem placa de vídeo).
- **Muito lento**: confira se o PC está na tomada (notebook economiza a placa de vídeo na bateria).

O `remotion.config.ts` de cada série já escolhe sozinho: na nuvem usa o modo sem placa de vídeo, no PC usa a placa (`angle`).
