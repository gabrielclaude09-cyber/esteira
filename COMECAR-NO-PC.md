# Começar a esteira no PC (Windows)

Tudo o que a gente fazia na nuvem fica guardado neste repositório: as skills, os roteiros, as vozes, o som e o código das animações.
O `CLAUDE.md` traz as regras e decisões, e cada série tem o seu `docs/estado.md`. Por isso, no PC, nada se perde.

## 1. Instalar (uma vez)
Abra o **PowerShell** e rode, um de cada vez:
```
winget install OpenJS.NodeJS.LTS
winget install Git.Git
winget install Gyan.FFmpeg
winget install Python.Python.3.12
```
**Feche e abra o PowerShell** e depois rode:
```
python -m pip install numpy pillow
```
(O Python só é usado se precisar refazer a thumbnail no PC. Para renderizar bastam Node, Git e ffmpeg.)

## 2. Baixar o projeto
Na pasta onde você quer guardar (ex.: Documentos):
```
git clone https://github.com/gabrielclaude09-cyber/esteira.git
cd esteira
git checkout claude/project-thread-nk2qy0
```
O repositório é privado: o Git abre uma janela para você entrar na sua conta do GitHub.

## 3. Chave do Gemini (opcional: o PC só renderiza, não gera vozes)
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
Para renderizar, o que importa é Node, Git e ffmpeg sair `[OK]` em verde (Python e a chave do Gemini são opcionais). O que sair `[FALTA]` já mostra o comando para instalar.

## 5. Abrir o Claude Code na pasta
Abra o app do Claude para desktop, vá na aba **Code** e escolha a pasta `esteira`.
(Ou, se preferir o terminal: instale o Claude Code pelo site oficial e rode `claude` dentro da pasta.)
As skills (`produtor`, `roteirista`, `vozes`, `animador`, `editor`...) aparecem sozinhas, porque estão em `.claude/skills/`.

## 6. Primeira mensagem para o Claude (copie e cole)
```
Oi! Esta sessão no meu PC é só para renderizar os vídeos da esteira, que são produzidos na nuvem.
Leia o CLAUDE.md e a skill render-pc, rode o scripts\verificar-pc.ps1 e me diga se falta alguma coisa.
Depois renderiza o ep02 da Noite Feliz (ramo claude/project-thread-nk2qy0) na qualidade máxima, como teste.
```

## Depois, a cada episódio
A nuvem avisa "pronto para renderizar" com a série, o episódio e o ramo. Abra o Claude Code na pasta `esteira` e escreva:
```
Renderiza o epNN da <série> (ramo <ramo>) com a skill render-pc.
```
Os arquivos ficam em `esteira\entregas\<serie>\`: o vídeo final, a versão de celular e a thumbnail.
O render na placa de vídeo deve levar de 5 a 15 minutos.
