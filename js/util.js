'use strict';
const VW=960,VH=576,T=32,MW=1400,MH=180,SURF=104,FL=[32,68,104,140,176],SHAFT=[[200,640,1100],[24,480,900,1290],[330,760,1180],[140,560,1000,1360]],CASTLES=[96,120,400,610,980,1230],CW=8,DCD=75;
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const ovl=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const ALT=[[800,'axe',0],[400,'spear',1],[1000,'dash',1],[250,'heal',2],[700,'ice',3],[900,'fire',4],[500,'dj',4]].map(a=>({c:a[0],k:a[1],l:a[2],r:FL[a[2]]}));
const ORDEM=['heal','dj','spear','fire','dash','ice','axe']; /* ordem em que as habilidades são obtidas nos altares */
const ABIL={heal:['Magia de Cura','L, F ou clique do meio · H cura direto'],dj:['Pulo Duplo','Aperte pulo de novo no ar'],spear:['Lança','Tecla 2 · K ou clique direito arremessa'],fire:['Magia de Fogo','Rompe os selos de fogo'],dash:['Esquiva (Dash)','Shift avança na direção do mouse'],ice:['Magia de Gelo','Estilhaços que desaceleram'],axe:['Machado','Tecla 3 · quebra paredes marrons']};
const AC={heal:'#7dff9a',dj:'#bfe8ff',spear:'#e8f0ff',fire:'#ff7a2a',dash:'#9bd6ff',ice:'#8ee8ff',axe:'#ffd24a'};
const ZN=['Mapa nas Nuvens','Mapa nas Montanhas','Terra de Árvores e Castelos','Caverna de Gelo','Inferno'];
const PAL=[['#c9dcf0','#ffffff'],['#5d6378','#e8f0ff'],['#5a4030','#4f9a3f'],['#2b5a6b','#9fe0f0'],['#5a1f2d','#ff6a3a']];
const SKY=[['#5fa8e8','#d6ecff','#ffffff','#9cc4ec'],['#3a78b8','#a8d4ee','#ffe08a','#6a7a96'],['#3a78b8','#a8d4ee','#ffe08a','#3a6a4a'],['#0e3040','#04141c','#bff4ff','#0a2230'],['#3a0f1a','#14040a','#ff4a6a','#2a0a12']];
const zoneY=y=>cl(Math.floor(y/T/36),0,4);
const sh=(l,c)=>[...(SHAFT[l-1]||[]),...(SHAFT[l]||[])].some(s=>c>s-4&&c<s+19);
const SHOPS=[{c:20,k:'F',l:2,r:FL[2]}];
for(let l=0;l<5;l++)[130,430,790,1060].forEach((b,i)=>{let c=b+l*(i==3?25:37);while(sh(l,c)||sh(l,c+3)||ALT.some(a=>a.l==l&&Math.abs(a.c-c)<10)||(l==2&&CASTLES.some(x=>c>x-6&&c<x+CW+4)))c+=17;SHOPS.push({c,k:'FMH'[(i+l)%3],l,r:FL[l]})});
const BIND_DEF={left:['ArrowLeft','KeyA'],right:['ArrowRight','KeyD'],up:['ArrowUp','KeyW'],down:['ArrowDown','KeyS'],jump:['Space'],run:['ShiftLeft','ShiftRight'],roll:[],attack:['KeyJ'],skill:['KeyK'],dash:['KeyL'],classe:['KeyI'],habnext:['KeyO'],magic:['KeyU'],interact:['KeyE'],heal:['KeyH'],weapon:['KeyQ'],mnext:['KeyR','Tab'],teleport:['KeyT'],w1:['Digit1'],w2:['Digit2'],w3:['Digit3']};
const BIND_NM={left:'Mover à esquerda',right:'Mover à direita',up:'Mirar para cima',down:'Baixo (2x rápido = rolar)',jump:'Pular / pulo duplo',run:'Correr (segurar)',roll:'Rolar (tecla extra)',attack:'Ataque principal',skill:'Arma secundária / defesa',dash:'Dash (8 direções)',classe:'Habilidade de classe',habnext:'Trocar habilidade de classe',magic:'Magia',interact:'Interagir (lojas)',heal:'Magia de cura',weapon:'Trocar arma',mnext:'Trocar magia',teleport:'Voltar ao ponto salvo',w1:'Escolher espada',w2:'Escolher lança',w3:'Escolher machado'};
let BIND=JSON.parse(JSON.stringify(BIND_DEF));
try{const s=JSON.parse(localStorage.getItem('fm_bind2')||'null');if(s)for(const k in BIND_DEF)if(Array.isArray(s[k]))BIND[k]=s[k]}catch(e){}
const ex=c=>c.flatMap(x=>BIND[x]||[x]);
const Input={k:{},p:{},mx:720,my:288,get mouse(){return 0},set mouse(v){}, /* sem mouse: mira e dash usam as teclas de direção */
 down(...c){return ex(c).some(x=>this.k[x])?1:0},
 hit(...c){let r=0;for(const x of ex(c))if(this.p[x]){r=1;this.p[x]=0}return r},
 clear(){this.p={}}};
