# Engenharia reversa: referência 2, "Apocalipse no hospital"

> Estudo da **forma** (legenda, câmera, ambientação, som e ritmo). A história, os nomes (Teco, Renata),
> as falas e o hospital pertencem à referência e **nunca** devem ser copiados.

**Técnico:** 720×1280 (9:16), 30 fps, 136 s. Visto 1 quadro por segundo, mais câmera lenta (10 quadros/s) na troca de legenda, no pânico e no despertar. O som foi medido a cada 50 ms.

---

## 1. Legenda: etiqueta com o nome + fala na cor do personagem
É o que mais chama atenção e virou a regra do projeto (ver `SKILL.md`, seção Legendas).

```
   ┌────────┐
   │ RENATA │        ← etiqueta: fundo na cor do personagem, nome em caixa alta, letra escura
   └────────┘
   Teco. Leito nove. ← fala: negrito, na MESMA cor da etiqueta, contorno escuro fino + sombra
```

- **Etiqueta:** retângulo de cantos arredondados (raio ~4 px em 720), preenchido com a cor do personagem. Nome em **CAIXA ALTA**, negrito, letras espaçadas, ~60% do tamanho da fala, em cor escura (#1E2A30).
- **Fala:** logo abaixo da etiqueta, **alinhada à esquerda com ela**. Negrito, sem itálico, **na cor do personagem**, com contorno escuro fino (~2 px) e sombra suave. Sem caixa nem tarja atrás.
- **Cores medidas:** protagonista **branco #FFFFFF**; Renata **verde-menta #8FD5C9**. Ou seja, o protagonista é neutro (branco) e cada outro personagem tem uma cor clara e suave, legível no cenário escuro.
- **Posição:** o bloco fica centralizado na horizontal, com a etiqueta em ~66% da altura e a fala em ~69%. Fica abaixo do rosto de quem fala e acima das mãos e da arma. Não cobre o rosto.
- **Tamanho:** a fala ocupa até ~85% da largura numa linha só (~29 px em 720, ~44 px em 1080).
- **Uma linha só.** Frase longa vira pedaços de 2 a 6 palavras, trocados no ritmo da fala: "Até o dia que não deu mais pra" → "entrar."; "Tem uma ambulância no" → "estacionamento e eu tenho a chave."
- **Entra e sai seco**, sem animação (conferido em câmera lenta: troca de um quadro para o outro). Só some junto com a imagem quando a tela escurece.
- A etiqueta aparece **em toda fala**, mesmo quando o mesmo personagem fala várias vezes seguidas.

## 2. Por que a animação parece rica
### Ambientação que conta a história sozinha
- **Placa em tudo:** ESCADA B, LEITO 9, LEITO 7, REFEITÓRIO, FARMÁCIA, RAIO-X, PERTENCES, SAÍDA ↓. O espectador sabe onde está sem ninguém explicar, e as placas fixam a geografia (a ESCADA B do começo é a mesma do fim).
- **Bagunça com sentido:** papéis espalhados pelo chão do corredor inteiro, uma trilha de papéis vermelho-escuros que leva até o refeitório (sangue sugerido, nunca mostrado), cadeira de rodas tombada, maca largada, suporte de soro, relógio na parede.
- **Detalhes no corpo do POV:** pulseira de hospital no punho, camisola de paciente e, depois, a farda que ele encontra. A roupa muda e conta que o tempo passou.
- **Sombras antes dos monstros:** silhuetas da horda projetadas na parede (0 s e 114 s) aparecem antes de os mortos entrarem em cena.
- **Iluminação:** luzes frias de teto, cenário cinza-azulado e uma única cor quente nos personagens vivos. O lugar parece abandonado.

### Objetos que viram contagem e dilema
- A arma aparece na mesa (35 s), ele conta "Seis balas. Só seis." (38 s) e, no fim, "Quatro balas...". **A munição é o relógio da história.**
- O bilhete da mãe aparece **em destaque no centro**, com o fundo escurecido (101–104 s), em vez de zoom. A ambulância e a chave são citadas antes do dilema.
- O cartão final repete o que está em jogo, em amarelo, embaixo das opções: "Quatro balas." → "Dez mortos."

### Câmera
- **Plano contínuo.** Não há cortes secos: só escurecimentos (3 s, 42 s, 113 s) para pular no tempo, e um **piscar de olhos** (10 s, a tela escurece e volta) no despertar.
- **Começa pelo fim (flash-forward):** 0–3 s mostram o clímax (contagem "Três... dois..." na porta da escada), depois a tela preta "10 HORAS ANTES" e a história alcança essa cena aos 114 s e segue além dela.
- **Despertar deitado:** câmera olhando o teto, mãos amarradas na cama; ele vira a cabeça e se senta. O espectador "acorda" junto.
- **As mãos fazem tudo:** empurram a porta, pegam a arma, se erguem em pânico, seguram a arma apontada (que vira a "mira" no centro do quadro, como num jogo).
- **Olhar para baixo mostra o corpo** (barriga, pés, roupa). Nos sustos a câmera **recua** e cambaleia (27–29 s) e a cabeça vira rápido para o corredor.
- **Personagem se mostra pela abertura:** Renata aparece primeiro pelo vidro da porta, depois a porta abre e ela fica de braços erguidos. A revelação é em camadas.
- **Clímax em névoa:** antes do cartão, a imagem clareia e fica nebulosa (131–132 s), e o cartão entra por cima do último quadro escurecido.

### Personagens
- A boca só se mexe em quem fala. A expressão muda (olhos arregalados, sobrancelha) a cada fala.
- Os vivos têm uma cor quente; os mortos são escuros, sujos e quase sem cor.
- A atitude muda com a cena: braços erguidos (rendição), braços baixos (confiança), vira de lado (aponta o perigo).

### Falas
- ~60 falas em 130 s, quase sem silêncio. O **protagonista fala muito**: pergunta ("Tem alguém aí?"), reage ("Que porra é essa?!", "Não, não, não, não!"), pensa alto ("O que era aquilo...?") e repete a frase quando está em choque.
- As falas se respondem como num jogo de pingue-pongue: pergunta curta → resposta curta → nova informação.
- Palavrão só em pico de susto.

## 3. Som (medido)
- **Ambiente nunca some:** o fundo fica entre -30 e -35 dB o vídeo todo (zumbido de hospital e luz fluorescente). Silêncio total só nas telas pretas (5 s e 42 s).
- **Efeito em cada ação:** ~45 impactos em 130 s (um a cada ~3 s), como passos, porta batendo, papel, arma e grunhidos, sempre junto com a imagem.
- **O tiro é o som mais alto do vídeo** (-7 dB aos 121 s; no flash-forward, -9,5 dB aos 1,75 s).
- **Final caótico:** de 123 a 130 s o fundo sobe para -14 dB (horda e trilha juntas) e depois cai quando o cartão entra.
- A voz fica sempre acima do fundo.

## 4. Estrutura
| Tempo | O que acontece |
|---|---|
| 0–3 s | Flash-forward: clímax na porta, contagem |
| 3–6 s | Tela preta "10 HORAS ANTES" |
| 6–12 s | Título da série no topo; acorda amarrado na cama, pisca, chama alguém |
| 12–34 s | Explora o corredor vazio; abre o refeitório: primeiro morto (1ª virada ~25 s); foge em pânico |
| 35–42 s | Acha a farda e a arma, conta as balas |
| 43–75 s | Vai até a farmácia; uma sobrevivente pela janela da porta; rendição; conversa |
| 76–112 s | Ela explica o que houve (2ª virada), entrega o bilhete da mãe (3ª virada), plano da ambulância, mas há um morto na escada |
| 113–131 s | Volta ao começo: abre a porta, atira, o tiro atrai a horda, corre, ela fica para trás |
| 132–136 s | Cartão "O QUE O TECO FAZ?", duas opções, "Comenta aqui 👇", contagem em amarelo |

Lições: o cartão usa o **nome do protagonista** na pergunta; a contagem (balas, mortos) aparece no cartão; a escolha separa os dois personagens que o público acabou de conhecer.
