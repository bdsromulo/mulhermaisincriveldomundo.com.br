# Rafsberry Valley Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Corrigir e polir o jogo de Dia dos Namorados (sprites, mapa, mini-games, menu principal, cena final, menu final) e adicionar navegação no site.

**Architecture:** Tudo vive em dois arquivos estáticos: `game.html` (jogo completo em um IIFE com canvas 320×240, seções numeradas por comentário) e `index.html` (site Tailwind via CDN). Não há build nem testes automatizados — verificação é manual no navegador (abrir o arquivo, jogar o trecho afetado). Spec: `docs/superpowers/specs/2026-06-12-rafsberry-valley-design.md`.

**Tech Stack:** HTML + Canvas 2D + JS vanilla (sem dependências). Tailwind CDN no index.

**Como verificar cada task:** abrir `game.html` no navegador (duplo clique ou `Start-Process game.html`), senha `05/10/2018`. Para pular direto a um ponto do jogo, use o console do DevTools — o jogo roda num IIFE, então as variáveis não são acessíveis; navegue jogando (o jogo é curto). Cada task termina com commit.

---

### Task 1: Sprites — corrigir cabelo rosa, pernas invisíveis e adicionar braços

**Files:**
- Modify: `game.html` seção 5 (CHARS, ~linha 339) e seção 10 (drawCharSprite, ~linha 625)

**Contexto dos bugs:**
1. Em `drawCharSprite`, os branches de cabelo `old`/`short`/`else` nunca fazem `ctx.fillStyle=ch.hair` — herdam a cor da boca (`#cc6666`), por isso Rômulo, Duda e Sra. Aquarius têm cabelo rosa.
2. `romulo` e `duda` em `CHARS` não têm `pants`/`shoe` — `ctx.fillStyle=undefined` é ignorado e as pernas saem com a cor da sombra.
3. Nenhum sprite tem braços.

- [ ] **Step 1: Substituir o bloco CHARS inteiro**

Localizar (linhas ~339-344):

```js
const CHARS={
  rafa:{skin:C.rafaSkin,hair:C.rafaHair,top:C.rafaTop,pants:C.rafaPants,shoe:C.rafaShoe,hairLong:true,small:true},
  romulo: {skin:'#8d5524',top:'#4a6b8c',hair:'#2b1d14',hairLong:false,big:true},
  duda:   {skin:'#ffdbac',top:'#e0e0e0',hair:'#e8d054',hairLong:false,big:false},
  sra_aquarius:{skin:C.sraSkin,hair:C.sraHair,top:C.sraDress,pants:C.sraDress,shoe:C.sraShoe,hairLong:false,apron:true,old:true},
};
```

Substituir por (pele do Rômulo bege amarronzada clara, camisa creme, cabelos por estilo):

```js
const CHARS={
  rafa:{skin:C.rafaSkin,hair:C.rafaHair,top:C.rafaTop,pants:C.rafaPants,shoe:C.rafaShoe,hairStyle:'long',small:true},
  romulo:{skin:'#e0b48a',hair:'#3a2a1a',top:'#f0ead8',pants:'#3d3d5c',shoe:'#2c2c2c',hairStyle:'wavy',big:true},
  duda:{skin:'#ffdbac',hair:'#e8c97a',top:'#e0e0e0',pants:'#4a6fa5',shoe:'#3d3d3d',hairStyle:'bun'},
  sra_aquarius:{skin:C.sraSkin,hair:'#cfcfcf',top:C.sraDress,pants:C.sraDress,shoe:C.sraShoe,hairStyle:'bun',apron:true},
};
```

- [ ] **Step 2: Adicionar braços em drawCharSprite**

Logo APÓS o bloco "Apron for Sra. Aquarius" (após a linha `ctx.fillRect(px+ox+2,bodyTop+2,w-4,1);` e o `}` que fecha o `if(ch.apron)`), inserir:

```js
  // Arms (balançam ao andar)
  const armY=bodyTop+1, armH=6;
  function drawArm(ax,off){
    ctx.fillStyle=ch.top;
    ctx.fillRect(ax,armY+off,2,2);
    ctx.fillStyle=ch.skin;
    ctx.fillRect(ax,armY+2+off,2,armH-2);
  }
  if(dir==='left'){
    drawArm(px+ox-2,legAnim);
  }else if(dir==='right'){
    drawArm(px+ox+w,legAnim);
  }else{
    drawArm(px+ox-2,legAnim?1:0);
    drawArm(px+ox+w,legAnim?0:1);
  }
```

- [ ] **Step 3: Substituir o bloco de cabelo inteiro**

Localizar do comentário `// Hair` até o fechamento do último `else` (linhas ~709-748, termina em `ctx.fillRect(headX+headW-4,headY-3,3,2);` seguido de `}`). Substituir tudo por:

```js
  // Hair
  if(ch.hairStyle==='long'){
    // Cabelo longo ondulado (Rafa) — contorno, depois preenchimento
    ctx.fillStyle='#1a1a2e';
    ctx.fillRect(headX-2,headY-3,headW+4,5);
    ctx.fillRect(headX-3,headY,3,headH+7);
    ctx.fillRect(headX+headW,headY,3,headH+7);
    ctx.fillStyle=ch.hair;
    ctx.fillRect(headX-1,headY-2,headW+2,4);
    ctx.fillRect(headX-1,headY-2,2,headH+5);
    ctx.fillRect(headX+headW-1,headY-2,2,headH+5);
    if(dir==='down'||dir==='left'||dir==='right'){
      ctx.fillRect(headX-2,headY+2,2,headH+4);
      ctx.fillRect(headX+headW,headY+2,2,headH+4);
    }
    if(dir==='up'){
      ctx.fillRect(headX-2,headY,headW+4,3);
      ctx.fillRect(headX-2,headY,2,headH+8);
      ctx.fillRect(headX+headW,headY,2,headH+8);
    }
  }else if(ch.hairStyle==='bun'){
    // Coque (Duda loira, Sra. Aquarius grisalha)
    ctx.fillStyle='#1a1a2e';
    ctx.fillRect(headX-2,headY-3,headW+4,5);
    ctx.fillRect(headX+Math.floor(headW/2)-3,headY-6,8,4);
    ctx.fillStyle=ch.hair;
    ctx.fillRect(headX-1,headY-2,headW+2,4);
    ctx.fillRect(headX-1,headY-2,2,headH-2);
    ctx.fillRect(headX+headW-1,headY-2,2,headH-2);
    ctx.fillRect(headX+Math.floor(headW/2)-2,headY-5,6,4); // coque no topo
  }else{
    // Ondulado/cacheado (Rômulo)
    ctx.fillStyle='#1a1a2e';
    ctx.fillRect(headX-2,headY-4,headW+4,6);
    ctx.fillRect(headX-2,headY-4,3,headH);
    ctx.fillRect(headX+headW-1,headY-4,3,headH);
    ctx.fillStyle=ch.hair;
    ctx.fillRect(headX-1,headY-3,headW+2,5);
    ctx.fillRect(headX-1,headY-3,2,headH-1);
    ctx.fillRect(headX+headW-1,headY-3,2,headH-1);
    // ondas no topo
    ctx.fillRect(headX+1,headY-4,2,2);
    ctx.fillRect(headX+Math.floor(headW/2)-1,headY-5,3,2);
    ctx.fillRect(headX+headW-3,headY-4,2,2);
  }
```

- [ ] **Step 4: Verificar no navegador**

