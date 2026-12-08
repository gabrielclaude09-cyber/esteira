# Começar a esteira no PC (Windows)

Tudo o que a gente fazia na nuvem fica guardado neste repositório: as skills, os roteiros, as vozes, o som e o código das animações.
O `CLAUDE.md` traz as regras e decisões, e cada série tem o seu `docs/estado.md`. Por isso, no PC, nada se perde.

## 1. Instalar (uma vez)
Abra o **PowerShell** e rode, um de cada vez:
```
winget install OpenJS.NodeJS.LTS
winget install Git.Git
winget install Python.Python.3.12
winget install Gyan.FFmpeg
```
**Feche e abra o PowerShell** e depois rode:
```
python -m pip install numpy pillow
```

## 2. Baixar o projeto
Na pasta onde você quer guardar (ex.: Documentos):
```
git clone https://github.com/gabrielclaude09-cyber/esteira.git
cd esteira
git checkout claude/project-thread-nk2qy0
```
O repositório é privado: o Git abre uma janela para você entrar na sua conta do GitHub.

## 3. Chave do Gemini (para as vozes)
Pegue a chave em https://aistudio.google.com (API keys) e rode, trocando `SUA_CHAVE`:
```
setx GEMINI_API_KEY "SUA_CHAVE"
```
Feche e abra o PowerShell. **Nunca cole a chave no chat.**

## 4. Conferir se está tudo certo
Dentro da pasta `esteira`:
```
powershell -ExecutionPolicy Bypass -File scripts\verificar-pc.ps1
```
Tudo deve sair `[OK]` em verde. O que sair `[FALTA]` já mostra o comando para instalar.

## 5. Abrir o Claude Code na pasta
Abra o app do Claude para desktop, vá na aba **Code** e escolha a pasta `esteira`.
(Ou, se preferir o terminal: instale o Claude Code pelo site oficial e rode `claude` dentro da pasta.)
As skills (`produtor`, `roteirista`, `vozes`, `animador`, `editor`...) aparecem sozinhas, porque estão em `.claude/skills/`.

## 6. Primeira mensagem para o Claude (copie e cole)
```
Oi! Estou continuando no meu PC a esteira dos canais que a gente fazia na nuvem.
Leia o CLAUDE.md e o COMECAR-NO-PC.md, rode o scripts\verificar-pc.ps1 e me diga se falta alguma coisa.
Depois use a skill produtor e me diga em que etapa está cada série.
Lembre da regra das séries: sem número fixo de episódios, continua enquanto tiver audiência, e cada episódio traz um problema novo.
Antes de começar qualquer episódio, instale as dependências da série com npm ci.
```

## Depois, a cada episódio
É só pedir no chat, como antes: "faz a Parte 3 da Noite Feliz", "continua o Show de Calouros".
O Claude para nas mesmas aprovações (roteiro, narração, som, prévia e vídeo final).
O render final, agora com a placa de vídeo, deve levar uns 5 a 15 minutos (o passo a passo está em `RENDER-NO-PC.md`).
