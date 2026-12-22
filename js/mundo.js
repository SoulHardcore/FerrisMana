'use strict';
/* Etapa 3: detalhes orgânicos do cenário: raízes e gotas nos tetos, pedras e arbustos no chão, cristais nas cavernas */
const _md=Level.prototype.draw;
Level.prototype.draw=function(cx,cy){_md.call(this,cx,cy);const c0=Math.floor(cx/T),c1=c0+31,r0=Math.max(0,Math.floor(cy/T)-3),r1=Math.min(MH,r0+25),t=G.tm;
 for(let r=r0;r<r1;r++)for(let c=c0;c<=c1&&c<MW;c++){const m=this.m[r*MW+c];if(m!=1)continue;const z=zoneY(r*T),hh=(c*131+r*71)%97,x=c*T,y=r*T;
  if(this.at(c,r+1)==0&&z>=1&&this.at(c,r-1)>0){ /* teto: raízes (montanha/terra) e pontas de pedra (cavernas) */
   if(z<3){if(hh%3==0){g.strokeStyle='#4a2f1a';g.lineWidth=2;g.beginPath();const sw=Math.sin(t/40+c)*2,L=10+hh%14;g.moveTo(x+8+hh%16,y+T);g.quadraticCurveTo(x+8+hh%16+sw,y+T+L/2,x+10+hh%14+sw*1.5,y+T+L);g.stroke();g.lineWidth=1}}
   else{g.fillStyle=PAL[z][0];g.beginPath();g.moveTo(x+4,y+T-1);g.lineTo(x+16,y+T+10+hh%12);g.lineTo(x+T-4,y+T-1);g.fill();if(hh%5==0){const f=(t+hh*9)%80;if(f<40){g.fillStyle='rgba(160,230,255,.8)';g.fillRect(x+15,y+T+14+f*.6,2,3)}}}}
  if(this.at(c,r-1)==0&&z!=0){ /* chão: pedras, cristais e arbustos */
   if(hh%7==1){g.fillStyle='#6a6a78';g.beginPath();g.moveTo(x+4,y);g.lineTo(x+8,y-7);g.lineTo(x+16,y-9);g.lineTo(x+22,y-4);g.lineTo(x+24,y);g.fill();g.fillStyle='rgba(255,255,255,.2)';g.fillRect(x+9,y-7,6,2)}
   else if(z>=3&&hh%11==2){g.fillStyle=z==3?'#9fe8ff':'#ff9a4a';g.beginPath();g.moveTo(x+10,y);g.lineTo(x+13,y-14);g.lineTo(x+17,y);g.fill();g.beginPath();g.moveTo(x+16,y);g.lineTo(x+20,y-9);g.lineTo(x+24,y);g.fill()}
   else if(z==2&&hh%13==3){g.fillStyle='#2f7a3a';g.beginPath();g.arc(x+10,y-4,7,Math.PI,0);g.arc(x+20,y-5,8,Math.PI,0);g.fill();g.fillStyle='#4aa05a';g.fillRect(x+8,y-9,3,2)}}}};
/* Observação: as rampas (tiles 7 e 8) são desenhadas em Level.drawRamp (level.js); este arquivo só acrescenta detalhes visuais por cima do terreno e não altera colisão nem geração do mundo. Zonas: 0 nuvens, 1 montanhas, 2 terra, 3 caverna de gelo, 4 inferno. */
/* Texturas, raizes, pedras, cristais e arbustos sao puramente visuais e seguem a mesma paleta de cada zona (PAL em level.js). */
/* Para desativar os detalhes basta remover este arquivo do index.html. */