Abrir `game.html`, senha `05/10/2018`. Checar:
- Rafa (jogadora): cabelo castanho-escuro longo, braços visíveis balançando ao andar.
- Andar até a casa da Duda (cidade, casa da esquerda): Duda loira com coque, pernas azuis visíveis.
- Aquarius (casa da direita): Sra. Aquarius com coque grisalho e avental.
- Interagir com a despensa até o final (ou conferir o Rômulo na cena final depois): cabelo castanho-escuro ondulado, pele bege clara, camisa creme.
- Ninguém com cabelo rosa, ninguém sem pernas.

- [ ] **Step 5: Commit**

```powershell
git add game.html; git commit -m "fix: sprites com cores corretas, coques, cabelo ondulado e bracos"
```

---

### Task 2: Tecla F como interação + indicador `! [F]`

**Files:**
- Modify: `game.html` seção 14 (~linha 908), seção 15 (~linha 1020), seção 22 (~linhas 2204-2224)

- [ ] **Step 1: Aceitar F no diálogo**

Localizar (linha ~908):

```js
  if(input.justPressed[' ']||input.justPressed['Enter']||input.justPressed['e']){
```

Substituir por:

```js
  if(input.justPressed[' ']||input.justPressed['Enter']||input.justPressed['e']||input.justPressed['f']||input.justPressed['F']){
```

- [ ] **Step 2: Aceitar F na interação do mundo**

Localizar (linha ~1020):

```js
    if((input.justPressed[' ']||input.justPressed['Enter']||input.justPressed['e'])&&state.interactCooldown<=0){
```

Substituir por:

```js
    if((input.justPressed[' ']||input.justPressed['Enter']||input.justPressed['e']||input.justPressed['f']||input.justPressed['F'])&&state.interactCooldown<=0){
```

- [ ] **Step 3: Indicador com badge da tecla**

Localizar no final de `render()` (linhas ~2216-2223):

```js
    if(showHint){
      const blink=Math.floor(Date.now()/500)%2===0;
      if(blink){
        ctx.fillStyle='rgba(255,215,0,0.8)';
        ctx.font='8px "Press Start 2P"';
        ctx.fillText('!',ft.x*T+5,ft.y*T-2);
      }
    }
```

Substituir por (em touch mostra "A", que é o botão de ação mobile):

```js
    if(showHint){
      const isTouch=window.matchMedia('(hover: none) and (pointer: coarse)').matches;
      const keyLabel=isTouch?'A':'F';
      const bx=ft.x*T+T/2-12, by=Math.max(2,ft.y*T-16);
      // badge da tecla
      ctx.fillStyle='rgba(20,15,30,0.85)';
      ctx.fillRect(bx,by,13,12);
      ctx.strokeStyle='#fff';ctx.lineWidth=1;
      ctx.strokeRect(bx+0.5,by+0.5,12,11);
      ctx.fillStyle='#fff';ctx.font='7px "Press Start 2P"';
      ctx.fillText(keyLabel,bx+3,by+9);
      // exclamação piscante
      if(Math.floor(Date.now()/500)%2===0){
        ctx.fillStyle='rgba(255,215,0,0.9)';
        ctx.font='8px "Press Start 2P"';
        ctx.fillText('!',bx+17,by+10);
      }
    }
```

- [ ] **Step 4: Verificar no navegador**

Ficar de frente para a despensa: badge `[F]` + `!` aparecem sobre o alvo; apertar F abre/avança o diálogo. Espaço/Enter/E seguem funcionando.

- [ ] **Step 5: Commit**

```powershell
git add game.html; git commit -m "feat: tecla F interage e indicador [F]+! sobre alvos"
```

---

### Task 3: Mapa town — remover caminhos mortos

**Files:**
- Modify: `game.html` seção 4, mapa `town` (~linhas 211-227)

**Contexto:** dois caminhos de terra não levam a nada: a coluna de path no x=10 (linhas 1-4, sobe da estrada principal e morre) e o conjunto x=1 (desce), linha 11 (atravessa) e x=9 (desce ao lado da casa de baixo sem alcançar a porta). A estrada principal (linha 5) leva à praça e fica.

- [ ] **Step 1: Substituir as tiles do town**

Localizar o array `tiles:parseMap([...])` do mapa `town` e substituir as 15 strings por:

```js
    tiles:parseMap([
      'GGGGGGGGGGGGGGGGGttG',
      'GGGGGGGGGGGGGGGGGttG',
      'GRRRRGGGGGGGGRRRRGtG',
      'GbwwbGGGGGGGGbwwbGGG',
      'GbbEbGFFGGGGGbbEbGsG',
      'PPPPPPPPPPPPPPPPPPPP',
      'GGGGGGGGGGGGGGGGGGGG',
      'GGGGGGGGGGGGGGGGGGGG',
      'GGGGGGGttGGGHHGGGGGG',
      'GGGGGGGttGGGGGGGGGGG',
      'GGGGGGGGGGGQQGGGGtGG',
      'GGGGGGGGGGGQQGGGGGGG',
      'GGGGRRRRRGGGGGGGGGGG',
      'GGGGbwwwbGGGGGGGGGGG',
      'GGGGGPDPGGGGGGGGGGGG',
    ]),
```

Não alterar `doors`/`interactables` do town: as portas continuam em (6,14) casa, (3,4) Duda, (15,4) Aquarius, (19,5) praça — as posições de `E`, `D` e `s` acima batem com elas.

- [ ] **Step 2: Verificar no navegador**

Na cidade: só existe a estrada horizontal (que termina na saída para a praça, borda direita) e o caminhozinho `PDP` na porta da casa. Entrar em cada porta (casa, Duda, Aquarius, praça) e voltar — tudo funciona.

- [ ] **Step 3: Commit**

```powershell
git add game.html; git commit -m "fix: remove caminhos sem destino do mapa da cidade"
```

---

### Task 4: Praça — redesign + interação ampliada do puzzle

**Files:**
- Modify: `game.html` seção 4, mapa `plaza` (~linhas 292-324) e o bloco de normalização logo após `MAPS` (~linha 328)

**Contexto:** a praça atual é quase só grama, e os interactables do puzzle (x:8-11, y:4-5) estão **desalinhados** dos tiles de monumento desenhados (placas em x:7-10) — por isso só "um pixel específico" funciona. Novo layout: monumento ao norte, fonte central, bancos e canteiros simétricos, caminhos convergindo. Interactables passam a ser os próprios tiles do monumento (interagíveis de qualquer lado, pois `tryInteract` usa o tile que o jogador encara).

- [ ] **Step 1: Substituir o mapa plaza inteiro**

Localizar o bloco `plaza:{...}` e substituir por:

```js
  plaza:{
    tiles:parseMap([
      'tGGGGGGGGGGGGGGGGGGt',
      'GGFFGGGGGGGGGGGGFFGG',
      'GGFFGGGPPPPPPGGGFFGG',
      'GGGGGGGPssssPGGGGGGG',
      'GGGGGGGPssssPGGGGGGG',
      'GGHGGGGPPPPPPGGGGHGG',
      'PPPPPPPPPPPPPPPPPGGt',
      'GGHGGGGPQQQQPGGGGHGG',
      'GGGGGGGPQQQQPGGGGGGG',
      'GGHGGGGPPPPPPGGGGHGG',
      'GGFFGGGGGGGGGGGGFFGG',
      'GGFFGGGGGGGGGGGGFFGG',
      'GGGGGGGGttGGGGGGGGGG',
      'tGGGGGGGGGGGGGGGGGGt',
      'tGGGGGGGGGGGGGGGGGGt',
    ]),
    playerStart:{x:1,y:6},
    npcs:[],
    doors:[
      {x:0,y:6,target:'town',sx:18,sy:5,dir:'left'},
    ],
    interactables:[]
  }
```

