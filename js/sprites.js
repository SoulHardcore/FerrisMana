'use strict';
/* Sprites de pixel art feitos à mão (grade 16x24, cada pixel = 2x2 no jogo). Cores por classe trocam a paleta.
   Legenda: K contorno, h/H/L capuz (escuro/médio/claro), C/D/c manto (médio/claro/escuro), t detalhe, g cinto,
   s/S pele (clara/sombra), e olho, b/B botas. */
const SPR={S:2,W:16,H:24,cache:{}};
SPR.TOP=[
 "....KKKKKK......",
 "...KhhHHHhhK....",
 "..KhHHLLLHHhK...",
 ".KhHHLLHHHHHhK..",
 ".KhHHHHttttHhK..",
 ".KhHHHtssssstK..",
 "KhhHHHtsesssstK.",
 "KhHHHHtsssssstK.",
 "KhHHHHHtsssStK..",
 ".KhHHHHHttttKK..",
 ".KhhHHHHCCCCK...",
 ".KhCCCCCCCCCCK..",
 ".KhCCDDCCCCCCK..",
 ".KhCDDCCCCCCsK..",
 ".KhCDCCCCCCCsK..",
 ".KhcgggggggggK..",
 "..KhCCCCCCCCcK..",
 "..KhCDCCCCCCcK..",
 "..KCCDCCCCCccK..",
 "..KhCCCCCCCcccK.",
 ".KhCCCCCCCCCcccK",
 ".KttttttttttttK."];
SPR.FEET={
 idle:[".KbbbbKKbbbbK...",".KKKKKKKKKKKK..."],
 runA:[".KbbbbK..KbbbbK.",".KKKKKK..KKKKKK."],
 runB:["..KbbbbKbbbbK...","..KKKKKKKKKKK..."],
 jump:[".KbbbK..KbbbK...",".KKKKK..KKKKK..."]};
SPR.PAL={
 base:{K:'#14101c',s:'#f0c090',S:'#c88c60',e:'#20202a',b:'#3a2418',B:'#6a4a2c',g:'#d4af37'},
 sem:{h:'#3a2a1c',H:'#6a4a2c',L:'#9a7040',C:'#6a6a58',D:'#9a9a80',c:'#454538',t:'#e4a672'},
 sam:{h:'#4a1018',H:'#8a1c28',L:'#c03040',C:'#3a3a48',D:'#5a5a70',c:'#24242e',t:'#ffd36b'},
 esp:{h:'#3a4a6a',H:'#6a7a9c',L:'#a8b8d8',C:'#3a54a0',D:'#6a88d0',c:'#26386c',t:'#ffd36b'},
 arc:{h:'#1a3a22',H:'#2c6a3a',L:'#5aa05a',C:'#7a5a38',D:'#a08050',c:'#4a3220',t:'#d8c890'}};
SPR.frame=function(cls,fr){const k=cls+fr;if(this.cache[k])return this.cache[k];
 const rows=this.TOP.concat(this.FEET[fr]),pal=Object.assign({},this.PAL.base,this.PAL[cls]||this.PAL.sem),can=typeof document!='undefined'&&typeof document.createElement=='function'?document.createElement('canvas'):null;
 if(can){can.width=this.W;can.height=this.H;const x=can.getContext('2d');for(let y=0;y<rows.length;y++)for(let i=0;i<this.W;i++){const c=pal[rows[y][i]];if(c){x.fillStyle=c;x.fillRect(i,y,1,1)}}}
 return this.cache[k]={can,rows,pal}};
/* desenha o corpo na posição do jogador (já com translate no centro-x e escala de direção) */
SPR.body=function(P,br,air,mv){const fr=air?'jump':mv?(Math.floor(G.tm/6)%2?'runA':'runB'):'idle',f=this.frame(P.cls||'sem',fr),bob=mv?(Math.floor(G.tm/6)%2?-2:0):br*1.5;
 const ox=-this.W,oy=40-this.H*this.S+bob;
 if(f.can){g.save();g.imageSmoothingEnabled=false;g.drawImage(f.can,ox,oy,this.W*this.S,this.H*this.S);g.restore()}
 else{for(let y=0;y<f.rows.length;y++)for(let i=0;i<this.W;i++){const c=f.pal[f.rows[y][i]];if(c){g.fillStyle=c;g.fillRect(ox+i*this.S,oy+y*this.S,this.S,this.S)}}}};
