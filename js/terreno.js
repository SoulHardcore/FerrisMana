'use strict';
/* Terreno em pixel art: cada bloco de 32x32 vira 16x16 pixels (1 pixel = 2x2), gerado por regras de pixel com
   paleta de 4 tons por zona, contorno escuro, rejunte de pedra, grama/neve/gelo/lava na borda de cima. */
var TIL={S:2,N:16,cache:{},
 /* [escuro, médio, claro, contorno, superfície escura, superfície média, superfície clara] */
 Z:[['#8ea8cc','#c9dcf0','#ffffff','#5f7aa6','#c9dcf0','#ffffff','#ffffff'],
    ['#3e4358','#5d6378','#8890a8','#222636','#cfd9ee','#e8f0ff','#ffffff'],
    ['#40291c','#5a4030','#7c5a3e','#24150c','#2f6a2a','#4f9a3f','#8ee070'],
    ['#1b3c4a','#2b5a6b','#4a8a9c','#0c1e28','#6ab8d0','#9fe0f0','#e0ffff'],
    ['#3a1019','#5a1f2d','#7e3040','#1c060c','#d03a1a','#ff6a3a','#ffd060']],
 H(a,b,c){let h=(a*374761393+b*668265263+c*1274126177)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)%1000},
 make(z,fl,v){const N=this.N,S=this.S,Zc=this.Z[z],can=document.createElement('canvas');can.width=N;can.height=N;const x=can.getContext('2d');
  const U=fl&1,D=fl&2,L=fl&4,R=fl&8,px=(i,j,c)=>{x.fillStyle=c;x.fillRect(i,j,1,1)};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const h=this.H(i,j,v*7+z),h2=this.H(i>>1,j>>1,v*3+z+9);let c=Zc[1];
   if(z==2){if(h<70)c=Zc[0];else if(h<130)c=Zc[2];if(h2<45&&h<500)c=Zc[2];if(i%8>=2&&i%8<=4&&(j+v*3)%9==4)c=Zc[0]}
   else if(z==0){c=j>9?(h<300?Zc[0]:Zc[1]):h<120?Zc[2]:Zc[1];if(j<4&&h<500)c=Zc[2]}
   else{const row=(j+v*3)%8,off=((j+v*3)>>3)%2?4:0;if(row==7)c=Zc[0];else if((i+off)%8==7)c=Zc[0];else{if(row==0||(i+off)%8==0)c=h<650?Zc[2]:Zc[1];else if(h<60)c=Zc[0];else if(h<110)c=Zc[2]}}
   if(z==4&&h<18)c='#ff6a3a';if(z==3&&h<12)c='#9fe0f0';px(i,j,c)}
  if(D)for(let i=0;i<N;i++){px(i,N-2,Zc[0]);px(i,N-1,Zc[3])}
  if(L)for(let j=0;j<N;j++){px(1,j,Zc[2]);px(0,j,Zc[3])}
  if(R)for(let j=0;j<N;j++){px(N-2,j,Zc[0]);px(N-1,j,Zc[3])}
  if(U){for(let i=0;i<N;i++){const h=this.H(i,v,z+50),dr=2+(h%100<45?2:h%100<70?1:0);
    px(i,0,Zc[3]);px(i,1,Zc[6]);px(i,2,Zc[5]);for(let j=3;j<=dr;j++)px(i,j,Zc[4]);if(z==2||z==4)px(i,dr+1,Zc[3]+'99')}
   if(z==1||z==0)for(let i=0;i<N;i++)px(i,3,Zc[4])}
  /* cantos arredondados */
  const k=(i,j)=>{x.clearRect(i,j,1,1)};
  if(U&&L){k(0,0);k(1,0);k(0,1);px(2,0,Zc[3]);px(0,2,Zc[3]);px(1,1,Zc[3])}
  if(U&&R){k(N-1,0);k(N-2,0);k(N-1,1);px(N-3,0,Zc[3]);px(N-1,2,Zc[3]);px(N-2,1,Zc[3])}
  if(D&&L){k(0,N-1);k(1,N-1);k(0,N-2)}
  if(D&&R){k(N-1,N-1);k(N-2,N-1);k(N-1,N-2)}
  return can},
 get(z,fl,v){const k=z*256+fl*8+v;return this.cache[k]||(this.cache[k]=this.make(z,fl,v))},
 tile(L,c,r,x,y){const z=zoneY(y),fl=(L.at(c,r-1)==0?1:0)|(L.at(c,r+1)==0?2:0)|(L.at(c-1,r)==0?4:0)|(L.at(c+1,r)==0?8:0),v=this.H(c,r,1)%4;
  g.imageSmoothingEnabled=false;g.drawImage(this.get(z,fl,v),x,y,T,T);
  if(fl&1&&(c*11+r)%7==0)this.deco(z,x,y)},
 /* rampa: colunas de pixels com altura crescente, mesma textura do bloco */
 ramp(t,x,y){const z=zoneY(y),b=this.get(z,0,(x/T+y/T)%4|0),Zc=this.Z[z];g.imageSmoothingEnabled=false;
  for(let i=0;i<16;i++){const h=t==7?i+1:16-i;g.drawImage(b,i,16-h,1,h,x+i*2,y+(16-h)*2,2,h*2)}
  for(let i=0;i<16;i++){const h=t==7?i+1:16-i,ty=y+(16-h)*2;g.fillStyle=Zc[3];g.fillRect(x+i*2,ty,2,2);g.fillStyle=Zc[6];g.fillRect(x+i*2,ty+2,2,2);g.fillStyle=Zc[5];g.fillRect(x+i*2,ty+4,2,2);g.fillStyle=Zc[4];g.fillRect(x+i*2,ty+6,2,2)}},
 deco(z,x,y){
  if(z==2){const t=this.TREE;for(let j=0;j<t.length;j++)for(let i=0;i<t[j].length;i++){const c=this.TC[t[j][i]];if(c){g.fillStyle=c;g.fillRect(x+2+i*2,y-t.length*2+j*2,2,2)}}}
  else{const col=z==3?['#9fe0f0','#4a8a9c']:z==4?['#ff6a3a','#7e3040']:['#e8f0ff','#8890a8'];for(const[o,hh]of[[2,9],[8,14],[13,7]]){g.fillStyle=col[1];g.fillRect(x+o*2,y-hh*2,6,hh*2);g.fillStyle=col[0];g.fillRect(x+o*2,y-hh*2+2,2,hh*2-2);g.fillStyle='#fff8';g.fillRect(x+o*2,y-hh*2,2,2)}}},
 TC:{k:'#1c140c',t:'#5a3a20',u:'#7c5a3e',d:'#1f5a2c',m:'#2f8a3a',l:'#5ac85a',h:'#9af07a'},
 TREE:["......kkkk......",
       "....kkmmllkk....",
       "...kmmlllhlmk...",
       "..kmlllhhhllmk..",
       "..kmmllhhllmmk..",
       ".kdmmmllllmmmdk.",
       ".kddmmmmmmmmddk.",
       "..kdddmmmmdddk..",
       "...kkddddddkk...",
       ".....kktuk......",
       "......ktuk......",
       "......ktuk......",
       ".....kttuuk....."]};
{const _dr=Level.prototype.drawRamp;Level.prototype.drawRamp=function(t,x,y,r){if(typeof document.createElement!='function')return _dr.call(this,t,x,y,r);TIL.ramp(t,x,y)}}