- [ ] **Step 2: Gerar os interactables do monumento por código**

Logo APÓS o bloco de normalização dos mapas (após `while(m.tiles.length<ROWS) m.tiles.push(new Array(COLS).fill(TILE.GRASS));` e o `});` que o fecha), inserir:

```js
// Monumento do puzzle na praça: interagível por qualquer lado
for(let py=3;py<=4;py++)for(let px=8;px<=11;px++){
  MAPS.plaza.interactables.push({x:px,y:py,type:'puzzle',id:'puzzle_spot'});
}
```

- [ ] **Step 3: Verificar no navegador**

Ir à praça (placa "→ Praça" na cidade, saída à direita da estrada): fonte 4×2 no centro com caminho ao redor, monumento ao norte, 6 bancos, canteiros de flores nos 4 cantos. Encostar no monumento por qualquer um dos lados (cima, baixo, esquerda, direita) e apertar F: o diálogo do puzzle abre. A porta de volta para a cidade (borda esquerda) funciona.

- [ ] **Step 4: Commit**

```powershell
git add game.html; git commit -m "feat: praca redesenhada com fonte e bancos; puzzle interagivel por todos os lados"
```

---

### Task 5: Puzzle — arrastar e soltar

**Files:**
- Modify: `game.html` seção 19 (~linhas 1718-1929): `startPuzzleGame`, `setupPuzzleClicks` (vira `setupPuzzleDrag`), `renderPuzzleGame`

**Contexto:** o modo atual é clique-seleciona-clique-encaixa, com hitboxes pequenas e rejeição dura. Novo modo: arrastar a peça (mouse e touch, mesmo padrão da esteira), soltar sobre o slot com tolerância de 8px; se for o slot certo encaixa, senão volta ao painel com som de erro.

- [ ] **Step 1: Adicionar helper de layout e reescrever startPuzzleGame**

Localizar `function startPuzzleGame(){` até o `}` antes de `let puzzleClickHandler=null;` e substituir por:

```js
function puzzleLayout(){
  const slotSize=60;
  const gridX=(W-slotSize*2-8)/2-30;
  const gridY=50;
  const panelX=gridX+slotSize*2+24;
  const panelY=50;
  const pieceH=32, pieceW=50;
  return {slotSize,gridX,gridY,panelX,panelY,pieceH,pieceW};
}

function startPuzzleGame(){
  state.screen='puzzle';
  const pieces=[
    {id:0,correctSlot:0,currentSlot:-1},
    {id:1,correctSlot:1,currentSlot:-1},
    {id:2,correctSlot:2,currentSlot:-1},
    {id:3,correctSlot:3,currentSlot:-1},
  ];
  const shuffled=[0,1,2,3];
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]]}
  pieces.forEach((p,i)=>p.displayOrder=shuffled[i]);

  state.puzzleState={
    pieces,
    slots:[null,null,null,null],
    dragged:null,   // peça sendo arrastada
    dragX:0,dragY:0,
    win:false,winTimer:0,
  };
  setupPuzzleDrag();
}
```

- [ ] **Step 2: Substituir o handler de clique por drag**

Localizar de `let puzzleClickHandler=null;` até o final de `setupPuzzleClicks` (o `}` após `canvas.addEventListener('click',puzzleClickHandler);`) e substituir por:

```js
let puzzleEvts=[];
function setupPuzzleDrag(){
  puzzleEvts.forEach(e=>canvas.removeEventListener(e.type,e.fn));
  puzzleEvts=[];

  const getMouse=(e)=>{
    const rect=canvas.getBoundingClientRect();
    const scaleX=W/rect.width,scaleY=H/rect.height;
    let cx=e.clientX,cy=e.clientY;
    if(e.touches&&e.touches.length){cx=e.touches[0].clientX;cy=e.touches[0].clientY}
    return {x:(cx-rect.left)*scaleX,y:(cy-rect.top)*scaleY};
  };

  const down=(e)=>{
    if(state.screen!=='puzzle'||!state.puzzleState||state.puzzleState.win)return;
    e.preventDefault();
    const ps=state.puzzleState;
    const m=getMouse(e);
    const L=puzzleLayout();
    // pegar peça do painel
    const available=ps.pieces.filter(p=>p.currentSlot===-1).sort((a,b)=>a.displayOrder-b.displayOrder);
    for(let i=0;i<available.length;i++){
      const py=L.panelY+i*(L.pieceH+6);
      if(m.x>=L.panelX-4&&m.x<=L.panelX+L.pieceW+4&&m.y>=py-4&&m.y<=py+L.pieceH+4){
        ps.dragged=available[i];ps.dragX=m.x;ps.dragY=m.y;
        audio.sfxCardFlip();
        return;
      }
    }
    // pegar peça já encaixada (permite reorganizar)
    for(let s=0;s<4;s++){
      if(ps.slots[s]===null)continue;
      const sx=L.gridX+(s%2)*(L.slotSize+8);
      const sy=L.gridY+Math.floor(s/2)*(L.slotSize+8);
      if(m.x>=sx&&m.x<=sx+L.slotSize&&m.y>=sy&&m.y<=sy+L.slotSize){
        const piece=ps.pieces[ps.slots[s]];
        ps.slots[s]=null;piece.currentSlot=-1;
        ps.dragged=piece;ps.dragX=m.x;ps.dragY=m.y;
        audio.sfxCardFlip();
        return;
      }
    }
  };

  const move=(e)=>{
    if(state.screen!=='puzzle'||!state.puzzleState||!state.puzzleState.dragged)return;
    e.preventDefault();
    const m=getMouse(e);
    state.puzzleState.dragX=m.x;state.puzzleState.dragY=m.y;
  };

  const up=(e)=>{
    if(state.screen!=='puzzle'||!state.puzzleState||!state.puzzleState.dragged)return;
    const ps=state.puzzleState;
    const L=puzzleLayout();
    const piece=ps.dragged;
    ps.dragged=null;
    const TOL=8;
    for(let s=0;s<4;s++){
      const sx=L.gridX+(s%2)*(L.slotSize+8);
      const sy=L.gridY+Math.floor(s/2)*(L.slotSize+8);
      if(ps.dragX>=sx-TOL&&ps.dragX<=sx+L.slotSize+TOL&&ps.dragY>=sy-TOL&&ps.dragY<=sy+L.slotSize+TOL){
        if(ps.slots[s]===null&&piece.correctSlot===s){
          ps.slots[s]=piece.id;piece.currentSlot=s;
          audio.sfxPuzzle();
          if(ps.slots.every(sl=>sl!==null)){ps.win=true;ps.winTimer=0}
        }else{
          audio.sfxWrong(); // volta pro painel (currentSlot já é -1)
        }
        return;
      }
    }
    // soltou fora: volta pro painel silenciosamente
  };

  const bind=(t,f)=>{canvas.addEventListener(t,f,{passive:false});puzzleEvts.push({type:t,fn:f})};
  bind('mousedown',down);bind('mousemove',move);bind('mouseup',up);
  bind('touchstart',down);bind('touchmove',move);bind('touchend',up);
}
```

- [ ] **Step 3: Atualizar a limpeza de eventos na vitória**

Localizar em `updatePuzzleGame` (linha ~1820):

```js
      canvas.removeEventListener('click',puzzleClickHandler);
```

Substituir por:

```js
      puzzleEvts.forEach(e=>canvas.removeEventListener(e.type,e.fn));
      puzzleEvts=[];
```

- [ ] **Step 4: Atualizar renderPuzzleGame para o drag**

