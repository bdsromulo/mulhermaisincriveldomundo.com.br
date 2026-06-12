
(function(){
'use strict';

// ============================================================
// SECTION 1: CONFIGURATION
// ============================================================
const W=320, H=240, T=16, COLS=20, ROWS=15;
const PASSWORD='05102018';
const MOVE_SPD=2;

// ============================================================
// SECTION 2: COLORS & PALETTES
// ============================================================
const C={
  // Tiles
  grass1:'#4a8c3f', grass2:'#5ca04f', grass3:'#3d7a34',
  path:'#c4a882', pathDark:'#b89b75', pathLine:'#d4bb98',
  wallExt:'#8b7355', wallExtDark:'#6b5a45', wallExtLight:'#a08868',
  wallInt:'#d4c5a9', wallIntDark:'#bfb192', wallIntTop:'#c9b89c',
  floorWood:'#c49a6c', floorWood2:'#b8906a', floorWoodLine:'#a07850',
  floorTile:'#e8e0d0', floorTile2:'#ddd5c5', floorTileLine:'#ccc4b4',
  roof:'#8b4c4c', roofDark:'#6b3c3c', roofLight:'#a05c5c',
  door:'#8b6344', doorFrame:'#6b4c34', doorKnob:'#c9a877',
  doorLocked:'#5a4030', lockGold:'#daa520',
  table:'#a07850', tableTop:'#b8906a', tableLeg:'#7a5a38',
  sofa:'#7b5ea7', sofaCushion:'#8b6eb7', sofaArm:'#6b4e97',
  counter:'#c49a6c', counterTop:'#e8e0d0',
  oven:'#606060', ovenDoor:'#404040', ovenGlow:'#ff6030',
  shelf:'#a07850', shelfItem:'#c9a877',
  tree1:'#2d6b1e', tree2:'#3d8b2e', trunk:'#6b4c34',
  flower1:'#e8a0bf', flower2:'#ff6b8a', flower3:'#ffd700',
  bush:'#3d7a34', bushLight:'#4a8c3f',
  water:'#4a90c4', waterLight:'#6aafdd',
  fence:'#b89b75', fenceDark:'#8b7355',
  carpet:'#7b5ea7', carpetPattern:'#8b6eb7',
  sign:'#b89b75', signText:'#4a3728',
  building:'#d4c5a9', buildingDark:'#bfb192',
  windowGlass:'#8ec8e8', windowFrame:'#6b4c34',
  // Characters
  rafaSkin:'#d4a574', rafaHair:'#3d2b1f', rafaTop:'#7b1f3a', rafaPants:'#d4c5a9', rafaShoe:'#3d2b1f',
  romSkin:'#c49a6c', romHair:'#5c3d2e', romShirt:'#6b8e6b', romPants:'#3d3d5c', romShoe:'#2c2c2c',
  dudaSkin:'#f2d5c4', dudaHair:'#e8c97a', dudaShirt:'#e0e0e0', dudaPants:'#4a6fa5', dudaShoe:'#3d3d3d',
  sraSkin:'#f0d5c4', sraHair:'#d4d4d4', sraDress:'#8b4c8b', sraApron:'#fff', sraShoe:'#4a3728',
  eye:'#2c2c2c', mouth:'#cc6666', blush:'#e8a0bf',
  // UI
  uiBg:'rgba(20,15,30,0.92)', uiBorder:'#c9a877', uiText:'#fff', uiSpeaker:'#e8a0bf',
  keyGray:'#555', keyGold:'#daa520', keyShine:'#ffd700',
  bubbleBg:'#fff', bubbleText:'#2c2c2c', thoughtBg:'rgba(255,255,255,0.9)',
  // Mini-game
  cardBack:'#1a1025', cardBorder:'#c9a877', cardFront:'#faf7f2',
  cookBg:'#f5efe7', cookCorrect:'#4caf50', cookWrong:'#ff5252',
  puzzleBg:'#2d1f3d',
};

// ============================================================
// SECTION 3: TILE TYPES
// ============================================================
const TILE={
  GRASS:0,PATH:1,WALL:2,FLOOR_W:3,FLOOR_T:4,DOOR:5,DOOR_LOCK:6,
  TABLE:7,CHAIR:8,SOFA:9,COUNTER:10,OVEN:11,TREE:12,FLOWER:13,
  BUSH:14,WATER:15,FENCE:16,CARPET:17,SHELF:18,BED:19,LAMP:20,
  SIGN:21,PUZZLE_SPOT:22,WINDOW:23,ROOF:24,BUILDING:25,DOOR_EXT:26,
  WALL_TOP:27,COUNTER_FRONT:28,DISPLAY:29,STOOL:30,BENCH:31,FOUNTAIN:32,
  EMPTY:33,WALL_SIDE:34
};
const WALKABLE=new Set([TILE.GRASS,TILE.PATH,TILE.FLOOR_W,TILE.FLOOR_T,TILE.CARPET,TILE.DOOR,TILE.DOOR_EXT,TILE.PUZZLE_SPOT,TILE.EMPTY,TILE.FLOWER]);

// ============================================================
// SECTION 4: MAP DATA
// ============================================================
function tileFromChar(c){
  const m={'#':TILE.WALL,'.':TILE.FLOOR_W,',':TILE.FLOOR_T,'G':TILE.GRASS,'P':TILE.PATH,
    'D':TILE.DOOR,'X':TILE.DOOR_LOCK,'T':TILE.TABLE,'c':TILE.CHAIR,'S':TILE.SOFA,
    'O':TILE.OVEN,'L':TILE.SHELF,'~':TILE.CARPET,'F':TILE.FLOWER,'t':TILE.TREE,
    'B':TILE.BUSH,'W':TILE.WATER,'f':TILE.FENCE,'s':TILE.SIGN,'R':TILE.ROOF,
    'E':TILE.DOOR_EXT,'b':TILE.BUILDING,'w':TILE.WINDOW,'C':TILE.COUNTER,
    'n':TILE.WALL_TOP,'M':TILE.COUNTER_FRONT,'V':TILE.DISPLAY,'u':TILE.STOOL,
    'H':TILE.BENCH,'Q':TILE.FOUNTAIN,' ':TILE.EMPTY,'Z':TILE.WALL_SIDE};
  return m[c]!=null?m[c]:TILE.GRASS;
}
function parseMap(rows){
  return rows.map(r=>[...r].map(tileFromChar));
}

const MAPS={
  home:{
    tiles:parseMap([
      '##w###w###w#########',
      '#..................#',
      '#.SS...........LL..#',
      '#.SS....~~.........#',
      '#.......~~....TT...#',
      '#.......~~....cc...#',
      '#..................#',
      '#..................#',
      '#..............#####',
      '#..............X   #',
      '#..............#####',
      '#..................#',
      '#..................#',
      '######.DD.##########',
      '####################',
    ]),
    playerStart:{x:5,y:7},
    npcs:[],
    doors:[
      {x:7,y:13,target:'town',sx:7,sy:14,dir:'down'},
      {x:8,y:13,target:'town',sx:7,sy:14,dir:'down'},
    ],
    interactables:[
      {x:14,y:9,type:'pantry',id:'pantry_door'}
    ],
    callBubble:{x:14,y:8,text:'Rafa! Vem cÃ¡!'}
  },
  town:{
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
    playerStart:{x:7,y:14},
    npcs:[],
    doors:[
      {x:6,y:14,target:'home',sx:7,sy:12,dir:'up'},
      {x:3,y:4,target:'duda_house',sx:9,sy:12,dir:'up'},
      {x:15,y:4,target:'aquarius',sx:10,sy:13,dir:'up'},
      {x:19,y:5,target:'plaza',sx:1,sy:6,dir:'right'},
    ],
    interactables:[
      {x:18,y:4,type:'sign',text:'â†’ PraÃ§a'}
    ]
  },
  duda_house:{
    tiles:parseMap([
      '##w####w####w#######',
      '#.LL...........LL..#',
      '#..................#',
      '#.SS..........TT...#',
      '#.SS..........cc...#',
      '#..................#',
      '#......TTTT........#',
      '#......cccc........#',
      '#..................#',
      '#..~~..........LL..#',
      '#..~~..............#',
      '#..................#',
      '#..................#',
      '########.DD.########',
      '####################',
    ]),
    playerStart:{x:9,y:12},
    npcs:[{id:'duda',x:6,y:5,dir:'down',char:'duda'}],
    doors:[
      {x:9,y:13,target:'town',sx:1,sy:5,dir:'down'},
      {x:10,y:13,target:'town',sx:1,sy:5,dir:'down'},
    ],
    interactables:[]
  },
  aquarius:{
    tiles:parseMap([
      '##w####w####w#######',
      '#CCCCCCCCCCCCCC.LL.#',
      '#OO................#',
      '#..................#',
      '#..LL....LL........#',
      '#..................#',
      '#.....TT....TT.....#',
      '#.....cc....cc.....#',
      '#..................#',
      '#..TT....TT........#',
      '#..cc....cc........#',
      '#..................#',
      '#..................#',
      '#########.DD.#######',
      '####################',
    ]),
    playerStart:{x:10,y:13},
    npcs:[{id:'sra',x:8,y:2,dir:'down',char:'sra_aquarius'}],
    doors:[
      {x:10,y:13,target:'town',sx:15,sy:5,dir:'down'},
      {x:11,y:13,target:'town',sx:15,sy:5,dir:'down'},
    ],
    interactables:[]
  },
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
};

// fix any maps that have inconsistent row lengths
Object.values(MAPS).forEach(m=>{
  m.tiles.forEach((row,i)=>{
    while(row.length<COLS) row.push(TILE.GRASS);
    if(row.length>COLS) m.tiles[i]=row.slice(0,COLS);
  });
  while(m.tiles.length<ROWS) m.tiles.push(new Array(COLS).fill(TILE.GRASS));
});

// Monumento do puzzle na praÃ§a: interagÃ­vel por qualquer lado
for(let py=3;py<=4;py++)for(let px=8;px<=11;px++){
  MAPS.plaza.interactables.push({x:px,y:py,type:'puzzle',id:'puzzle_spot'});
}

// ============================================================
// SECTION 5: CHARACTER DATA
// ============================================================
const CHARS={
  rafa:{skin:C.rafaSkin,hair:C.rafaHair,top:C.rafaTop,pants:C.rafaPants,shoe:C.rafaShoe,hairStyle:'long',small:true},
  romulo:{skin:'#e0b48a',hair:'#3a2a1a',top:'#f0ead8',pants:'#3d3d5c',shoe:'#2c2c2c',hairStyle:'wavy',big:true},
  duda:{skin:'#ffdbac',hair:'#e8c97a',top:'#e0e0e0',pants:'#4a6fa5',shoe:'#3d3d3d',hairStyle:'bun'},
  sra_aquarius:{skin:C.sraSkin,hair:'#cfcfcf',top:C.sraDress,pants:C.sraDress,shoe:C.sraShoe,hairStyle:'bun',apron:true},
};

// ============================================================
// SECTION 6: GAME STATE
// ============================================================
const state={
  screen:'password',
  map:'home',
  player:{x:5,y:7,dir:'down',moving:false,progress:0,tx:5,ty:7,anim:0,animTimer:0},
  keys:[false,false,false],
  introPhase:0,
  completed:{memory:false,cooking:false,puzzle:false},
  dialogue:null,
  dialogueQueue:[],
  transition:null,
  bubbleTimer:0,
  showBubble:true,
  interactCooldown:0,
  endingPhase:0,
  endingTimer:0,
  // mini-game states
  memoryState:null,
  cookingState:null,
  puzzleState:null,
  musicPlaying:false,
  justEnteredMap:false,
};

// ============================================================
// SECTION 7: AUDIO SYSTEM
// ============================================================
let audioCtx=null;
const audio={
  init(){
    if(audioCtx) return;
    audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  },
  resume(){if(audioCtx&&audioCtx.state==='suspended')audioCtx.resume()},
  note(freq,dur=0.1,type='square',vol=0.08,delay=0){
    if(!audioCtx)return;
    const o=audioCtx.createOscillator();
    const g=audioCtx.createGain();
    o.type=type;o.frequency.value=freq;
    g.gain.setValueAtTime(vol,audioCtx.currentTime+delay);
    g.gain.exponentialRampToValueAtTime(0.001,audioCtx.currentTime+delay+dur);
    o.connect(g);g.connect(audioCtx.destination);
    o.start(audioCtx.currentTime+delay);o.stop(audioCtx.currentTime+delay+dur+0.05);
  },
  sfxStep(){this.note(200+Math.random()*100,0.05,'triangle',0.03)},
  sfxInteract(){this.note(523,0.08,'square',0.06);this.note(659,0.08,'square',0.06,0.08)},
  sfxDialogue(){this.note(400+Math.random()*200,0.03,'square',0.04)},
  sfxCardFlip(){this.note(440,0.06,'sine',0.05)},
  sfxMatch(){this.note(523,0.1,'square',0.07);this.note(659,0.1,'square',0.07,0.1);this.note(784,0.15,'square',0.07,0.2)},
  sfxWrong(){this.note(200,0.2,'sawtooth',0.06);this.note(150,0.3,'sawtooth',0.05,0.15)},
  sfxKey(){
    [523,659,784,1047].forEach((f,i)=>this.note(f,0.15,'square',0.08,i*0.1));
  },
  sfxDoorOpen(){this.note(150,0.3,'triangle',0.06);this.note(200,0.4,'triangle',0.04,0.2)},
  sfxCook(){this.note(600,0.08,'sine',0.06);this.note(800,0.1,'sine',0.05,0.08)},
  sfxPuzzle(){this.note(440,0.1,'sine',0.06);this.note(550,0.12,'sine',0.05,0.08)},
  sfxEnvelope(){this.note(330,0.2,'triangle',0.06);this.note(440,0.15,'triangle',0.05,0.15);this.note(550,0.2,'triangle',0.06,0.25)},
  // simple music loop
  musicInterval:null,
  melodyNotes:[
    392,440,523,587,523,440,392,330,
    392,440,523,659,587,523,440,392,
    330,392,440,523,440,392,330,294,
    330,392,440,392,330,294,262,294
  ],
  melodyIdx:0,
  startMusic(){
    if(this.musicInterval)return;
    this.melodyIdx=0;
    this.musicInterval=setInterval(()=>{
      const f=this.melodyNotes[this.melodyIdx%this.melodyNotes.length];
      this.note(f,0.3,'triangle',0.04);
      this.note(f/2,0.35,'sine',0.02);
      this.melodyIdx++;
    },350);
  },
  stopMusic(){if(this.musicInterval){clearInterval(this.musicInterval);this.musicInterval=null}},
  startEndingMusic(){
    this.stopMusic();
    const notes=[262,330,392,523,392,330,262,330,392,523,659,523,392,330,262,294,330,392,440,523,587,659,784,659,523,440,392,330,262];
    let i=0;
    this.musicInterval=setInterval(()=>{
      if(i>=notes.length){clearInterval(this.musicInterval);this.musicInterval=null;return}
      this.note(notes[i],0.5,'sine',0.06);
      this.note(notes[i]/2,0.6,'sine',0.03);
      i++;
    },500);
  }
};

// ============================================================
// SECTION 8: INPUT SYSTEM
// ============================================================
const input={keys:{},justPressed:{},
  init(){
    document.addEventListener('keydown',e=>{
      if(!this.keys[e.key])this.justPressed[e.key]=true;
      this.keys[e.key]=true;
      if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();
    });
    document.addEventListener('keyup',e=>{this.keys[e.key]=false});
    // mobile
    const bind=(id,key)=>{
      const el=document.getElementById(id);
      if(!el)return;
      el.addEventListener('touchstart',e=>{e.preventDefault();this.keys[key]=true;this.justPressed[key]=true},{passive:false});
      el.addEventListener('touchend',e=>{e.preventDefault();this.keys[key]=false},{passive:false});
      el.addEventListener('mousedown',()=>{this.keys[key]=true;this.justPressed[key]=true});
      el.addEventListener('mouseup',()=>{this.keys[key]=false});
    };
    bind('btn-up','ArrowUp');bind('btn-down','ArrowDown');
    bind('btn-left','ArrowLeft');bind('btn-right','ArrowRight');
    bind('btn-action',' ');
  },
  update(){this.justPressed={}}
};

// ============================================================
// SECTION 9: TILE RENDERING
// ============================================================
function drawTile(ctx,type,x,y){
  const s=T;
  switch(type){
    case TILE.GRASS:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.grass2;
      ctx.fillRect(x+3,y+8,1,3);ctx.fillRect(x+10,y+4,1,4);ctx.fillRect(x+7,y+11,1,2);
      break;
    case TILE.PATH:
      ctx.fillStyle=C.path;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.pathDark;
      ctx.fillRect(x+2,y+6,2,2);ctx.fillRect(x+11,y+12,3,2);
      break;
    case TILE.WALL:case TILE.WALL_TOP:case TILE.WALL_SIDE:
      ctx.fillStyle=C.wallInt;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.wallIntDark;ctx.fillRect(x,y+s-2,s,2);ctx.fillRect(x,y,s,1);
      break;
    case TILE.FLOOR_W:
      ctx.fillStyle=C.floorWood;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.floorWoodLine;
      ctx.fillRect(x,y+7,s,1);ctx.fillRect(x+8,y,1,s);
      break;
    case TILE.FLOOR_T:
      ctx.fillStyle=C.floorTile;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.floorTileLine;
      ctx.fillRect(x,y+7,s,1);ctx.fillRect(x+7,y,1,s);
      break;
    case TILE.DOOR:case TILE.DOOR_EXT:
      ctx.fillStyle=C.floorWood;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.door;ctx.fillRect(x+2,y,s-4,s);
      ctx.fillStyle=C.doorKnob;ctx.fillRect(x+10,y+7,2,2);
      break;
    case TILE.DOOR_LOCK:
      ctx.fillStyle=C.wallInt;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.doorLocked;ctx.fillRect(x+2,y,s-4,s);
      ctx.fillStyle=C.lockGold;
      ctx.fillRect(x+5,y+4,2,3);ctx.fillRect(x+9,y+4,2,3);ctx.fillRect(x+5,y+10,2,3);
      ctx.fillStyle='#ffd700';ctx.fillRect(x+6,y+7,4,2);
      break;
    case TILE.TABLE:
      ctx.fillStyle=C.floorWood;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.tableTop;ctx.fillRect(x,y+2,s,6);
      ctx.fillStyle=C.tableLeg;
      ctx.fillRect(x+1,y+8,2,6);ctx.fillRect(x+s-3,y+8,2,6);
      break;
    case TILE.CHAIR:
      ctx.fillStyle=C.floorWood;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.tableLeg;ctx.fillRect(x+3,y+2,s-6,4);
      ctx.fillRect(x+4,y+6,2,8);ctx.fillRect(x+s-6,y+6,2,8);
      break;
    case TILE.SOFA:
      ctx.fillStyle=C.floorWood;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.sofa;ctx.fillRect(x,y+2,s,s-2);
      ctx.fillStyle=C.sofaCushion;ctx.fillRect(x+2,y+4,s-4,s-6);
      break;
    case TILE.COUNTER:
      ctx.fillStyle=C.floorTile;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.counter;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.counterTop;ctx.fillRect(x,y,s,3);
      break;
    case TILE.OVEN:
      ctx.fillStyle=C.floorTile;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.oven;ctx.fillRect(x+1,y+1,s-2,s-2);
      ctx.fillStyle=C.ovenDoor;ctx.fillRect(x+3,y+4,s-6,s-6);
      ctx.fillStyle=C.ovenGlow;ctx.fillRect(x+5,y+6,s-10,s-10);
      break;
    case TILE.TREE:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.trunk;ctx.fillRect(x+6,y+8,4,8);
      ctx.fillStyle=C.tree1;ctx.fillRect(x+2,y,12,10);
      ctx.fillStyle=C.tree2;ctx.fillRect(x+4,y+2,8,6);
      break;
    case TILE.FLOWER:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.flower1;ctx.fillRect(x+3,y+4,3,3);
      ctx.fillStyle=C.flower3;ctx.fillRect(x+9,y+8,3,3);
      ctx.fillStyle=C.flower2;ctx.fillRect(x+6,y+11,3,3);
      break;
    case TILE.BUSH:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.bush;ctx.fillRect(x+1,y+4,s-2,s-4);
      ctx.fillStyle=C.bushLight;ctx.fillRect(x+3,y+5,s-6,s-8);
      break;
    case TILE.WATER:
      ctx.fillStyle=C.water;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.waterLight;
      ctx.fillRect(x+2,y+4+Math.sin(Date.now()/500+x)*2,6,2);
      break;
    case TILE.FENCE:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.fence;ctx.fillRect(x+2,y+4,2,s-4);ctx.fillRect(x+s-4,y+4,2,s-4);
      ctx.fillRect(x,y+6,s,2);ctx.fillRect(x,y+11,s,2);
      break;
    case TILE.CARPET:
      ctx.fillStyle=C.floorWood;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.carpet;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.carpetPattern;
      ctx.fillRect(x+2,y+2,s-4,s-4);
      break;
    case TILE.SHELF:
      ctx.fillStyle=C.wallInt;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.shelf;ctx.fillRect(x+1,y+2,s-2,3);ctx.fillRect(x+1,y+8,s-2,3);
      ctx.fillStyle=C.shelfItem;
      ctx.fillRect(x+3,y+0,3,2);ctx.fillRect(x+9,y+0,3,2);
      ctx.fillRect(x+2,y+5,4,3);ctx.fillRect(x+10,y+5,3,3);
      break;
    case TILE.SIGN:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.fence;ctx.fillRect(x+7,y+6,2,s-6);
      ctx.fillStyle=C.sign;ctx.fillRect(x+2,y+2,s-4,6);
      ctx.fillStyle=C.signText;ctx.fillRect(x+4,y+4,s-8,2);
      break;
    case TILE.PUZZLE_SPOT:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.path;ctx.fillRect(x+1,y+1,s-2,s-2);
      ctx.fillStyle=C.pathDark;
      ctx.fillRect(x+1,y+1,s-2,1);ctx.fillRect(x+1,y+1,1,s-2);
      ctx.fillRect(x+1,y+s-2,s-2,1);ctx.fillRect(x+s-2,y+1,1,s-2);
      break;
    case TILE.WINDOW:
      ctx.fillStyle=C.wallInt;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.windowFrame;ctx.fillRect(x+3,y+2,s-6,s-6);
      ctx.fillStyle=C.windowGlass;ctx.fillRect(x+4,y+3,s-8,s-8);
      ctx.fillStyle=C.windowFrame;ctx.fillRect(x+7,y+3,2,s-8);
      break;
    case TILE.ROOF:
      ctx.fillStyle=C.roof;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.roofDark;ctx.fillRect(x,y+s-3,s,3);
      break;
    case TILE.BUILDING:
      ctx.fillStyle=C.building;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.buildingDark;ctx.fillRect(x,y+s-1,s,1);
      break;
    case TILE.STOOL:
      ctx.fillStyle=C.floorTile;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.tableLeg;ctx.fillRect(x+4,y+4,8,4);
      ctx.fillRect(x+5,y+8,2,6);ctx.fillRect(x+9,y+8,2,6);
      break;
    case TILE.BENCH:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle=C.fence;ctx.fillRect(x+1,y+6,s-2,4);
      ctx.fillRect(x+2,y+10,3,4);ctx.fillRect(x+s-5,y+10,3,4);
      break;
    case TILE.FOUNTAIN:
      ctx.fillStyle=C.grass1;ctx.fillRect(x,y,s,s);
      ctx.fillStyle='#888';ctx.fillRect(x+1,y+1,s-2,s-2);
      ctx.fillStyle=C.water;ctx.fillRect(x+3,y+3,s-6,s-6);
      ctx.fillStyle=C.waterLight;ctx.fillRect(x+6,y+5,4,3);
      break;
    default:
      ctx.fillStyle=C.floorWood;ctx.fillRect(x,y,s,s);
  }
}

// ============================================================
// SECTION 10: CHARACTER RENDERING
// ============================================================
function drawCharSprite(ctx,charId,px,py,dir,animFrame){
  const ch=CHARS[charId];if(!ch)return;
  const x=px,y=py-(ch.big?6:ch.small?2:4);
  const h=ch.big?22:ch.small?18:20;
  const w=ch.big?14:12;
  const ox=(T-w)/2;
  const legAnim=(animFrame%2===0)?0:1;

  // Shadow
  ctx.fillStyle='rgba(0,0,0,0.15)';
  ctx.beginPath();
  ctx.ellipse(px+T/2,py+T-1,w/2,3,0,0,Math.PI*2);
  ctx.fill();

  // Shoes
  ctx.fillStyle=ch.shoe;
  const footY=py+T-3;
  if(dir==='left'){
    ctx.fillRect(px+ox+1-legAnim,footY,4,3);ctx.fillRect(px+ox+w-5+legAnim,footY,4,3);
  }else if(dir==='right'){
    ctx.fillRect(px+ox+1+legAnim,footY,4,3);ctx.fillRect(px+ox+w-5-legAnim,footY,4,3);
  }else{
    ctx.fillRect(px+ox+1,footY-legAnim,4,3);ctx.fillRect(px+ox+w-5,footY+legAnim,4,3);
  }

  // Pants/Legs
  ctx.fillStyle=ch.pants;
  const legTop=py+T-8;
  ctx.fillRect(px+ox+1,legTop,4,6);ctx.fillRect(px+ox+w-5,legTop,4,6);
  // Crotch connect
  ctx.fillRect(px+ox+1,legTop,w-2,2);

  // Body/Top
  const bodyTop=y+h-14;
  const bodyH=7;
  ctx.fillStyle='#1a1a2e';
  ctx.fillRect(px+ox-1,bodyTop-1,w+2,bodyH+2);
  ctx.fillStyle=ch.top;
  ctx.fillRect(px+ox,bodyTop,w,bodyH);

  // Apron for Sra. Aquarius
  if(ch.apron){
    ctx.fillStyle=C.sraApron;
    ctx.fillRect(px+ox+2,bodyTop+2,w-4,bodyH+3);
    ctx.fillStyle=ch.top;
    ctx.fillRect(px+ox+2,bodyTop+2,w-4,1);
  }

  // Arms (balanÃ§am ao andar)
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

  // Head
  const headW=ch.big?10:8;
  const headH=ch.big?9:7;
  const headX=px+T/2-headW/2;
  const headY=y+2+(ch.big?0:1);
  ctx.fillStyle='#1a1a2e';
  ctx.fillRect(headX-1,headY-1,headW+2,headH+2);
  ctx.fillStyle=ch.skin;
  ctx.fillRect(headX,headY,headW,headH);

  // Blush
  ctx.fillStyle=C.blush+'40';
  ctx.fillRect(headX+1,headY+headH-3,2,1);
  ctx.fillRect(headX+headW-3,headY+headH-3,2,1);

  // Eyes (white highlight + dark pupil for visibility)
  if(dir!=='up'){
    const eyeY=headY+3;
    let e1x,e2x;
    if(dir==='left'){e1x=headX+1;e2x=headX+Math.floor(headW/2)-1}
    else if(dir==='right'){e1x=headX+Math.floor(headW/2);e2x=headX+headW-3}
    else{e1x=headX+2;e2x=headX+headW-4}
    ctx.fillStyle='#fff';
    ctx.fillRect(e1x,eyeY,2,2);ctx.fillRect(e2x,eyeY,2,2);
    ctx.fillStyle=C.eye;
    const po=dir==='left'?0:1;
    ctx.fillRect(e1x+po,eyeY,1,2);ctx.fillRect(e2x+po,eyeY,1,2);
  }

  // Mouth
  if(dir!=='up'){
    ctx.fillStyle=C.mouth;
    ctx.fillRect(headX+headW/2-1,headY+headH-2,3,1);
  }

  // Hair
  if(ch.hairStyle==='long'){
    // Cabelo longo ondulado (Rafa) â€” contorno, depois preenchimento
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
    // Ondulado/cacheado (RÃ´mulo)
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
}

// ============================================================
// SECTION 11: RENDERING
// ============================================================
const canvas=document.getElementById('game-canvas');
const ctx=canvas.getContext('2d');
ctx.imageSmoothingEnabled=false;

function resizeCanvas(){
  const ratio=W/H;
  let cw=window.innerWidth,ch=window.innerHeight;
  if(cw/ch>ratio){cw=ch*ratio}else{ch=cw/ratio}
  canvas.style.width=cw+'px';canvas.style.height=ch+'px';
}
window.addEventListener('resize',resizeCanvas);

function getMap(){return MAPS[state.map]}

function renderMap(){
  const m=getMap();if(!m)return;
  for(let ry=0;ry<ROWS;ry++){
    for(let rx=0;rx<COLS;rx++){
      drawTile(ctx,m.tiles[ry][rx],rx*T,ry*T);
    }
  }
}

function getPlayerPixelPos(){
  if(!state.player.moving)return{x:state.player.x*T,y:state.player.y*T};
  const dx=state.player.tx-state.player.x;
  const dy=state.player.ty-state.player.y;
  const p=state.player.progress/T;
  return{x:(state.player.x+dx*p)*T,y:(state.player.y+dy*p)*T};
}

function renderPlayer(){
  const pos=getPlayerPixelPos();
  drawCharSprite(ctx,'rafa',pos.x,pos.y,state.player.dir,state.player.anim);
}

function renderNPCs(){
  const m=getMap();if(!m||!m.npcs)return;
  m.npcs.forEach(npc=>{
    drawCharSprite(ctx,npc.char,npc.x*T,npc.y*T,npc.dir,0);
  });
}

// ============================================================
// SECTION 12: HUD (Keys Display)
// ============================================================
function renderHUD(){
  if(state.introPhase<4)return;
  for(let i=0;i<3;i++){
    const kx=W-52+i*17, ky=5;
    // Key background circle
    ctx.fillStyle='rgba(0,0,0,0.4)';
    ctx.beginPath();ctx.arc(kx+6,ky+8,8,0,Math.PI*2);ctx.fill();
    // Key icon
    const col=state.keys[i]?C.keyGold:C.keyGray;
    ctx.fillStyle=col;
    // Key head (circle)
    ctx.beginPath();ctx.arc(kx+6,ky+5,3,0,Math.PI*2);ctx.fill();
    // Key shaft
    ctx.fillRect(kx+5,ky+7,2,7);
    // Key teeth
    ctx.fillRect(kx+7,ky+10,2,2);
    ctx.fillRect(kx+7,ky+13,2,1);
    // Shine on gold keys
    if(state.keys[i]){
      ctx.fillStyle=C.keyShine;
      ctx.fillRect(kx+4,ky+3,1,2);
    }
  }
}

// ============================================================
// SECTION 13: BUBBLE SYSTEM
// ============================================================
function renderBubbles(){
  const m=getMap();
  if(state.map==='home'&&state.introPhase<2&&state.showBubble){
    // Speech bubble near pantry door
    const bx=14*T, by=7*T;
    const bobY=Math.sin(Date.now()/400)*2;
    drawBubble(ctx,bx-30,by-22+bobY,'Rafa! Vem cÃ¡!',false);
  }
}

function drawBubble(ctx,x,y,text,isThought){
  ctx.font='7px "Press Start 2P"';
  const tw=ctx.measureText(text).width;
  const bw=tw+10,bh=16;
  const bx=Math.max(2,Math.min(x,W-bw-2));

  ctx.fillStyle=isThought?C.thoughtBg:C.bubbleBg;
  ctx.strokeStyle='#888';ctx.lineWidth=1;

  // Rounded rect
  const r=4;
  ctx.beginPath();
  ctx.moveTo(bx+r,y);ctx.lineTo(bx+bw-r,y);ctx.arc(bx+bw-r,y+r,r,-Math.PI/2,0);
  ctx.lineTo(bx+bw,y+bh-r);ctx.arc(bx+bw-r,y+bh-r,r,0,Math.PI/2);
  ctx.lineTo(bx+r,y+bh);ctx.arc(bx+r,y+bh-r,r,Math.PI/2,Math.PI);
  ctx.lineTo(bx,y+r);ctx.arc(bx+r,y+r,r,Math.PI,Math.PI*1.5);
  ctx.fill();ctx.stroke();

  // Tail
  if(isThought){
    ctx.fillStyle=C.thoughtBg;
    ctx.beginPath();ctx.arc(bx+bw/2,y+bh+4,3,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.beginPath();ctx.arc(bx+bw/2+3,y+bh+9,2,0,Math.PI*2);ctx.fill();ctx.stroke();
  }else{
    ctx.fillStyle=C.bubbleBg;
    ctx.beginPath();ctx.moveTo(bx+bw/2-3,y+bh);ctx.lineTo(bx+bw/2,y+bh+6);ctx.lineTo(bx+bw/2+3,y+bh);ctx.fill();
    ctx.beginPath();ctx.moveTo(bx+bw/2-3,y+bh);ctx.lineTo(bx+bw/2,y+bh+6);ctx.lineTo(bx+bw/2+3,y+bh);ctx.stroke();
  }

  ctx.fillStyle=C.bubbleText;
  ctx.fillText(text,bx+5,y+11);
}

// ============================================================
// SECTION 14: DIALOGUE SYSTEM
// ============================================================
function startDialogue(lines){
  state.dialogueQueue=lines.slice();
  nextDialogueLine();
}

function nextDialogueLine(){
  if(state.dialogueQueue.length===0){
    state.dialogue=null;
    return;
  }
  const line=state.dialogueQueue.shift();
  state.dialogue={
    speaker:line.speaker||'',
    text:line.text||'',
    charIdx:0,
    timer:0,
    isThought:line.isThought||false,
    done:false,
    onEnd:line.onEnd||null,
    portrait:line.portrait||null
  };
}

function updateDialogue(){
  if(!state.dialogue)return;
  const d=state.dialogue;
  if(!d.done){
    d.timer++;
    if(d.timer%2===0&&d.charIdx<d.text.length){
      d.charIdx++;
      if(d.charIdx%3===0)audio.sfxDialogue();
    }
    if(d.charIdx>=d.text.length)d.done=true;
  }
  if(input.justPressed[' ']||input.justPressed['Enter']||input.justPressed['e']||input.justPressed['f']||input.justPressed['F']){
    if(!d.done){
      d.charIdx=d.text.length;d.done=true;
    }else{
      if(d.onEnd)d.onEnd();
      nextDialogueLine();
    }
  }
}

function renderDialogue(){
  if(!state.dialogue)return;
  const d=state.dialogue;
  const bx=8, by=H-58, bw=W-16, bh=52;

  // Background
  ctx.fillStyle=C.uiBg;
  ctx.fillRect(bx,by,bw,bh);
  ctx.strokeStyle=C.uiBorder;ctx.lineWidth=2;
  ctx.strokeRect(bx,by,bw,bh);

  // Speaker name
  if(d.speaker){
    ctx.fillStyle=C.uiSpeaker;
    ctx.font='7px "Press Start 2P"';
    ctx.fillText(d.speaker,bx+8,by+12);
  }

  // Text
  const visibleText=d.text.substring(0,d.charIdx);
  ctx.fillStyle=C.uiText;
  ctx.font='7px "Press Start 2P"';

  // Word wrap
  const maxW=bw-20;
  const words=visibleText.split(' ');
  let line='', lineY=d.speaker?by+25:by+16;
  words.forEach(word=>{
    const test=line+word+' ';
    if(ctx.measureText(test).width>maxW&&line.length>0){
      ctx.fillText(line.trim(),bx+10,lineY);
      line=word+' ';lineY+=11;
    }else{line=test}
  });
  if(line.trim())ctx.fillText(line.trim(),bx+10,lineY);

  // Advance indicator
  if(d.done){
    const blinkOn=Math.floor(Date.now()/400)%2===0;
    if(blinkOn){
      ctx.fillStyle=C.uiBorder;
      ctx.fillText('â–¼',bx+bw-18,by+bh-6);
    }
  }

  // Thought bubble styling
  if(d.isThought){
    ctx.fillStyle='rgba(200,160,220,0.1)';
    ctx.fillRect(bx+1,by+1,bw-2,bh-2);
  }
}

// ============================================================
// SECTION 15: MOVEMENT & INTERACTION
// ============================================================
function isWalkable(x,y){
  const m=getMap();if(!m)return false;
  if(x<0||x>=COLS||y<0||y>=ROWS)return false;
  const tile=m.tiles[y][x];
  // Check NPC collision
  if(m.npcs){
    for(const npc of m.npcs){
      if(npc.x===x&&npc.y===y)return false;
    }
  }
  return WALKABLE.has(tile);
}

function updatePlayer(){
  if(state.dialogue||state.transition||state.screen!=='game')return;
  if(state.interactCooldown>0)state.interactCooldown--;

  if(state.player.moving){
    state.player.progress+=MOVE_SPD;
    state.player.animTimer++;
    state.player.anim=Math.floor(state.player.animTimer/4)%4;
    if(state.player.progress>=T){
      state.player.x=state.player.tx;
      state.player.y=state.player.ty;
      state.player.moving=false;
      state.player.progress=0;
      state.player.anim=0;
      state.player.animTimer=0;
      checkDoors();
    }
  }else{
    let dx=0,dy=0;
    if(input.keys['ArrowUp']||input.keys['w']||input.keys['W']){dy=-1;state.player.dir='up'}
    else if(input.keys['ArrowDown']||input.keys['s']||input.keys['S']){dy=1;state.player.dir='down'}
    else if(input.keys['ArrowLeft']||input.keys['a']||input.keys['A']){dx=-1;state.player.dir='left'}
    else if(input.keys['ArrowRight']||input.keys['d']||input.keys['D']){dx=1;state.player.dir='right'}

    if(dx!==0||dy!==0){
      const nx=state.player.x+dx, ny=state.player.y+dy;
      if(isWalkable(nx,ny)){
        state.player.tx=nx;state.player.ty=ny;
        state.player.moving=true;state.player.progress=0;
        audio.sfxStep();
      }
    }

    // Interaction
    if((input.justPressed[' ']||input.justPressed['Enter']||input.justPressed['e']||input.justPressed['f']||input.justPressed['F'])&&state.interactCooldown<=0){
      tryInteract();
    }
  }
}

function getFacingTile(){
  const d={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};
  const dd=d[state.player.dir];
  return{x:state.player.x+dd.x,y:state.player.y+dd.y};
}

function tryInteract(){
  const ft=getFacingTile();
  const m=getMap();if(!m)return;
  state.interactCooldown=10;

  // Check NPC interaction
  if(m.npcs){
    for(const npc of m.npcs){
      if(npc.x===ft.x&&npc.y===ft.y){
        interactNPC(npc);return;
      }
    }
  }

  // Check interactables
  if(m.interactables){
    for(const obj of m.interactables){
      if(obj.x===ft.x&&obj.y===ft.y){
        interactObject(obj);return;
      }
    }
  }

  // Check locked door interaction
  if(ft.x>=0&&ft.x<COLS&&ft.y>=0&&ft.y<ROWS){
    const tile=m.tiles[ft.y][ft.x];
    if(tile===TILE.DOOR_LOCK){
      interactPantry();return;
    }
  }

  // Check sign
  const signInters=m.interactables?.filter(o=>o.type==='sign'&&o.x===ft.x&&o.y===ft.y);
  if(signInters&&signInters.length>0){
    startDialogue([{speaker:'',text:signInters[0].text}]);
  }
}

function interactNPC(npc){
  audio.sfxInteract();
  if(npc.id==='duda'){
    if(state.completed.memory){
      startDialogue([{speaker:'Duda',text:'Vai lÃ¡ salvar o RÃ´mulo! Boa sorte! ðŸ˜„'}]);
    }else{
      startDialogue([
        {speaker:'Duda',text:'Rafa! Imagino que vocÃª quer uma das chaves pra destrancar aquela despensa super complexa na casa de vocÃªs.'},
        {speaker:'Duda',text:'Tudo bem, eu te dou a minha quando vocÃª conseguir ganhar nesse jogo da memÃ³ria!'},
        {speaker:'Duda',text:'Bora jogar?',onEnd:()=>{startMemoryGame()}}
      ]);
    }
  }else if(npc.id==='sra'){
    if(state.completed.cooking){
      startDialogue([{speaker:'Sra. Aquarius',text:'Obrigada pela ajuda, querida! Ficou uma delÃ­cia! ðŸ«'}]);
    }else{
      startDialogue([
        {speaker:'Sra. Aquarius',text:'Ah, querida! Que bom que apareceu!'},
        {speaker:'Sra. Aquarius',text:'Estou tentando fazer uma Bomba de Chocolate com Morango, mas minhas mÃ£os nÃ£o ajudam mais...'},
        {speaker:'Sra. Aquarius',text:'Me ajude a preparar e eu te dou a chave que o RÃ´mulo deixou aqui!'},
        {speaker:'Sra. Aquarius',text:'Preste atenÃ§Ã£o na receita: primeiro a MASSA, depois o CREME do recheio, depois o CHOCOLATE e por Ãºltimo o MORANGO!'},
        {speaker:'Sra. Aquarius',text:'Decore bem, querida â€” eu nÃ£o vou lembrar de novo! ðŸ˜„',onEnd:()=>{startCookingGame()}}
      ]);
    }
  }
}

function interactObject(obj){
  audio.sfxInteract();
  if(obj.type==='pantry'||obj.id==='pantry_door'){
    interactPantry();
  }else if(obj.type==='puzzle'){
    if(state.completed.puzzle){
      startDialogue([{speaker:'',text:'O puzzle jÃ¡ estÃ¡ completo! A chave jÃ¡ Ã© sua.'}]);
    }else{
      startDialogue([
        {speaker:'',text:'Tem peÃ§as de um puzzle espalhadas aqui... Monte a imagem para revelar a chave!'},
        {speaker:'',text:'Vamos lÃ¡!',onEnd:()=>{startPuzzleGame()}}
      ]);
    }
  }else if(obj.type==='sign'){
    startDialogue([{speaker:'',text:obj.text}]);
  }
}

function interactPantry(){
  if(state.introPhase<2){
    // First interaction - intro dialogue
    state.introPhase=2;
    state.showBubble=false;
    audio.sfxInteract();
    startDialogue([
      {speaker:'RÃ´mulo',text:'Amor! Que bom que vocÃª veio!'},
      {speaker:'RÃ´mulo',text:'EntÃ£o... eu tava descendo pra pegar uma coisinha especial de Dia dos Namorados pra vocÃª...'},
      {speaker:'RÃ´mulo',text:'Mas quando eu tava na escada, esbarrei em alguma coisa e essa porta estranhamente complexa fechou atrÃ¡s de mim!'},
      {speaker:'RÃ´mulo',text:'Agora eu tÃ´ preso aqui dentro! ðŸ˜°'},
      {speaker:'RÃ´mulo',text:'Preciso que vocÃª encontre as 3 chaves pra destrancar essa porta maluca!'},
      {speaker:'RÃ´mulo',text:'Acho que a Duda tem uma... e talvez na Aquarius e na PraÃ§a tambÃ©m...'},
      {speaker:'Rafa',text:'Ele Ã© tÃ£o estabanadinho...',isThought:true,onEnd:()=>{
        state.introPhase=4;
      }}
    ]);
  }else if(state.keys[0]&&state.keys[1]&&state.keys[2]){
    // All keys collected - ending!
    startEnding();
  }else{
    const collected=state.keys.filter(k=>k).length;
    startDialogue([
      {speaker:'RÃ´mulo',text:`VocÃª jÃ¡ tem ${collected} de 3 chaves! Continue procurando!`},
      {speaker:'RÃ´mulo',text:'Eu tÃ´ aqui te esperando! ðŸ’ª'}
    ]);
  }
}

// ============================================================
// SECTION 16: MAP TRANSITIONS
// ============================================================
function checkDoors(){
  const m=getMap();if(!m||!m.doors)return;
  for(const door of m.doors){
    if(state.player.x===door.x&&state.player.y===door.y){
      transitionToMap(door.target,door.sx,door.sy,door.dir);
      return;
    }
  }
}

function transitionToMap(mapId,sx,sy,dir){
  state.transition={phase:0,target:mapId,sx,sy,dir:dir||'down',timer:0};
}

function updateTransition(){
  if(!state.transition)return;
  const t=state.transition;
  t.timer++;
  if(t.phase===0){
    // Fade out
    if(t.timer>=15){
      state.map=t.target;
      state.player.x=t.sx;state.player.y=t.sy;
      state.player.tx=t.sx;state.player.ty=t.sy;
      state.player.dir=t.dir||'down';
      state.player.moving=false;state.player.progress=0;
      t.phase=1;t.timer=0;
    }
  }else{
    // Fade in
    if(t.timer>=15){state.transition=null}
  }
}

function renderTransition(){
  if(!state.transition)return;
  const t=state.transition;
  let alpha;
  if(t.phase===0){alpha=t.timer/15}
  else{alpha=1-t.timer/15}
  ctx.fillStyle=`rgba(0,0,0,${Math.min(1,Math.max(0,alpha))})`;
  ctx.fillRect(0,0,W,H);
}

// ============================================================
// SECTION 17: MINI-GAME â€” MEMORY
// ============================================================
function startMemoryGame(){
  state.screen='memory';
  const items=['nachos','aliancas','cruz','polonia'];
  let cards=[];
  items.forEach((item,i)=>{cards.push({id:i,item,matched:false});cards.push({id:i,item,matched:false})});
  // Shuffle
  for(let i=cards.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [cards[i],cards[j]]=[cards[j],cards[i]];
  }
  state.memoryState={cards,flipped:[],matched:0,total:4,locked:false,win:false,winTimer:0};
}

function drawMemoryCard(ctx,card,x,y,w,h,flipped){
  if(card.matched){
    // Matched - show dimmed
    ctx.fillStyle='rgba(76,175,80,0.2)';ctx.fillRect(x,y,w,h);
    ctx.strokeStyle='#4caf50';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
    drawCardIcon(ctx,card.item,x,y,w,h,0.4);
    return;
  }
  if(flipped){
    // Face up
    ctx.fillStyle=C.cardFront;ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=C.cardBorder;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
    drawCardIcon(ctx,card.item,x,y,w,h,1);
  }else{
    // Face down
    ctx.fillStyle=C.cardBack;ctx.fillRect(x,y,w,h);
    ctx.strokeStyle=C.cardBorder;ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
    // Pattern
    ctx.fillStyle=C.cardBorder+'40';
    for(let py=y+4;py<y+h-4;py+=6){
      for(let px=x+4;px<x+w-4;px+=6){
        ctx.fillRect(px,py,3,3);
      }
    }
    ctx.fillStyle=C.cardBorder;
    ctx.font='10px "Press Start 2P"';
    ctx.fillText('?',x+w/2-5,y+h/2+4);
  }
}

function drawCardIcon(ctx,item,x,y,w,h,alpha){
  const cx=x+w/2, cy=y+h/2;
  ctx.globalAlpha=alpha;
  switch(item){
    case 'nachos':
      // Triangle nachos
      ctx.fillStyle='#e8b445';
      ctx.beginPath();ctx.moveTo(cx-15,cy+10);ctx.lineTo(cx,cy-12);ctx.lineTo(cx+15,cy+10);ctx.fill();
      ctx.fillStyle='#d4a030';
      ctx.beginPath();ctx.moveTo(cx-10,cy+10);ctx.lineTo(cx,cy-5);ctx.lineTo(cx+10,cy+10);ctx.fill();
      // Cheese drizzle
      ctx.fillStyle='#f0c040';
      ctx.fillRect(cx-8,cy-2,4,3);ctx.fillRect(cx+2,cy+2,5,3);ctx.fillRect(cx-4,cy+5,3,3);
      // JalapeÃ±o
      ctx.fillStyle='#4caf50';
      ctx.fillRect(cx+5,cy-4,4,4);
      break;
    case 'aliancas':
      // Two silver rings
      ctx.strokeStyle='#c0c0c0';ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(cx-6,cy,10,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.arc(cx+6,cy,10,0,Math.PI*2);ctx.stroke();
      // Stones
      ctx.fillStyle='#add8e6';ctx.fillRect(cx-8,cy-10,4,3);
      ctx.fillStyle='#e0e0e0';
      for(let i=0;i<4;i++) ctx.fillRect(cx+2+i*3,cy-10,2,2);
      break;
    case 'cruz':
      // Cross
      ctx.fillStyle='#8b6344';
      ctx.fillRect(cx-3,cy-14,6,28);ctx.fillRect(cx-10,cy-6,20,6);
      ctx.fillStyle='#a07850';
      ctx.fillRect(cx-2,cy-13,4,26);ctx.fillRect(cx-9,cy-5,18,4);
      // Glow
      ctx.fillStyle='#ffd70040';
      ctx.beginPath();ctx.arc(cx,cy-2,12,0,Math.PI*2);ctx.fill();
      break;
    case 'polonia':
      // Polish flag
      ctx.fillStyle='#fff';ctx.fillRect(cx-16,cy-10,32,10);
      ctx.fillStyle='#dc143c';ctx.fillRect(cx-16,cy,32,10);
      ctx.strokeStyle='#666';ctx.lineWidth=1;ctx.strokeRect(cx-16,cy-10,32,20);
      break;
  }
  ctx.globalAlpha=1;
}

let memoryClickHandler=null;

function updateMemoryGame(){
  if(!state.memoryState)return;
  const ms=state.memoryState;
  if(ms.win){
    ms.winTimer++;
    if(ms.winTimer>60){
      state.screen='game';
      state.keys[0]=true;
      audio.sfxKey();
      state.completed.memory=true;
      canvas.removeEventListener('click',memoryClickHandler);
      const kc=state.keys.filter(Boolean).length;
      const msgs=[{speaker:'Duda',text:'ParabÃ©ns! VocÃª tem uma memÃ³ria incrÃ­vel! ðŸŽ‰'},{speaker:'Duda',text:'Aqui estÃ¡ a sua chave! ðŸ”‘'}];
      if(kc>=3) msgs.push({speaker:'',text:'Todas as chaves coletadas! Hora de voltar pra casa! ðŸ '});
      else msgs.push({speaker:'Duda',text:`Boa sorte! Faltam ${3-kc} chave(s)! Vai lÃ¡ salvar o RÃ´mulo ðŸ˜„`});
      startDialogue(msgs);
    }
  }
}

function renderMemoryGame(){
  if(!state.memoryState)return;
  const ms=state.memoryState;
  // Background
  ctx.fillStyle='#1a1025';ctx.fillRect(0,0,W,H);

  // Title
  ctx.fillStyle=C.uiSpeaker;ctx.font='8px "Press Start 2P"';
  ctx.fillText('Jogo da MemÃ³ria',W/2-60,20);

  // Cards grid (4x2)
  const cw=60,ch=70,gap=8;
  const totalW=4*(cw+gap)-gap;
  const startX=(W-totalW)/2;
  const startY=40;

  ms.cards.forEach((card,i)=>{
    const col=i%4,row=Math.floor(i/4);
    const cx=startX+col*(cw+gap);
    const cy=startY+row*(ch+gap);
    const isFlipped=ms.flipped.includes(i)||card.matched;
    drawMemoryCard(ctx,card,cx,cy,cw,ch,isFlipped);
  });

  if(ms.win){
    ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffd700';ctx.font='12px "Press Start 2P"';
    ctx.fillText('ParabÃ©ns! ðŸ”‘',W/2-60,H/2);
  }

  // Instruction
  if(!ms.win){
    ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='6px "Press Start 2P"';
    ctx.fillText('Clique nas cartas para encontrar os pares!',W/2-100,H-15);
  }
}

function setupMemoryClicks(){
  if(memoryClickHandler)canvas.removeEventListener('click',memoryClickHandler);
  memoryClickHandler=function(e){
    if(state.screen!=='memory'||!state.memoryState||state.memoryState.locked||state.memoryState.win)return;
    const ms=state.memoryState;
    const rect=canvas.getBoundingClientRect();
    const scaleX=W/rect.width, scaleY=H/rect.height;
    const mx=(e.clientX-rect.left)*scaleX;
    const my=(e.clientY-rect.top)*scaleY;

    const cw=60,ch=70,gap=8;
    const totalW=4*(cw+gap)-gap;
    const startX=(W-totalW)/2;
    const startY=40;

    ms.cards.forEach((card,i)=>{
      if(card.matched||ms.flipped.includes(i))return;
      const col=i%4,row=Math.floor(i/4);
      const cx=startX+col*(cw+gap);
      const cy=startY+row*(ch+gap);
      if(mx>=cx&&mx<=cx+cw&&my>=cy&&my<=cy+ch){
        audio.sfxCardFlip();
        ms.flipped.push(i);
        if(ms.flipped.length===2){
          ms.locked=true;
          const c1=ms.cards[ms.flipped[0]];
          const c2=ms.cards[ms.flipped[1]];
          if(c1.id===c2.id){
            setTimeout(()=>{
              c1.matched=true;c2.matched=true;
              ms.matched++;ms.flipped=[];ms.locked=false;
              audio.sfxMatch();
              if(ms.matched>=ms.total)ms.win=true;
            },500);
          }else{
            setTimeout(()=>{
              ms.flipped=[];ms.locked=false;
              audio.sfxWrong();
            },800);
          }
        }
      }
    });
  };
  canvas.addEventListener('click',memoryClickHandler);
}

// ============================================================
// SECTION 18: MINI-GAME â€” COOKING
// ============================================================
function startCookingGame(){
  state.screen='cooking';
  const items=['massa','creme','chocolate','morango','kiwi','tamara','pizza','hamburguer','fusilli'];
  let shuf=[...items];
  shuf.sort(()=>Math.random()-0.5);
  let conveyorItems = [];
  shuf.forEach((id,i)=>{
    conveyorItems.push({ id:id, x:W+i*60, y:80 });
  });

  state.cookingState={
    items,
    correct:['massa','creme','chocolate','morango'],
    currentStep:0,
    lives:3,
    win:false,winTimer:0,
    lose:false,
    feedback:null,feedbackTimer:0,
    conveyorItems,
    mouseX:-1,mouseY:-1,
    isMouseDown:false,
    draggedItem:null,
    hoverItem:null
  };
  setupCookingClicks();
}

function getIngredientLabel(item){
  const labels={massa:'Massa',creme:'Creme',chocolate:'Chocolate',morango:'Morango',kiwi:'Kiwi',tamara:'TÃ¢mara',pizza:'Pizza',hamburguer:'HambÃºrguer',fusilli:'Fusilli'};
  return labels[item]||item;
}

function drawIngredientIcon(ctx,item,x,y,s){
  const cx=x+s/2,cy=y+s/2;
  switch(item){
    case 'massa':
      ctx.fillStyle='#e8c97a';
      ctx.fillRect(cx-12,cy-8,24,16);
      ctx.fillStyle='#d4b86a';
      ctx.fillRect(cx-10,cy-6,20,12);
      ctx.fillStyle='#c4a85a';
      for(let i=0;i<3;i++) ctx.fillRect(cx-8+i*7,cy-4,5,8);
      break;
    case 'creme':
      // Bisnaga de creme
      ctx.fillStyle='#f5f5f5';
      ctx.fillRect(cx-6,cy-8,12,16);
      ctx.fillStyle='#e0e0e0';
      ctx.fillRect(cx-6,cy+4,12,4);
      ctx.fillStyle='#e8a0bf';
      ctx.fillRect(cx-4,cy-12,8,4);   // tampa rosa
      ctx.fillRect(cx-4,cy-2,8,3);    // rÃ³tulo
      ctx.fillStyle='#fff';
      ctx.fillRect(cx-3,cy-1,6,1);
      break;
    case 'chocolate':
      ctx.fillStyle='#5c3d2e';
      ctx.fillRect(cx-12,cy-10,24,20);
      ctx.fillStyle='#4a2d1e';
      ctx.fillRect(cx-12,cy,24,2);ctx.fillRect(cx,cy-10,2,20);
      ctx.fillStyle='#6b4c34';
      ctx.fillRect(cx-10,cy-8,8,7);ctx.fillRect(cx+2,cy-8,10,7);
      break;
    case 'morango':
      ctx.fillStyle='#e53935';
      ctx.beginPath();ctx.moveTo(cx,cy-10);ctx.lineTo(cx+10,cy+2);ctx.lineTo(cx,cy+12);ctx.lineTo(cx-10,cy+2);ctx.fill();
      ctx.fillStyle='#4caf50';ctx.fillRect(cx-4,cy-13,8,5);
      ctx.fillStyle='#ffeb3b';
      ctx.fillRect(cx-3,cy-4,2,2);ctx.fillRect(cx+2,cy,2,2);ctx.fillRect(cx-5,cy+2,2,2);ctx.fillRect(cx+4,cy+4,2,2);
      break;
    case 'kiwi':
      ctx.fillStyle='#8bc34a';
      ctx.beginPath();ctx.arc(cx,cy,11,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#c8e6c9';
      ctx.beginPath();ctx.arc(cx,cy,7,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#33691e';
      for(let a=0;a<6;a++){
        const ax=cx+Math.cos(a*Math.PI/3)*4;
        const ay=cy+Math.sin(a*Math.PI/3)*4;
        ctx.fillRect(ax-1,ay-1,2,2);
      }
      break;
    case 'tamara':
      ctx.fillStyle='#5d4037';
      ctx.beginPath();ctx.ellipse(cx,cy,7,11,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#4e342e';
      ctx.fillRect(cx-2,cy-8,4,3);
      break;
    case 'pizza':
      ctx.fillStyle='#e8c97a';
      ctx.beginPath();ctx.moveTo(cx,cy-12);ctx.lineTo(cx+14,cy+10);ctx.lineTo(cx-14,cy+10);ctx.fill();
      ctx.fillStyle='#e53935';
      ctx.beginPath();ctx.moveTo(cx,cy-6);ctx.lineTo(cx+10,cy+8);ctx.lineTo(cx-10,cy+8);ctx.fill();
      ctx.fillStyle='#ffeb3b';
      ctx.fillRect(cx-3,cy-2,4,4);ctx.fillRect(cx+2,cy+3,4,4);
      break;
    case 'hamburguer':
      ctx.fillStyle='#e8a040';
      ctx.beginPath();ctx.ellipse(cx,cy-6,12,6,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle='#6d4c2e';ctx.fillRect(cx-11,cy-2,22,6);
      ctx.fillStyle='#4caf50';ctx.fillRect(cx-10,cy+2,20,3);
      ctx.fillStyle='#e8a040';
      ctx.beginPath();ctx.ellipse(cx,cy+7,12,4,0,0,Math.PI*2);ctx.fill();
      break;
    case 'fusilli':
      ctx.fillStyle='#e8c97a';
      for(let i=0;i<4;i++){
        const fy=cy-10+i*6;
        ctx.beginPath();
        ctx.moveTo(cx-8,fy);ctx.quadraticCurveTo(cx,fy-4,cx+8,fy);
        ctx.quadraticCurveTo(cx,fy+4,cx-8,fy);
        ctx.fill();
      }
      break;
  }
}

let cookEvts=[];
function setupCookingClicks(){
  cookEvts.forEach(e=>canvas.removeEventListener(e.type,e.fn));
  cookEvts=[];
  
  const getMouse=(e)=>{
    const rect=canvas.getBoundingClientRect();
    const scaleX=W/rect.width,scaleY=H/rect.height;
    let cx=e.clientX,cy=e.clientY;
    if(e.touches){cx=e.touches[0].clientX;cy=e.touches[0].clientY;}
    return {x:(cx-rect.left)*scaleX,y:(cy-rect.top)*scaleY};
  };

  const down=(e)=>{
    if(state.screen!=='cooking'||!state.cookingState)return;
    const cs=state.cookingState;
    if(cs.win||cs.lose||cs.feedback)return;
    const m=getMouse(e);
    cs.mouseX=m.x;cs.mouseY=m.y;
    cs.isMouseDown=true;
    if(cs.hoverItem){
      cs.draggedItem=cs.hoverItem;
    }
  };
  const move=(e)=>{
    if(state.screen!=='cooking'||!state.cookingState)return;
    const m=getMouse(e);
    state.cookingState.mouseX=m.x;
    state.cookingState.mouseY=m.y;
  };
  const up=(e)=>{
    if(state.screen!=='cooking'||!state.cookingState)return;
    const cs=state.cookingState;
    cs.isMouseDown=false;
    if(cs.draggedItem){
      const boxX=W/2-25,boxY=150,boxW=50,boxH=40;
      if(cs.mouseX>=boxX&&cs.mouseX<=boxX+boxW&&cs.mouseY>=boxY&&cs.mouseY<=boxY+boxH){
        checkIngredientDrop(cs.draggedItem.id);
        const maxX=Math.max(...cs.conveyorItems.map(i=>i.x));
        cs.draggedItem.x=Math.max(maxX+60,W);
        cs.draggedItem.y=80;
      }else{
        cs.draggedItem.y=80; // snap back to belt
      }
      cs.draggedItem=null;
    }
  };

  const bind=(t,f)=>{canvas.addEventListener(t,f,{passive:false});cookEvts.push({type:t,fn:f});};
  bind('mousedown',down);bind('mousemove',move);bind('mouseup',up);
  bind('touchstart',down);bind('touchmove',move);bind('touchend',up);
}

function checkIngredientDrop(id){
  const cs=state.cookingState;
  if(id===cs.correct[cs.currentStep]){
    audio.sfxCook();
    cs.currentStep++;
    cs.feedback={type:'correct',text:'Certo! âœ…'};
    cs.feedbackTimer=30;
    if(cs.currentStep>=cs.correct.length){
      cs.win=true;cs.winTimer=0;
    }
  }else{
    audio.sfxWrong();
    cs.lives--;
    if(cs.lives<=0){
      cs.lose=true;
      cs.feedback={type:'wrong',text:'Ops! Tente de novo...'};
    }else{
      cs.feedback={type:'wrong',text:`Ops! NÃ£o Ã© esse! âŒ (${cs.lives} â¤ï¸)`};
    }
    cs.feedbackTimer=40;
  }
}

function updateCookingGame(){
  if(!state.cookingState)return;
  const cs=state.cookingState;
  if(cs.feedbackTimer>0)cs.feedbackTimer--;
  if(cs.feedbackTimer===0)cs.feedback=null;

  if(!cs.win&&!cs.lose&&!cs.feedback){
    cs.conveyorItems.forEach(item=>{
      if(item!==cs.draggedItem){
        item.x-=0.7; // belt speed
        if(item.x<-40){
          const maxX=Math.max(...cs.conveyorItems.map(i=>i.x));
          item.x=Math.max(maxX+60,W);
        }
      }else{
        item.x=cs.mouseX-20;
        item.y=cs.mouseY-20;
      }
    });

    cs.hoverItem=null;
    if(!cs.draggedItem){
      for(let i=cs.conveyorItems.length-1;i>=0;i--){
        let item=cs.conveyorItems[i];
        if(cs.mouseX>=item.x&&cs.mouseX<=item.x+40&&cs.mouseY>=item.y&&cs.mouseY<=item.y+40){
          cs.hoverItem=item;
          break;
        }
      }
    }
  }

  if(cs.win){
    cs.winTimer++;
    if(cs.winTimer>60){
      state.screen='game';
      state.keys[1]=true;
      audio.sfxKey();
      state.completed.cooking=true;
      cookEvts.forEach(e=>canvas.removeEventListener(e.type,e.fn));
      const kc=state.keys.filter(Boolean).length;
      const msgs=[{speaker:'Sra. Aquarius',text:'Ficou perfeito, querida! Que delÃ­cia! ðŸ«ðŸ“'},{speaker:'Sra. Aquarius',text:'Aqui estÃ¡ a chave! ðŸ”‘'}];
      if(kc>=3) msgs.push({speaker:'',text:'Todas as chaves coletadas! Hora de voltar pra casa! ðŸ '});
      else msgs.push({speaker:'Sra. Aquarius',text:`Obrigada pela ajuda! Faltam ${3-kc} chave(s)! Boa sorte! ðŸ’•`});
      startDialogue(msgs);
    }
  }
  if(cs.lose&&cs.feedbackTimer===0){
    cs.currentStep=0;cs.lives=3;cs.lose=false;
    cs.draggedItem=null;cs.hoverItem=null;
  }
}

function renderCookingGame(){
  if(!state.cookingState)return;
  const cs=state.cookingState;
  ctx.fillStyle=C.cookBg;ctx.fillRect(0,0,W,H);

  // Title
  ctx.fillStyle='#5c3d2e';ctx.font='8px "Press Start 2P"';
  ctx.fillText('Bomba de Chocolate',W/2-72,16);
  ctx.fillText('com Morango',W/2-44,28);

  // Progresso (sem revelar a receita)
  for(let i=0;i<cs.correct.length;i++){
    ctx.fillStyle=i<cs.currentStep?'#4caf50':'rgba(0,0,0,0.12)';
    ctx.fillRect(20+i*14,42,10,10);
    ctx.strokeStyle='#5c3d2e';ctx.lineWidth=1;
    ctx.strokeRect(20.5+i*14,42.5,10,10);
  }

  // Lives
  ctx.fillStyle='#e53935';ctx.font='8px "Press Start 2P"';
  ctx.fillText('â¤ï¸'.repeat(cs.lives),W-60,48);

  // Belt background
  const beltY=80,beltH=45;
  ctx.fillStyle='#3e2723';ctx.fillRect(0,beltY,W,beltH);
  ctx.fillStyle='#2c1c19';ctx.fillRect(0,beltY,W,2);
  ctx.fillRect(0,beltY+beltH-2,W,2);
  for(let i=0;i<W;i+=20){
    ctx.fillStyle='#4e342e';
    ctx.fillRect(i-(Date.now()/30)%20,beltY+2,2,beltH-4);
  }

  // Draw items
  cs.conveyorItems.forEach(item=>{
    if(item!==cs.draggedItem){
      drawIngredientIcon(ctx,item.id,item.x,item.y,40);
    }
  });

  // Draw drop box
  const boxX=W/2-25,boxY=150,boxW=50,boxH=40;
  ctx.fillStyle='rgba(255,255,255,0.2)';ctx.fillRect(boxX,boxY,boxW,boxH);
  ctx.strokeStyle=cs.draggedItem?'#ffd700':'#e8a0bf';
  ctx.lineWidth=2;ctx.strokeRect(boxX,boxY,boxW,boxH);
  ctx.fillStyle='#fff';ctx.font='6px "Press Start 2P"';
  ctx.fillText('SOLTE AQUI',boxX+2,boxY+boxH+12);

  // Tooltip
  if(cs.hoverItem&&!cs.draggedItem){
    const label=getIngredientLabel(cs.hoverItem.id);
    const lw=ctx.measureText(label).width;
    const tx=cs.hoverItem.x+20-lw/2, ty=cs.hoverItem.y-10;
    ctx.fillStyle='rgba(0,0,0,0.8)';ctx.fillRect(tx-3,ty-7,lw+6,12);
    ctx.fillStyle='#fff';ctx.font='6px "Press Start 2P"';
    ctx.fillText(label,tx,ty+2);
  }

  // Dragged item
  if(cs.draggedItem){
    drawIngredientIcon(ctx,cs.draggedItem.id,cs.draggedItem.x,cs.draggedItem.y,40);
  }

  // Feedback
  if(cs.feedback){
    ctx.fillStyle=cs.feedback.type==='correct'?'rgba(76,175,80,0.9)':'rgba(244,67,54,0.9)';
    ctx.fillRect(W/2-80,H/2-15,160,30);
    ctx.fillStyle='#fff';ctx.font='7px "Press Start 2P"';
    const fw=ctx.measureText(cs.feedback.text).width;
    ctx.fillText(cs.feedback.text,W/2-fw/2,H/2+3);
  }

  if(cs.win){
    ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#ffd700';ctx.font='12px "Press Start 2P"';
    ctx.fillText('DelÃ­cia! ðŸ”‘',W/2-50,H/2);
  }
}

// ============================================================
// SECTION 19: MINI-GAME â€” PUZZLE
// ============================================================
let puzzleImg=null;
let puzzleImgLoaded=false;

function loadPuzzleImage(){
  puzzleImg=new Image();
  puzzleImg.onload=()=>{puzzleImgLoaded=true};
  puzzleImg.onerror=()=>{puzzleImgLoaded=false};
  puzzleImg.src='assets/game/puzzle_photo.jpeg';
}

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
    dragged:null,   // peÃ§a sendo arrastada
    dragX:0,dragY:0,
    win:false,winTimer:0,
  };
  setupPuzzleDrag();
}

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
    // pegar peÃ§a do painel
    const available=ps.pieces.filter(p=>p.currentSlot===-1).sort((a,b)=>a.displayOrder-b.displayOrder);
    for(let i=0;i<available.length;i++){
      const py=L.panelY+i*(L.pieceH+6);
      if(m.x>=L.panelX-4&&m.x<=L.panelX+L.pieceW+4&&m.y>=py-4&&m.y<=py+L.pieceH+4){
        ps.dragged=available[i];ps.dragX=m.x;ps.dragY=m.y;
        audio.sfxCardFlip();
        return;
      }
    }
    // pegar peÃ§a jÃ¡ encaixada (permite reorganizar)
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
          audio.sfxWrong(); // volta pro painel (currentSlot jÃ¡ Ã© -1)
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

function updatePuzzleGame(){
  if(!state.puzzleState)return;
  const ps=state.puzzleState;
  if(ps.win){
    ps.winTimer++;
    if(ps.winTimer>60){
      state.screen='game';
      state.keys[2]=true;
      audio.sfxKey();
      state.completed.puzzle=true;
      puzzleEvts.forEach(e=>canvas.removeEventListener(e.type,e.fn));
      puzzleEvts=[];
      const kc=state.keys.filter(Boolean).length;
      const msgs=[{speaker:'',text:'A imagem se formou! Uma lembranÃ§a linda de vocÃªs dois... ðŸ’•'},{speaker:'',text:'Mais uma chave! ðŸ”‘'}];
      if(kc>=3) msgs.push({speaker:'',text:'Todas as chaves coletadas! Hora de voltar pra casa! ðŸ '});
      else msgs.push({speaker:'',text:`Faltam ${3-kc} chave(s)! Continue explorando! ðŸ’ª`});
      startDialogue(msgs);
    }
  }
}

function renderPuzzleGame(){
  if(!state.puzzleState)return;
  const ps=state.puzzleState;
  const L=puzzleLayout();
  ctx.fillStyle=C.puzzleBg;ctx.fillRect(0,0,W,H);

  ctx.fillStyle=C.uiSpeaker;ctx.font='8px "Press Start 2P"';
  ctx.fillText('Monte o Puzzle',W/2-55,20);
  ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='6px "Press Start 2P"';
  ctx.fillText('Arraste as peÃ§as para o lugar certo',W/2-92,35);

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

  // Painel de peÃ§as disponÃ­veis
  const available=ps.pieces.filter(p=>p.currentSlot===-1&&p!==ps.dragged).sort((a,b)=>a.displayOrder-b.displayOrder);
  ctx.fillStyle='rgba(255,255,255,0.5)';ctx.font='6px "Press Start 2P"';
  ctx.fillText('PeÃ§as:',L.panelX,L.panelY-5);
  // (a posiÃ§Ã£o no painel considera TODAS as nÃ£o-encaixadas, para a peÃ§a arrastada nÃ£o embaralhar as outras)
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

  // PeÃ§a arrastada (por cima de tudo, centrada no cursor)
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
    ctx.fillText('Completo! ðŸ”‘',W/2-50,imgY+imgH+20);
  }
}

function drawPuzzlePieceFallback(ctx,id,x,y,s){
  // Draw a colored quadrant with pixel art of the couple
  const colors=['#e8a0bf','#c97bb6','#a07850','#7b5ea7'];
  ctx.fillStyle=colors[id];ctx.fillRect(x+2,y+2,s-4,s-4);
  // Draw couple silhouette
  ctx.fillStyle='rgba(0,0,0,0.2)';
  if(id===0){// top-left: Rafa head
    ctx.beginPath();ctx.arc(x+s/2+5,y+s-5,10,0,Math.PI*2);ctx.fill();
  }else if(id===1){// top-right: RÃ´mulo head
    ctx.beginPath();ctx.arc(x+s/2-5,y+s-5,12,0,Math.PI*2);ctx.fill();
  }else if(id===2){// bottom-left: Rafa body
    ctx.fillRect(x+s/2-3,y+2,12,s-6);
  }else{// bottom-right: RÃ´mulo body
    ctx.fillRect(x+2,y+2,14,s-6);
  }
  // Label
  ctx.fillStyle='rgba(255,255,255,0.7)';ctx.font='7px "Press Start 2P"';
  ctx.fillText(String(id+1),x+s/2-3,y+s/2+3);
}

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
  // contorno em 4 direÃ§Ãµes + preenchimento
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
  // framboesa pixelada ao lado do tÃ­tulo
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
  // cÃ©u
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
  // tÃ­tulo (PNG se existir, senÃ£o logo desenhado)
  const bob=Math.sin(t*2)*3;
  if(titleImgLoaded){
    const tw=200,th=tw*(titleImg.naturalHeight/titleImg.naturalWidth);
    ctx.drawImage(titleImg,W/2-tw/2,46+bob,tw,th);
  }else{
    drawTitleLogo(78+bob);
  }
  // botÃ£o Jogar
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

// ============================================================
// SECTION 20: ENDING SEQUENCE
// ============================================================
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
    '<div class="paper"><h1>Para VocÃª</h1><div class="seal">ðŸ’Œ</div>'+
    '<div class="text">'+LETTER_TEXT.replace(/&/g,'&amp;').replace(/</g,'&lt;')+'</div>'+
    '<div class="sign">Com todo o meu amor,<br>RÃ´mulo â¤ï¸</div></div></body></html>');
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

function startEnding(){
  state.screen='ending';
  state.endingPhase=0;
  state.endingTimer=0;
  audio.stopMusic();
  audio.sfxDoorOpen();
  startDialogue([
    {speaker:'',text:'*As trÃªs chaves giram nas fechaduras...*'},
    {speaker:'',text:'*A porta se abre lentamente...*',onEnd:()=>{
      state.endingPhase=1;state.endingTimer=0;
    }}
  ]);
}

const LETTER_TEXT=`Meu amor,

[Aqui vai a sua carta de amor para a Rafa]

[Escreva do coraÃ§Ã£o â€” conte o que ela significa pra vocÃª, relembre momentos especiais, fale sobre o futuro de vocÃªs juntos]

[Substitua todo este placeholder pelo seu texto real antes de publicar]

Com todo o meu amor, para sempre.`;

function updateEnding(){
  state.endingTimer++;
  if(state.endingPhase===1){
    // RÃ´mulo exits - show dialogue
    if(state.endingTimer===1){
      startDialogue([
        {speaker:'RÃ´mulo',text:'Finalmente! Achei que ia ficar lÃ¡ pra sempre! ðŸ˜…'},
        {speaker:'RÃ´mulo',text:'Mas... todo esse sufoco valeu a pena.'},
        {speaker:'RÃ´mulo',text:'Porque eu tinha ido pegar isso aqui pra vocÃª...'},
        {speaker:'',text:'*RÃ´mulo entrega um envelope com um selo de coraÃ§Ã£o â¤ï¸*',onEnd:()=>{
          audio.sfxEnvelope();
          state.endingPhase=2;state.endingTimer=0;
        }}
      ]);
    }
  }else if(state.endingPhase===2){
    // Show letter
    if(state.endingTimer===1){
      showLetter();
    }
  }else if(state.endingPhase===3){
    // Final cutscene
    if(state.endingTimer===1)audio.startEndingMusic();
    if(state.endingTimer>=240)state.endingPhase=4;
  }
}

function showLetter(){
  const overlay=document.getElementById('letter-overlay');
  const textEl=document.getElementById('letter-text');
  overlay.style.display='flex';
  // Typewriter effect
  let idx=0;
  textEl.textContent='';
  const timer=setInterval(()=>{
    if(idx<LETTER_TEXT.length){
      textEl.textContent+=LETTER_TEXT[idx];idx++;
    }else{
      clearInterval(timer);
    }
  },30);

  document.getElementById('letter-continue').onclick=()=>{
    clearInterval(timer);
    overlay.style.display='none';
    state.endingPhase=3;state.endingTimer=0;
  };
}

function drawPixelHeart(ctx,x,y,scale,color){
  ctx.fillStyle=color;
  const s=scale; // 1 = coraÃ§Ã£o de 7x6 px
  ctx.fillRect(x+1*s,y,2*s,1*s);
  ctx.fillRect(x+4*s,y,2*s,1*s);
  ctx.fillRect(x,y+1*s,7*s,2*s);
  ctx.fillRect(x+1*s,y+3*s,5*s,1*s);
  ctx.fillRect(x+2*s,y+4*s,3*s,1*s);
  ctx.fillRect(x+3*s,y+5*s,1*s,1*s);
}

function renderEnding(){
  if(state.endingPhase<3){
    // Render the home map with pantry open
    renderMap();
    // Draw RÃ´mulo near the pantry if phase >= 1
    if(state.endingPhase>=1){
      drawCharSprite(ctx,'romulo',13*T,9*T,'down',Math.floor(state.endingTimer/8)%4);
    }
    renderPlayer();
    renderDialogue();
    return;
  }

  // Phase 3+: cutscene final â€” pÃ´r do sol
  const t=state.endingTimer;
  const horizonY=140, groundY=158;

  // CÃ©u (fixo)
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

  // ChÃ£o
  const gg=ctx.createLinearGradient(0,groundY,0,H);
  gg.addColorStop(0,'#3d7a2e');gg.addColorStop(1,'#1e3d17');
  ctx.fillStyle=gg;ctx.fillRect(0,groundY-8,W,H-groundY+8);
  ctx.fillStyle='#4a8c3f';
  for(let i=0;i<W;i+=8){
    ctx.fillRect(i,groundY-10+Math.sin(i/10)*2,4,4);
  }

  // Campo de flores (acima da linha do chÃ£o, em fileiras)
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

  // Casal de mÃ£os dadas, olhando um pro outro
  const charY=groundY-22;
  const charX=W/2;
  if(t>10){
    drawCharSprite(ctx,'rafa',charX-16,charY,'right',0);
    drawCharSprite(ctx,'romulo',charX+2,charY,'left',0);
    // mÃ£os dadas: ponte de pixels entre os dois
    ctx.fillStyle=CHARS.rafa.skin;
    ctx.fillRect(charX-1,charY+9,3,2);
    ctx.fillStyle=CHARS.romulo.skin;
    ctx.fillRect(charX+2,charY+9,3,2);
  }

  // CoraÃ§Ãµes pixel-art subindo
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

  // Mensagens (posiÃ§Ãµes fixas)
  if(t>80){
    const msgAlpha=Math.min(1,(t-80)/30);
    ctx.globalAlpha=msgAlpha;
    ctx.fillStyle='#fff';ctx.font='14px "Press Start 2P"';
    const msg='Eu amo vocÃª';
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

  // Menu final (fase 4) â€” desenhado na Task 9
  if(state.endingPhase>=4)renderEndingMenu();
}

// ============================================================
// SECTION 21: MAIN UPDATE
// ============================================================
function update(){
  if(state.screen==='game'){
    updatePlayer();
    updateDialogue();
    updateTransition();
    state.bubbleTimer++;
  }else if(state.screen==='memory'){
    updateMemoryGame();
    updateDialogue();
  }else if(state.screen==='cooking'){
    updateCookingGame();
  }else if(state.screen==='puzzle'){
    updatePuzzleGame();
  }else if(state.screen==='ending'){
    updateDialogue();
    if(!state.dialogue) updateEnding();
  }else if(state.screen==='menu'){
    updateMenu();
  }
  input.update();
}

// ============================================================
// SECTION 22: MAIN RENDER
// ============================================================
function render(){
  ctx.clearRect(0,0,W,H);

  if(state.screen==='game'){
    renderMap();
    renderNPCs();
    renderPlayer();
    renderBubbles();
    renderHUD();
    renderDialogue();
    renderTransition();

    // Show hint for all keys collected
    if(state.keys[0]&&state.keys[1]&&state.keys[2]&&!state.dialogue){
      ctx.fillStyle='rgba(0,0,0,0.6)';
      ctx.fillRect(W/2-80,2,160,14);
      ctx.fillStyle='#ffd700';ctx.font='6px "Press Start 2P"';
      ctx.fillText('ðŸ”‘ Volte para casa! ðŸ ',W/2-55,12);
    }
  }else if(state.screen==='memory'){
    renderMemoryGame();
    renderDialogue();
  }else if(state.screen==='cooking'){
    renderCookingGame();
  }else if(state.screen==='puzzle'){
    renderPuzzleGame();
  }else if(state.screen==='ending'){
    renderEnding();
  }else if(state.screen==='menu'){
    renderMenu();
  }

  // Interaction hint
  if(state.screen==='game'&&!state.dialogue&&!state.transition&&state.introPhase>=1){
    const ft=getFacingTile();
    const m=getMap();
    let showHint=false;
    if(m){
      if(m.npcs){for(const n of m.npcs){if(n.x===ft.x&&n.y===ft.y)showHint=true}}
      if(m.interactables){for(const o of m.interactables){if(o.x===ft.x&&o.y===ft.y)showHint=true}}
      if(ft.x>=0&&ft.x<COLS&&ft.y>=0&&ft.y<ROWS){
        if(m.tiles[ft.y][ft.x]===TILE.DOOR_LOCK)showHint=true;
      }
    }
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
      // exclamaÃ§Ã£o piscante
      if(Math.floor(Date.now()/500)%2===0){
        ctx.fillStyle='rgba(255,215,0,0.9)';
        ctx.font='8px "Press Start 2P"';
        ctx.fillText('!',bx+17,by+10);
      }
    }
  }
}

// ============================================================
// SECTION 23: GAME LOOP
// ============================================================
function gameLoop(){
  if(state.screen!=='password'){
    update();
    render();
  }
  requestAnimationFrame(gameLoop);
}

// ============================================================
// SECTION 24: PASSWORD SCREEN
// ============================================================
function initPasswordScreen(){
  const pwInput=document.getElementById('pw-input');
  const pwBtn=document.getElementById('pw-btn');
  const pwError=document.getElementById('pw-error');
  const starsContainer=document.getElementById('stars-container');

  // Generate stars
  for(let i=0;i<60;i++){
    const star=document.createElement('div');
    star.className='star';
    star.style.left=Math.random()*100+'%';
    star.style.top=Math.random()*100+'%';
    const size=Math.random()*3+1;
    star.style.width=size+'px';star.style.height=size+'px';
    star.style.setProperty('--dur',(Math.random()*3+2)+'s');
    starsContainer.appendChild(star);
  }

  // Auto-format date input
  pwInput.addEventListener('input',function(){
    let v=this.value.replace(/\D/g,'');
    if(v.length>2)v=v.slice(0,2)+'/'+v.slice(2);
    if(v.length>5)v=v.slice(0,5)+'/'+v.slice(5);
    if(v.length>10)v=v.slice(0,10);
    this.value=v;
  });

  function tryPassword(){
    const raw=pwInput.value.replace(/\D/g,'');
    if(raw===PASSWORD){
      pwError.textContent='ðŸ’• Acesso liberado!';
      pwError.style.color='#4caf50';
      audio.init();audio.resume();
      audio.sfxMatch();
      setTimeout(()=>{
        document.getElementById('password-screen').classList.add('hidden');
        document.getElementById('game-wrapper').classList.remove('hidden');
        document.getElementById('mobile-controls').classList.remove('hidden');
        state.screen='menu';
        resizeCanvas();
        startMenuMusic();
      },800);
    }else{
      pwError.textContent='Hmm, tenta de novo... ðŸ’•';
      pwError.style.color='#ff6b8a';
      pwInput.value='';
      pwInput.focus();
      pwInput.style.borderColor='#ff6b8a';
      setTimeout(()=>{pwInput.style.borderColor='rgba(232,160,191,0.3)'},1000);
    }
  }

  pwBtn.addEventListener('click',tryPassword);
  pwInput.addEventListener('keydown',e=>{if(e.key==='Enter')tryPassword()});
  pwInput.focus();
}

// ============================================================
// SECTION 25: GAME INITIALIZATION
// ============================================================
function initGame(){
  const m=MAPS[state.map];
  if(m&&m.playerStart){
    state.player.x=m.playerStart.x;
    state.player.y=m.playerStart.y;
    state.player.tx=m.playerStart.x;
    state.player.ty=m.playerStart.y;
  }
  state.introPhase=1;
  state.showBubble=true;
  loadPuzzleImage();
  // Setup mini-game click handlers
  setupMemoryClicks();
}

// ============================================================
// SECTION 26: BOOT
// ============================================================
window.addEventListener('load',()=>{
  document.getElementById('loading-overlay').classList.add('hidden');
  input.init();
  initPasswordScreen();
  resizeCanvas();
  requestAnimationFrame(gameLoop);
});

// Resume audio context on first interaction
document.addEventListener('click',()=>{audio.init();audio.resume()},{once:false});
document.addEventListener('touchstart',()=>{audio.init();audio.resume()},{once:false});

})();
