# Design — Rafsberry Valley (Jogo de Dia dos Namorados)

**Data:** 2026-06-12
**Branch:** feature/jogo-namorados
**Arquivos afetados:** `game.html`, `index.html`

## Contexto

O jogo de RPG pixel-art (`game.html`, arquivo único com canvas 320×240) está funcional de
ponta a ponta: senha → intro na casa → coleta de 3 chaves (memória, esteira, puzzle) →
final com carta. Este design cobre as correções e melhorias acordadas antes da entrega.

A carta final (`LETTER_TEXT`) **permanece com placeholder** — o Rômulo atualiza o texto
depois, fora deste escopo.

Referência visual dos personagens: `assets/game/puzzle_photo.jpeg` (ilustração do casal).

## A. Navegação no index.html

Barra fixa no topo com exatamente dois botões, da esquerda para a direita:

1. **"Sobre"** — destacado como página ativa (o index é a página "Sobre"). Não navega.
2. **[Coração rosa pixelado]** — SVG pixel-art rosa (tons `#E91E63`/`#e8a0bf`), sem
   rótulo, link para `game.html`.

Estilo da barra: fundo creme translúcido com blur, borda dourada sutil, coerente com a
paleta atual do site. Ajustar padding do hero para a barra não cobrir conteúdo. Mobile:
mesma barra compacta (sem hambúrguer).

## B. Fluxo de telas do jogo

**Senha (05/10/2018) → Menu principal → Jogo.**

Menu principal "Rafsberry Valley", estilo tela de título de Stardew Valley:

- Fundo: paisagem pixelada (céu, colinas, elementos do jogo).
- Logo "Rafsberry Valley" desenhado em pixel-art via código (letras com contorno,
  framboesa como detalhe, animação sutil de flutuação).
- Botão "Jogar" inicia o jogo.
- **Slots para assets externos** (usar se existirem, senão fallback):
  - `assets/game/title.png` → substitui o logo desenhado.
  - `assets/game/menu_music.mp3` → toca em loop no menu; senão, chiptune atual.

## C. Sprites dos personagens

Corrigir o bug em `drawCharSprite` (seção 10): os branches de cabelo `old`/`short`/
`regular` nunca definem `fillStyle = ch.hair` e herdam a cor da boca (`#cc6666`) —
causa dos cabelos rosas.

Completar `CHARS` (seção 5): `romulo` e `duda` não têm `pants`/`shoe` (pernas pintadas
com a cor da sombra) e `duda` não tem flag de cabelo correta.

Aparência alvo (referência: ilustração do puzzle):

| Personagem | Cabelo | Pele | Roupa |
|---|---|---|---|
| Rafa | Longo castanho-escuro ondulado | atual | atual |
| Rômulo | Castanho escuro ondulado/cacheado | Bege amarronzado claro (não `#8d5524`) | Camisa clara/creme |
| Duda | Loiro preso em coque | atual | atual |
| Sra. Aquarius | Grisalho preso em coque | atual | atual (vestido + avental) |

Todos os sprites ganham **braços** (2px nas laterais, balanço sincronizado com as pernas
ao andar, parados em repouso). Proporção levemente chibi (cabeça maior) e contornos
consistentes em todos.

## D. Mapa e cenário

- **Town:** remover os 2 caminhos trilhados que não levam a destino algum; manter apenas
  o caminho para a praça e os acessos às portas (casa, casa da Duda, Aquarius).
- **Praça (plaza):** redesenhar para leitura imediata como praça — fonte central, bancos
  ao redor, canteiros de flores, caminhos convergindo ao centro. A zona de interação do
  puzzle passa a ser **qualquer tile adjacente** ao monumento/local do puzzle (hoje exige
  tiles específicos).

## E. Interação

- Adicionar **F** como tecla de interação (junto com Espaço/Enter/E) — em
  `updatePlayer`, `updateDialogue` e demais pontos que leem `justPressed`.
- Indicador acima do alvo interagível: `!` atual + **badge pixelado da tecla `[F]`**.

## F. Mini-games

### Puzzle (seção 19)
Trocar o modo clique-seleciona-clique-encaixa por **arrastar-e-soltar**:

- Mesmo padrão de eventos mouse+touch já usado na esteira (`mousedown/move/up` +
  `touchstart/move/end`).
- Peça segue o cursor/dedo durante o arrasto; soltar sobre um slot com tolerância
  generosa encaixa; soltar fora retorna a peça suavemente ao painel.
- Peça em slot errado não trava: visual de rejeição suave e retorno ao painel.
- Vitória, recompensa de chave e diálogos mantidos.

### Esteira / Cozinha (seção 18)
- Adicionar ingrediente **creme** (ícone: bisnaga de creme) à esteira.
- Nova ordem correta: **Massa → Creme → Chocolate → Morango**.
- Atualizar o diálogo da Sra. Aquarius com a receita completa.
- **Remover a lista de receita exibida no canto da tela** durante o jogo — a ordem é
  dita apenas no diálogo (memorizar é parte do desafio). Vidas/feedback continuam.

## G. Final do jogo

### Cena final (seção 20, fase 3)
Pôr do sol pixel-art em camadas:

- Céu em gradiente com sol se pondo; estrelas surgindo no topo.
- Silhuetas de colinas e da cidadezinha do jogo ao fundo.
- Campo de flores no primeiro plano, posicionadas acima da linha do chão.
- Casal de **mãos dadas** (braços se encontrando), olhando o pôr do sol.
- Corações flutuantes **desenhados em pixel-art** (sem emoji via `fillText`).
- Fogos pixelados (blocos, não círculos suaves).
- Textos ("Eu amo você" / "Rafa ❤️" / "Feliz Dia dos Namorados!") em posições fixas,
  sem derivar com o offset do céu.

### Menu final (substitui o "Pressione ESPAÇO" + `location.reload()`)
Três botões gigantes na tela:

1. **Baixar a Carta** — abre layout de impressão caprichado (papel creme, tipografia
   Playfair, selo de coração) e dispara o diálogo de impressão do navegador → salvar
   como PDF.
2. **Jogar Novamente** — reinicia o estado do jogo sem pedir a senha de novo.
3. **Voltar ao Menu Principal** — retorna à tela de título Rafsberry Valley.

## Fora do escopo

- Texto real da carta (placeholder mantido; estrutura pronta para troca de `LETTER_TEXT`).
- Persistência de progresso (sessionStorage).
- Spritesheets em PNG (renderer permanece programático).
- Arquivos de música (o Rômulo adiciona os áudios; o código só prevê os slots).

## Critérios de aceite

1. Navbar do index com 2 botões; coração leva ao jogo.
2. Senha correta leva ao menu Rafsberry Valley; "Jogar" inicia o jogo.
3. Nenhum personagem com cabelo rosa; cores conforme tabela; todos com braços e pernas
   visíveis.
4. Town sem caminhos mortos; praça reconhecível com fonte/bancos/canteiros; puzzle
   ativável de qualquer tile adjacente.
5. F interage; indicador `! [F]` aparece sobre alvos interagíveis.
6. Puzzle 100% arrastável (mouse e touch), sem cliques perdidos.
7. Esteira com 4 ingredientes corretos na ordem Massa → Creme → Chocolate → Morango e
   sem lista de receita na tela.
8. Final: cena nova + menu com Baixar a Carta (PDF via impressão), Jogar Novamente e
   Voltar ao Menu — sem `location.reload()` nem nova senha.