Localizar `function renderPuzzleGame(){` inteira e substituir por:

```js
function renderPuzzleGame(){
  if(!state.puzzleState)return;
  const ps=state.puzzleState;
  const L=puzzleLayout();
  ctx.fillStyle=C.puzzleBg;ctx.fillRect(0,0,W,H);

  ctx.fillStyle=C.uiSpeaker;ctx.font='8px "Press Start 2P"';
  ctx.fillText('Monte o Puzzle',W/2-55,20);
  ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='6px "Press Start 2P"';
  ctx.fillText('Arraste as peças para o lugar certo',W/2-92,35);

  // Slots
  for(let s=0;s<4;s++){
    const sx=L.gridX+(s%2)*(L.slotSize+8);
    const sy=L.gridY+Math.floor(s/2)*(L.slotSize+8);
    ctx.fillStyle='rgba(255,255,255,0.1)';ctx.fillRect(sx,sy,L.slotSize,L.slotSize);
    ctx.strokeStyle=C.cardBorder;ctx.lineWidth=2;ctx.strokeRect(sx,sy,L.slotSize,L.slotSize);
    if(ps.slots[s]!==null){
      const piece=ps.pieces[ps.slots[s]];
      if(puzzleImgLoaded){
        const srcX=(piece.id%2)*(puzzleImg.naturalWidth/2);
        const srcY=Math.floor(piece.id/2)*(puzzleImg.naturalHeight/2);
        ctx.drawImage(puzzleImg,srcX,srcY,puzzleImg.naturalWidth/2,puzzleImg.naturalHeight/2,sx+2,sy+2,L.slotSize-4,L.slotSize-4);
      }else{
        drawPuzzlePieceFallback(ctx,piece.id,sx,sy,L.slotSize);
      }
    }else{
      ctx.fillStyle='rgba(255,255,255,0.2)';ctx.font='8px "Press Start 2P"';
      ctx.fillText(String(s+1),sx+L.slotSize/2-4,sy+L.slotSize/2+3);
    }
  }

  // Painel de peças disponíveis
  const available=ps.pieces.filter(p=>p.currentSlot===-1&&p!==ps.dragged).sort((a,b)=>a.displayOrder-b.displayOrder);
  ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='6px "Press Start 2P"';
  ctx.fillText('Peças:',L.panelX,L.panelY-5);
  // (a posição no painel considera TODAS as não-encaixadas, para a peça arrastada não embaralhar as outras)
  const panelPieces=ps.pieces.filter(p=>p.currentSlot===-1).sort((a,b)=>a.displayOrder-b.displayOrder);
  panelPieces.forEach((piece,i)=>{
    if(piece===ps.dragged)return;
    const py=L.panelY+i*(L.pieceH+6);
    ctx.fillStyle='rgba(255,255,255,0.15)';
    ctx.fillRect(L.panelX,py,L.pieceW,L.pieceH);
    ctx.strokeStyle=C.cardBorder;ctx.lineWidth=1;
    ctx.strokeRect(L.panelX,py,L.pieceW,L.pieceH);
    if(puzzleImgLoaded){
      const srcX=(piece.id%2)*(puzzleImg.naturalWidth/2);
      const srcY=Math.floor(piece.id/2)*(puzzleImg.naturalHeight/2);
      ctx.drawImage(puzzleImg,srcX,srcY,puzzleImg.naturalWidth/2,puzzleImg.naturalHeight/2,L.panelX+2,py+2,L.pieceW-4,L.pieceH-4);
    }else{
      drawPuzzlePieceFallback(ctx,piece.id,L.panelX,py,Math.min(L.pieceW,L.pieceH));
    }
  });

  // Peça arrastada (por cima de tudo, centrada no cursor)
  if(ps.dragged){
    const dw=L.slotSize-4,dh=L.slotSize-4;
    const dx=ps.dragX-dw/2,dy=ps.dragY-dh/2;
    ctx.fillStyle='rgba(0,0,0,0.3)';ctx.fillRect(dx+3,dy+3,dw,dh);
    if(puzzleImgLoaded){
      const srcX=(ps.dragged.id%2)*(puzzleImg.naturalWidth/2);
      const srcY=Math.floor(ps.dragged.id/2)*(puzzleImg.naturalHeight/2);
      ctx.drawImage(puzzleImg,srcX,srcY,puzzleImg.naturalWidth/2,puzzleImg.naturalHeight/2,dx,dy,dw,dh);
    }else{
      drawPuzzlePieceFallback(ctx,ps.dragged.id,dx,dy,dw);
    }
    ctx.strokeStyle=C.uiSpeaker;ctx.lineWidth=2;ctx.strokeRect(dx,dy,dw,dh);
  }

  if(ps.win){
    ctx.fillStyle='rgba(0,0,0,0.6)';ctx.fillRect(0,0,W,H);
    const imgW=130,imgH=130;
    const imgX=(W-imgW)/2,imgY=(H-imgH)/2-10;
    if(puzzleImgLoaded){
      ctx.drawImage(puzzleImg,imgX,imgY,imgW,imgH);
    }
    ctx.strokeStyle='#ffd700';ctx.lineWidth=3;ctx.strokeRect(imgX,imgY,imgW,imgH);
    ctx.fillStyle='#ffd700';ctx.font='10px "Press Start 2P"';
    ctx.fillText('Completo! 🔑',W/2-50,imgY+imgH+20);
  }
}
```

(Nota: remover a propriedade `label` não usada; `drawPuzzlePieceFallback` permanece como está.)

- [ ] **Step 5: Verificar no navegador**

Na praça, abrir o puzzle: arrastar peça do painel ao slot certo encaixa com som; slot errado devolve com som de erro; soltar no vazio devolve; dá para pegar de volta uma peça já encaixada. Completar as 4 mostra a foto e dá a chave. Testar também com DevTools em modo touch (device emulation).

- [ ] **Step 6: Commit**

```powershell
git add game.html; git commit -m "feat: puzzle com arrastar e soltar (mouse e touch)"
```

---

### Task 6: Esteira — ingrediente creme + remover cola da receita

**Files:**
- Modify: `game.html` seção 14 (diálogo da Sra. Aquarius, ~linha 1090) e seção 18 (~linhas 1392-1703)

- [ ] **Step 1: Atualizar itens e ordem correta**

Localizar (linhas ~1394 e ~1404):

```js
  const items=['massa','chocolate','morango','kiwi','tamara','pizza','hamburguer','fusilli'];
```

Substituir por:

```js
  const items=['massa','creme','chocolate','morango','kiwi','tamara','pizza','hamburguer','fusilli'];
```

E:

```js
    correct:['massa','chocolate','morango'],
```

Por:

```js
    correct:['massa','creme','chocolate','morango'],
```

- [ ] **Step 2: Label e ícone do creme**

Em `getIngredientLabel`, trocar o objeto por:

```js
  const labels={massa:'Massa',creme:'Creme',chocolate:'Chocolate',morango:'Morango',kiwi:'Kiwi',tamara:'Tâmara',pizza:'Pizza',hamburguer:'Hambúrguer',fusilli:'Fusilli'};
```

Em `drawIngredientIcon`, adicionar o case antes de `case 'chocolate':`:

```js
    case 'creme':
      // Bisnaga de creme
      ctx.fillStyle='#f5f5f5';
      ctx.fillRect(cx-6,cy-8,12,16);
      ctx.fillStyle='#e0e0e0';
      ctx.fillRect(cx-6,cy+4,12,4);
      ctx.fillStyle='#e8a0bf';
      ctx.fillRect(cx-4,cy-12,8,4);   // tampa rosa
      ctx.fillRect(cx-4,cy-2,8,3);    // rótulo
      ctx.fillStyle='#fff';
      ctx.fillRect(cx-3,cy-1,6,1);
      break;
```

- [ ] **Step 3: Atualizar o diálogo da receita**

Localizar (linha ~1090):

```js
        {speaker:'Sra. Aquarius',text:'Preste atenção na receita: primeiro a MASSA, depois o CHOCOLATE e por último o MORANGO!',onEnd:()=>{startCookingGame()}}
```

Substituir por:

```js
        {speaker:'Sra. Aquarius',text:'Preste atenção na receita: primeiro a MASSA, depois o CREME do recheio, depois o CHOCOLATE e por último o MORANGO!'},
        {speaker:'Sra. Aquarius',text:'Decore bem, querida — eu não vou lembrar de novo! 😄',onEnd:()=>{startCookingGame()}}
```

- [ ] **Step 4: Remover a lista da receita na tela**

Localizar em `renderCookingGame` (linhas ~1636-1643):

```js
  // Recipe steps
  ctx.font='7px "Press Start 2P"';
  const steps=['1. Massa','2. Chocolate','3. Morango'];
  steps.forEach((s,i)=>{
    ctx.fillStyle=i<cs.currentStep?'#4caf50':(i===cs.currentStep?'#e8a0bf':'#999');
    const prefix=i<cs.currentStep?'✅ ':'  ';
    ctx.fillText(prefix+s,20,48+i*12);
  });
```

Substituir por (progresso sem revelar os ingredientes):

```js
  // Progresso (sem revelar a receita)
  for(let i=0;i<cs.correct.length;i++){
    ctx.fillStyle=i<cs.currentStep?'#4caf50':'rgba(0,0,0,0.12)';
    ctx.fillRect(20+i*14,42,10,10);
    ctx.strokeStyle='#5c3d2e';ctx.lineWidth=1;
    ctx.strokeRect(20.5+i*14,42.5,10,10);
  }
```

- [ ] **Step 5: Verificar no navegador**

Na Aquarius: diálogo fala Massa → Creme → Chocolate → Morango. Na esteira: 9 itens circulando incluindo a bisnaga; nenhuma lista de receita na tela, só 4 quadradinhos de progresso e as vidas. Ordem certa vence (4 acertos); errado tira vida.

- [ ] **Step 6: Commit**

```powershell
git add game.html; git commit -m "feat: creme na receita da esteira e remocao da cola na tela"
```

---

### Task 7: Menu principal "Rafsberry Valley"

**Files:**
- Modify: `game.html` seções 6 (state), 21 (update), 22 (render), 24 (password), 25 (init), 26 (boot)

**Fluxo:** senha correta → `state.screen='menu'` (tela de título no canvas) → botão "Jogar" (clique, Enter, Espaço ou F) → jogo. Slots opcionais: `assets/game/title.png` substitui o logo; `assets/game/menu_music.mp3` toca em loop no menu (fallback: chiptune atual).

- [ ] **Step 1: Adicionar a seção do menu**

Inserir um novo bloco ANTES de `// SECTION 20: ENDING SEQUENCE`:

```js
// ============================================================
// SECTION 19B: MAIN MENU (Rafsberry Valley)
// ============================================================
let titleImg=null,titleImgLoaded=false;
(function(){
  const im=new Image();
  im.onload=()=>{titleImg=im;titleImgLoaded=true};
  im.onerror=()=>{titleImgLoaded=false};
  im.src='assets/game/title.png';
})();

let menuMusicEl=null,menuMusicFailed=false;
function startMenuMusic(){
  if(menuMusicFailed){audio.startMusic();return}
  if(!menuMusicEl){
    menuMusicEl=new Audio('assets/game/menu_music.mp3');
    menuMusicEl.loop=true;menuMusicEl.volume=0.6;
    menuMusicEl.onerror=()=>{menuMusicFailed=true;audio.startMusic()};
  }
  menuMusicEl.play().catch(()=>{menuMusicFailed=true;audio.startMusic()});
}
function stopMenuMusic(){
  if(menuMusicEl&&!menuMusicFailed){menuMusicEl.pause();menuMusicEl.currentTime=0}
  audio.stopMusic();
}

function menuButtonRect(){return {x:W/2-50,y:170,w:100,h:26}}

function startGameFromMenu(){
  stopMenuMusic();
  state.screen='game';
  initGame();
  audio.startMusic();
}

function updateMenu(){
  if(input.justPressed['Enter']||input.justPressed[' ']||input.justPressed['f']||input.justPressed['F']){
    startGameFromMenu();
  }
}

function drawTitleLogo(yBase){
  // contorno em 4 direções + preenchimento
  const drawOutlined=(text,x,y,size,fill)=>{
    ctx.font=size+'px "Press Start 2P"';
    ctx.fillStyle='#4a2040';
    [[-2,0],[2,0],[0,-2],[0,2],[-1,-1],[1,1],[-1,1],[1,-1]].forEach(([ox,oy])=>ctx.fillText(text,x+ox,y+oy));
    ctx.fillStyle=fill;
    ctx.fillText(text,x,y);
  };
  ctx.textBaseline='alphabetic';
  const t1='Rafsberry';
  ctx.font='16px "Press Start 2P"';
  const w1=ctx.measureText(t1).width;
  drawOutlined(t1,W/2-w1/2,yBase,16,'#ff6b8a');
  const t2='Valley';
  ctx.font='14px "Press Start 2P"';
  const w2=ctx.measureText(t2).width;
  drawOutlined(t2,W/2-w2/2,yBase+22,14,'#ffd700');
  // framboesa pixelada ao lado do título
  const rx=W/2+w1/2+6,ry=yBase-14;
  ctx.fillStyle='#c2185b';
  ctx.fillRect(rx+2,ry+2,8,8);
  ctx.fillRect(rx,ry+4,12,4);
  ctx.fillStyle='#e91e63';
  ctx.fillRect(rx+3,ry+3,3,3);ctx.fillRect(rx+7,ry+5,3,3);ctx.fillRect(rx+4,ry+7,3,3);
  ctx.fillStyle='#4caf50';
  ctx.fillRect(rx+4,ry-2,4,3);
}

function renderMenu(){
  const t=Date.now()/1000;
  // céu
  const g=ctx.createLinearGradient(0,0,0,H);
  g.addColorStop(0,'#7ec8e3');g.addColorStop(0.55,'#bde4f0');g.addColorStop(1,'#dff0d8');
  ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  // sol pixelado
  ctx.fillStyle='#fff3b0';
  ctx.fillRect(256,24,20,20);ctx.fillRect(252,28,28,12);ctx.fillRect(260,20,12,28);
  // nuvens passando
  for(let i=0;i<3;i++){
    const cx=((t*8+i*130)%(W+70))-35;
    ctx.fillStyle='rgba(255,255,255,0.9)';
    ctx.fillRect(cx,26+i*16,36,8);
    ctx.fillRect(cx+8,22+i*16,20,6);
  }
  // colinas
  ctx.fillStyle='#5ca04f';ctx.fillRect(0,148,W,H-148);
  ctx.fillStyle='#4a8c3f';
  for(let x=0;x<W;x+=16){ctx.fillRect(x,144+((x/16)%3)*3,16,10)}
  // flores no campo
  for(let i=0;i<12;i++){
    const fx=(i*53+17)%W;
    const fy=164+(i*31)%60;
    ctx.fillStyle=[C.flower1,C.flower2,C.flower3][i%3];
    ctx.fillRect(fx,fy,3,3);
    ctx.fillStyle='#3d7a34';ctx.fillRect(fx+1,fy+3,1,3);
  }
  // título (PNG se existir, senão logo desenhado)
  const bob=Math.sin(t*2)*3;
  if(titleImgLoaded){
    const tw=200,th=tw*(titleImg.naturalHeight/titleImg.naturalWidth);
    ctx.drawImage(titleImg,W/2-tw/2,46+bob,tw,th);
  }else{
    drawTitleLogo(78+bob);
  }
  // botão Jogar
  const b=menuButtonRect();
  ctx.fillStyle='rgba(20,15,30,0.85)';ctx.fillRect(b.x,b.y,b.w,b.h);
  ctx.strokeStyle=C.uiBorder;ctx.lineWidth=2;ctx.strokeRect(b.x,b.y,b.w,b.h);
  ctx.fillStyle='#fff';ctx.font='9px "Press Start 2P"';
  ctx.fillText('Jogar',b.x+b.w/2-22,b.y+17);
  // dica
  ctx.fillStyle='rgba(40,40,60,0.55)';ctx.font='6px "Press Start 2P"';
  ctx.fillText('Feito com amor para a Rafa',W/2-75,H-8);
}

canvas.addEventListener('click',(e)=>{
  if(state.screen!=='menu')return;
  const rect=canvas.getBoundingClientRect();
  const mx=(e.clientX-rect.left)*(W/rect.width);
  const my=(e.clientY-rect.top)*(H/rect.height);
  const b=menuButtonRect();
  if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h)startGameFromMenu();
});
```

- [ ] **Step 2: Ligar o menu no update e render**

Em `update()` (seção 21), adicionar antes de `input.update();`:

```js
  else if(state.screen==='menu'){
    updateMenu();
  }
```

(encadear com os `else if` existentes — adicionar após o bloco `else if(state.screen==='ending'){...}`).

Em `render()` (seção 22), adicionar após o bloco `else if(state.screen==='ending'){renderEnding();}`:

```js
  else if(state.screen==='menu'){
    renderMenu();
  }
```

- [ ] **Step 3: Senha leva ao menu**

Localizar em `tryPassword` (seção 24, ~linhas 2275-2283):

```js
      setTimeout(()=>{
        document.getElementById('password-screen').classList.add('hidden');
        document.getElementById('game-wrapper').classList.remove('hidden');
        document.getElementById('mobile-controls').classList.remove('hidden');
        state.screen='game';
        initGame();
        resizeCanvas();
        audio.startMusic();
      },800);
```

Substituir por:

```js
      setTimeout(()=>{
        document.getElementById('password-screen').classList.add('hidden');
        document.getElementById('game-wrapper').classList.remove('hidden');
        document.getElementById('mobile-controls').classList.remove('hidden');
        state.screen='menu';
        resizeCanvas();
        startMenuMusic();
      },800);
```

- [ ] **Step 4: Verificar no navegador**

Senha correta → tela de título: céu, sol, nuvens andando, colinas com flores, logo "Rafsberry Valley" com framboesa flutuando, botão "Jogar". Clique (ou Enter/Espaço/F) inicia o jogo na casa, com a música chiptune. Sem `title.png`/`menu_music.mp3` presentes, fallbacks funcionam sem erro no console.

- [ ] **Step 5: Commit**

```powershell
git add game.html; git commit -m "feat: menu principal Rafsberry Valley entre a senha e o jogo"
```

---

### Task 8: Cena final caprichada

**Files:**
- Modify: `game.html` seção 20, `renderEnding` fase 3 (~linhas 2019-2145)

- [ ] **Step 1: Adicionar helper de coração pixel-art**

Inserir antes de `function renderEnding(){`:

```js
function drawPixelHeart(ctx,x,y,scale,color){
  ctx.fillStyle=color;
  const s=scale; // 1 = coração de 7x6 px
  ctx.fillRect(x+1*s,y,2*s,1*s);
  ctx.fillRect(x+4*s,y,2*s,1*s);
  ctx.fillRect(x,y+1*s,7*s,2*s);
  ctx.fillRect(x+1*s,y+3*s,5*s,1*s);
  ctx.fillRect(x+2*s,y+4*s,3*s,1*s);
  ctx.fillRect(x+3*s,y+5*s,1*s,1*s);
}
```

- [ ] **Step 2: Substituir a fase 3 de renderEnding**

Localizar de `// Phase 3: Final cutscene` (após o `return` da fase <3) até o final da função `renderEnding` (inclusive o bloco `if(t>200){...location.reload()...}`) e substituir por:

```js
  // Phase 3+: cutscene final — pôr do sol
  const t=state.endingTimer;
  const horizonY=140, groundY=158;

  // Céu (fixo)
  const grad=ctx.createLinearGradient(0,0,0,groundY);
  grad.addColorStop(0,'#1a0a2e');
  grad.addColorStop(0.35,'#5c2a6e');
  grad.addColorStop(0.6,'#c75b8e');
  grad.addColorStop(0.8,'#ff9a76');
  grad.addColorStop(1,'#ffd28a');
  ctx.fillStyle=grad;ctx.fillRect(0,0,W,groundY);

  // Sol se pondo (meio disco pixelado no horizonte)
  ctx.fillStyle='#ffe9a0';
  ctx.fillRect(W/2-12,horizonY-14,24,14);
  ctx.fillRect(W/2-16,horizonY-10,32,10);
  ctx.fillRect(W/2-8,horizonY-17,16,17);

  // Estrelas surgindo no topo
  if(t>30){
    const starCount=Math.min(Math.floor((t-30)/2),40);
    for(let i=0;i<starCount;i++){
      const sx=(i*97+13)%W;
      const sy=(i*53+7)%70;
      const blink=Math.sin(Date.now()/500+i)*0.5+0.5;
      ctx.fillStyle=`rgba(255,255,255,${blink*0.8})`;
      ctx.fillRect(sx,sy,2,2);
    }
  }

  // Silhueta: colinas e a cidadezinha
  ctx.fillStyle='#241430';
  for(let x=0;x<W;x+=20){
    const hh=10+((x/20)%4)*4;
    ctx.fillRect(x,horizonY-hh+14,20,hh+6);
  }
  // casinhas em silhueta com janelas acesas
  const houses=[[30,8],[70,11],[120,7],[200,10],[250,8],[285,11]];
  houses.forEach(([hx,hw])=>{
    ctx.fillStyle='#241430';
    ctx.fillRect(hx,horizonY-2,hw+6,12);
    ctx.fillRect(hx+1,horizonY-7,hw+4,5); // telhado
    ctx.fillStyle='#ffd27a';
    ctx.fillRect(hx+3,horizonY+2,2,3);    // janela acesa
  });

  // Chão
  const gg=ctx.createLinearGradient(0,groundY,0,H);
  gg.addColorStop(0,'#3d7a2e');gg.addColorStop(1,'#1e3d17');
  ctx.fillStyle=gg;ctx.fillRect(0,groundY-8,W,H-groundY+8);
  ctx.fillStyle='#4a8c3f';
  for(let i=0;i<W;i+=8){
    ctx.fillRect(i,groundY-10+Math.sin(i/10)*2,4,4);
  }

  // Campo de flores (acima da linha do chão, em fileiras)
  if(t>20){
    for(let i=0;i<18;i++){
      const fx=(i*37+9)%W;
      const fy=groundY+4+(i%3)*22;
      if(fy>H-8)continue;
      const fc=[C.flower1,C.flower2,C.flower3][i%3];
      ctx.fillStyle='#2d6b1e';ctx.fillRect(fx+1,fy+3,1,4);
      ctx.fillStyle=fc;
      ctx.fillRect(fx,fy,3,3);
      ctx.fillStyle='#fff';ctx.fillRect(fx+1,fy+1,1,1);
    }
  }

  // Casal de mãos dadas, olhando um pro outro
  const charY=groundY-22;
  const charX=W/2;
  if(t>10){
    drawCharSprite(ctx,'rafa',charX-16,charY,'right',0);
    drawCharSprite(ctx,'romulo',charX+2,charY,'left',0);
    // mãos dadas: ponte de pixels entre os dois
    ctx.fillStyle=CHARS.rafa.skin;
    ctx.fillRect(charX-1,charY+9,3,2);
    ctx.fillStyle=CHARS.romulo.skin;
    ctx.fillRect(charX+2,charY+9,3,2);
  }

  // Corações pixel-art subindo
  if(t>60){
    for(let i=0;i<8;i++){
      const hx=W/2-44+((i*37)%88);
      const startT=60+i*15;
      if(t>startT){
        const hy=charY-(t-startT)*0.8+Math.sin(t/10+i)*5;
        const alpha=Math.max(0,1-(t-startT)/90);
        if(hy>-10&&alpha>0){
          ctx.globalAlpha=alpha;
          drawPixelHeart(ctx,hx,hy,1,i%2?'#e8a0bf':'#ff6b8a');
          ctx.globalAlpha=1;
        }
      }
    }
  }

  // Fogos pixelados
  if(t>100){
    for(let i=0;i<5;i++){
      const ft=(t-100-i*20)%120;
      if(ft>0&&ft<30){
        const fx=40+((i*67)%(W-80));
        const fy=18+((i*41)%50);
        const radius=ft*1.8;
        const cols=['#ff6b8a','#ffd700','#e8a0bf','#87ceeb','#98fb98'];
        ctx.globalAlpha=Math.max(0,1-ft/30);
        ctx.fillStyle=cols[i%cols.length];
        for(let a=0;a<8;a++){
          const px=fx+Math.cos(a*Math.PI/4)*radius;
          const py=fy+Math.sin(a*Math.PI/4)*radius;
          ctx.fillRect(Math.round(px/2)*2,Math.round(py/2)*2,3,3);
        }
        ctx.globalAlpha=1;
      }
    }
  }

  // Mensagens (posições fixas)
  if(t>80){
    const msgAlpha=Math.min(1,(t-80)/30);
    ctx.globalAlpha=msgAlpha;
    ctx.fillStyle='#fff';ctx.font='14px "Press Start 2P"';
    const msg='Eu amo você';
    ctx.fillText(msg,W/2-ctx.measureText(msg).width/2,52);
    if(t>120){
      ctx.font='8px "Press Start 2P"';
      ctx.fillStyle=C.uiSpeaker;
      const sub='Rafa';
      const sw=ctx.measureText(sub).width;
      ctx.fillText(sub,W/2-sw/2-5,70);
      drawPixelHeart(ctx,W/2+sw/2+1,63,1,'#ff6b8a');
    }
    if(t>160){
      ctx.font='7px "Press Start 2P"';
      ctx.fillStyle='rgba(255,255,255,0.7)';
      const sub2='Feliz Dia dos Namorados!';
      ctx.fillText(sub2,W/2-ctx.measureText(sub2).width/2,88);
    }
    ctx.globalAlpha=1;
  }

  // Menu final (fase 4) — desenhado na Task 9
  if(state.endingPhase>=4)renderEndingMenu();
}
```

(O `renderEndingMenu` será criado na Task 9 — até lá, para testar esta task isoladamente, a fase nunca chega a 4, então a chamada não executa.)

- [ ] **Step 3: Verificar no navegador**

Jogar até o final (coletar 3 chaves, voltar à despensa): cena com pôr do sol, sol no horizonte, estrelas, silhueta de casinhas com janelas acesas, flores organizadas, casal de mãos dadas, corações pixelados subindo, fogos, textos parados nas posições certas.

- [ ] **Step 4: Commit**

```powershell
git add game.html; git commit -m "feat: cena final com por do sol em camadas e coracoes pixel-art"
```

---

### Task 9: Menu final — Baixar a Carta (PDF), Jogar Novamente, Voltar ao Menu

**Files:**
- Modify: `game.html` seção 20 (`updateEnding`, `renderEnding`) e adicionar funções novas na mesma seção

- [ ] **Step 1: Transição para a fase 4**

Localizar em `updateEnding`:

```js
  }else if(state.endingPhase===3){
    // Final cutscene
    if(state.endingTimer===1)audio.startEndingMusic();
  }
```

Substituir por:

```js
  }else if(state.endingPhase===3){
    // Final cutscene
    if(state.endingTimer===1)audio.startEndingMusic();
    if(state.endingTimer>=240)state.endingPhase=4;
  }
```

E garantir que `renderEnding` desenha a cena para fase >= 3: a condição no topo já é `if(state.endingPhase<3){...return}`, então a fase 4 cai no mesmo caminho da cena — correto, nada a mudar.

(`updateEnding` continua incrementando `state.endingTimer` na fase 4, mantendo a cena animada ao fundo.)

- [ ] **Step 2: Adicionar reset, menu final e download da carta**

Inserir antes de `function startEnding(){`:

```js
function resetGameState(){
  state.map='home';
  state.keys=[false,false,false];
  state.completed={memory:false,cooking:false,puzzle:false};
  state.introPhase=0;
  state.showBubble=true;
  state.dialogue=null;state.dialogueQueue=[];
  state.endingPhase=0;state.endingTimer=0;
  state.transition=null;
  state.memoryState=null;state.cookingState=null;state.puzzleState=null;
  state.interactCooldown=0;
}

function endingMenuRects(){
  const w=210,h=28,gap=10,x=W/2-w/2,y0=104;
  return [
    {id:'letter',label:'BAIXAR A CARTA',x,y:y0,w,h},
    {id:'replay',label:'JOGAR NOVAMENTE',x,y:y0+h+gap,w,h},
    {id:'menu',label:'MENU PRINCIPAL',x,y:y0+(h+gap)*2,w,h},
  ];
}

function renderEndingMenu(){
  ctx.fillStyle='rgba(10,5,20,0.55)';
  ctx.fillRect(0,96,W,H-96);
  endingMenuRects().forEach(b=>{
    ctx.fillStyle='rgba(20,15,30,0.9)';
    ctx.fillRect(b.x,b.y,b.w,b.h);
    ctx.strokeStyle=C.uiBorder;ctx.lineWidth=2;
    ctx.strokeRect(b.x,b.y,b.w,b.h);
    ctx.fillStyle='#fff';ctx.font='8px "Press Start 2P"';
    const tw=ctx.measureText(b.label).width;
    ctx.fillText(b.label,b.x+b.w/2-tw/2,b.y+18);
  });
}

function downloadLetterPDF(){
  const f=document.createElement('iframe');
  f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';
  document.body.appendChild(f);
  const doc=f.contentDocument;
  doc.open();
  doc.write('<!DOCTYPE html><html><head><meta charset="utf-8"><title>Carta - Rafsberry Valley</title>'+
    '<style>@page{margin:2cm}body{font-family:Georgia,serif;background:#faf7f2;color:#2c2c2c;padding:24px;line-height:1.9}'+
    '.paper{max-width:640px;margin:0 auto;border:1px solid #c9a877;border-radius:8px;padding:48px;background:#fffdf8}'+
    'h1{text-align:center;color:#c9a877;font-size:22px;margin:0 0 8px}'+
    '.seal{text-align:center;font-size:34px;margin-bottom:24px}'+
    '.text{white-space:pre-line;font-size:15px}'+
    '.sign{text-align:right;color:#c9a877;font-size:17px;margin-top:28px;font-style:italic}</style></head><body>'+
    '<div class="paper"><h1>Para Você</h1><div class="seal">💌</div>'+
    '<div class="text">'+LETTER_TEXT.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>'+
    '<div class="sign">Com todo o meu amor,<br>Rômulo ❤️</div></div></body></html>');
  doc.close();
  setTimeout(()=>{
    f.contentWindow.focus();
    f.contentWindow.print();
    setTimeout(()=>f.remove(),60000);
  },300);
}

canvas.addEventListener('click',(e)=>{
  if(state.screen!=='ending'||state.endingPhase<4)return;
  const rect=canvas.getBoundingClientRect();
  const mx=(e.clientX-rect.left)*(W/rect.width);
  const my=(e.clientY-rect.top)*(H/rect.height);
  for(const b of endingMenuRects()){
    if(mx>=b.x&&mx<=b.x+b.w&&my>=b.y&&my<=b.y+b.h){
      audio.sfxInteract();
      if(b.id==='letter'){
        downloadLetterPDF();
      }else if(b.id==='replay'){
        audio.stopMusic();
        resetGameState();
        state.screen='game';
        initGame();
        audio.startMusic();
      }else if(b.id==='menu'){
        audio.stopMusic();
        resetGameState();
        state.screen='menu';
        startMenuMusic();
      }
      return;
    }
  }
});
```

**Atenção:** a Task 8 já incluiu a chamada `if(state.endingPhase>=4)renderEndingMenu();` no final de `renderEnding`. Se a Task 8 ainda não foi executada, essa chamada precisa existir no final da fase 3+ de `renderEnding`.

**Nota:** com o menu final na fase 4 cobrindo a área dos textos inferiores, os botões aparecem por cima da cena escurecida — os textos "Eu amo você"/"Rafa ❤️" (y 52-70) continuam visíveis acima do painel (y≥96).

- [ ] **Step 3: Verificar no navegador**

Terminar o jogo. Após ~4s de cena, surgem os 3 botões grandes:
- "BAIXAR A CARTA" abre o diálogo de impressão com a carta formatada (papel creme, selo 💌) — salvar como PDF funciona.
- "JOGAR NOVAMENTE" recomeça na casa com o balão "Rafa! Vem cá!", chaves zeradas, sem pedir senha.
- "MENU PRINCIPAL" volta à tela de título Rafsberry Valley.
Não existe mais `location.reload()` nem o hint "Pressione ESPAÇO" (removidos na Task 8).

- [ ] **Step 4: Commit**

```powershell
git add game.html; git commit -m "feat: menu final com baixar carta em PDF, jogar novamente e voltar ao menu"
```

---

### Task 10: Navbar no index.html (Sobre + coração pixelado)

**Files:**
- Modify: `index.html` (CSS no `<style>` ~linha 25, HTML logo após `<body>` ~linha 307, hero section ~linha 310)

- [ ] **Step 1: Adicionar CSS da navbar**

Dentro do `<style>` existente (após o bloco `.card-hover:hover{...}`), adicionar:

```css
        .site-nav {
            position: fixed;
            top: 0; left: 0; right: 0;
            z-index: 50;
            background: rgba(250, 247, 242, 0.85);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border-bottom: 1px solid rgba(201, 168, 119, 0.3);
        }
        .pixel-heart-link {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            width: 40px; height: 40px;
            border-radius: 10px;
            transition: transform 0.2s ease;
        }
        .pixel-heart-link:hover {
            transform: scale(1.2);
        }
        .pixel-heart-link svg {
            animation: heart-pulse 1.6s ease-in-out infinite;
        }
        @keyframes heart-pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.12); }
        }
```

- [ ] **Step 2: Inserir a navbar após `<body>`**

Localizar `<body class="antialiased">` e inserir logo depois:

```html
    <!-- Navbar -->
    <nav class="site-nav">
        <div class="max-w-6xl mx-auto px-6 h-14 flex items-center gap-5">
            <a href="#" class="text-sm font-medium tracking-wide px-5 py-1.5 rounded-full"
               style="color: var(--dark-text); background-color: var(--lavender); border: 1px solid var(--gold);">
                Sobre
            </a>
            <a href="game.html" class="pixel-heart-link" aria-label="Uma surpresa especial">
                <svg width="28" height="24" viewBox="0 0 7 6" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
                    <rect x="1" y="0" width="2" height="1" fill="#E91E63"/>
                    <rect x="4" y="0" width="2" height="1" fill="#E91E63"/>
                    <rect x="0" y="1" width="7" height="2" fill="#E91E63"/>
                    <rect x="1" y="3" width="5" height="1" fill="#E91E63"/>
                    <rect x="2" y="4" width="3" height="1" fill="#E91E63"/>
                    <rect x="3" y="5" width="1" height="1" fill="#E91E63"/>
                    <rect x="1" y="1" width="1" height="1" fill="#F48FB1"/>
                </svg>
            </a>
        </div>
    </nav>
```

- [ ] **Step 3: Compensar a barra fixa no hero**

Localizar a primeira section (hero, ~linha 310):

```html
    <section class="min-h-screen flex items-center justify-center px-6 py-20 relative overflow-hidden">
```

Substituir por (trocar `py-20` por `pb-20 pt-28` — manter `py-20` junto de `pt-28` não garante a sobrescrita no Tailwind):

```html
    <section class="min-h-screen flex items-center justify-center px-6 pb-20 pt-28 relative overflow-hidden">
```

- [ ] **Step 4: Verificar no navegador**

Abrir `index.html`: barra fixa no topo com o botão "Sobre" (pílula lavanda com borda dourada, indicando página ativa) e o coração rosa pixelado pulsando. Clicar no coração abre `game.html`. Rolar a página: a barra acompanha com blur. Conferir no viewport mobile (DevTools) que nada quebra.

- [ ] **Step 5: Commit**

```powershell
git add index.html; git commit -m "feat: navbar com Sobre e coracao pixelado linkando o jogo"
```

---

### Task 11: Verificação final — playthrough completo

**Files:** nenhum (verificação)

- [ ] **Step 1: Playthrough completo contra os critérios de aceite do spec**

Abrir `index.html` → coração → `game.html` e jogar do início ao fim:

1. ✅ Navbar com 2 botões; coração leva ao jogo.
2. ✅ Senha `05/10/2018` → menu Rafsberry Valley → "Jogar" inicia.
3. ✅ Nenhum cabelo rosa; Sra. Aquarius grisalha de coque, Duda loira de coque, Rômulo castanho ondulado de pele clara; todos com braços e pernas.
4. ✅ Cidade sem caminhos mortos; praça com fonte/bancos/canteiros; puzzle ativável de qualquer lado do monumento.
5. ✅ F interage; `[F] !` sobre alvos.
6. ✅ Puzzle arrastável liso (testar mouse + emulação touch).
7. ✅ Esteira: Massa → Creme → Chocolate → Morango, sem lista na tela.
8. ✅ Final: cena nova + menu com 3 botões; Baixar a Carta abre impressão; Jogar Novamente e Menu Principal funcionam sem senha nem reload.

Também: console do DevTools sem erros durante o playthrough inteiro.

- [ ] **Step 2: Testar em viewport mobile (DevTools, iPhone)**

D-pad aparece, botão A interage (badge mostra `A`), mini-games respondem a touch, menus clicáveis por tap.

- [ ] **Step 3: Commit final (se houver ajustes)**

```powershell
git add -A; git commit -m "fix: ajustes do playthrough final"
```
