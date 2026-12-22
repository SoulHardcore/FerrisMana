/* Gráficos: partículas suaves, inimigos redesenhados, cenário com vida, castelos, altares, efeitos de tela e HUD. */
'use strict';
const kf=(f,n)=>f?'#fff':n;
function pill(x,y,w,h,r,fill,stroke){rr(x,y,w,h,r,r,r,r);g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}}
function barra(x,y,w,h,p,c1,c2){pill(x,y,w,h,h/2,'#140f1c');p=cl(p||0,0,1);if(p>0){const gr=g.createLinearGradient(0,y,0,y+h);gr.addColorStop(0,c1);gr.addColorStop(1,c2);const bw=Math.max(h,w*p);rr(x,y,bw,h,h/2,h/2,h/2,h/2);g.fillStyle=gr;g.fill();g.fillStyle='rgba(255,255,255,.3)';rr(x+2,y+1.5,Math.max(2,bw-4),Math.max(2,h*.34),h*.17,h*.17,h*.17,h*.17);g.fill()}}
function texto(s,x,y,al,sz,cor){g.textAlign=al||'left';g.font='bold '+(sz||11)+'px Georgia';g.lineWidth=3;g.strokeStyle='rgba(0,0,0,.7)';g.strokeText(s,x,y);g.fillStyle=cor||'#fff';g.fillText(s,x,y)}
/* ---------- partículas e textos flutuantes ---------- */
Particle.prototype.draw=function(){const a=Math.max(0,this.l/this.m);g.globalAlpha=a;g.fillStyle=this.c;g.beginPath();g.arc(this.x,this.y,Math.max(1,this.s*.55*(.55+.45*a)),0,6.283);g.fill();g.globalAlpha=1};
Float.prototype.draw=function(){if(!this.m0)this.m0=this.l;const n=+this.t,num=isFinite(n),sz=num?cl(15+n*.14,15,32):16,k=this.m0-this.l,pop=k<6?1+.45*(1-k/6):1;
 g.save();g.translate(this.x,this.y);g.scale(pop,pop);g.globalAlpha=Math.min(1,this.l/20);g.textAlign='center';g.font='bold '+sz+'px Georgia';g.lineWidth=4;g.strokeStyle='#000';g.strokeText(this.t,0,0);g.fillStyle=this.c;g.fillText(this.t,0,0);g.restore();g.globalAlpha=1;g.lineWidth=1};
/* ---------- inimigos ---------- */
const EART={
 sword(e){const x=e.x,y=e.y,d=e.dir,f=e.flash>0,w=Math.abs(e.vx)>.2?Math.sin(G.tm/3+x*.1)*3:0;
  g.fillStyle=kf(f,'#6a1a12');g.beginPath();g.moveTo(x+12-d*6,y+11);g.quadraticCurveTo(x+12-d*16,y+26,x+12-d*14+Math.sin(G.tm/8)*2,y+38);g.lineTo(x+12-d*4,y+30);g.fill();
  g.fillStyle=kf(f,'#2b2230');g.fillRect(x+4,y+27,7,12);g.fillRect(x+13,y+27,7,12);g.fillStyle=kf(f,'#4a3828');g.fillRect(x+3,y+35-w*.3,9,5);g.fillRect(x+12,y+35+w*.3,9,5);
  g.fillStyle=kf(f,e.col);g.fillRect(x+2,y+10,20,19);g.fillStyle=kf(f,'#a8402a');g.fillRect(x+2,y+10,6,19);
  g.fillStyle=kf(f,'#8b8e9e');g.fillRect(x+5,y+12,14,10);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(x+5,y+12,4,10);
  g.fillStyle=kf(f,'#4a3020');g.fillRect(x+2,y+24,20,3);g.fillStyle='#ffd24a';g.fillRect(x+10,y+24,4,3);
  g.fillStyle=kf(f,'#9aa0b4');g.beginPath();g.arc(x+12+d*8,y+12,5,0,6.28);g.fill();
  g.fillStyle=kf(f,'#7b8094');g.beginPath();g.arc(x+12,y+7,8,Math.PI,0);g.lineTo(x+20,y+11);g.lineTo(x+4,y+11);g.fill();
  g.fillStyle='#10121c';g.fillRect(x+(d>0?11:5),y+6,8,3);g.fillStyle='#ffd24a';g.fillRect(x+(d>0?15:5),y+6.5,3,2);
  g.fillStyle=kf(f,'#c0201e');g.beginPath();g.moveTo(x+12,y-2);g.quadraticCurveTo(x+12-d*10,y-8,x+12-d*14,y+1+Math.sin(G.tm/6));g.lineTo(x+12-d*4,y+1);g.fill();
  g.save();g.translate(x+12+d*10,y+20);g.scale(d,1);drawWeapon(0,e.act>0?(2.6-(22-e.act)/22*2.4):.6);g.restore()},
 archer(e){const x=e.x,y=e.y,d=e.dir,f=e.flash>0,w=Math.abs(e.vx)>.2?Math.sin(G.tm/3+x*.1)*3:0,p=e.act>0;
  g.fillStyle=kf(f,'#5a3a1e');g.fillRect(x+11-d*13,y+8,5,17);g.fillStyle='#d8d0b0';g.fillRect(x+11.5-d*13,y+4,1.6,5);g.fillRect(x+13.5-d*13,y+5,1.6,4);
  g.fillStyle=kf(f,'#2a3a2a');g.fillRect(x+4,y+26,6,12);g.fillRect(x+12,y+26,6,12);g.fillStyle=kf(f,'#4a3828');g.fillRect(x+3,y+35-w*.3,8,4);g.fillRect(x+12,y+35+w*.3,8,4);
  g.fillStyle=kf(f,e.col);g.fillRect(x+3,y+10,16,17);g.fillStyle=kf(f,'#4a8a3a');g.fillRect(x+3,y+10,5,17);g.fillStyle=kf(f,'#5a3a22');g.fillRect(x+3,y+21,16,3);
  g.fillStyle=kf(f,'#3a5a2a');g.beginPath();g.moveTo(x+1,y+14);g.lineTo(x+11,y-3);g.lineTo(x+21,y+14);g.quadraticCurveTo(x+11,y+18,x+1,y+14);g.fill();
  g.fillStyle='#141a14';g.beginPath();g.ellipse(x+11+d*2,y+9,5,4.5,0,0,6.28);g.fill();g.fillStyle='#ffd24a';g.fillRect(x+(d>0?12:7),y+8,3,2);
  g.strokeStyle='#8a6a4a';g.lineWidth=3;g.beginPath();g.arc(x+11+d*12,y+20,12,d>0?-1.2:1.94,d>0?1.2:4.34);g.stroke();
  g.strokeStyle='rgba(240,240,220,.8)';g.lineWidth=1;g.beginPath();g.moveTo(x+11+d*(12+Math.cos(1.2)*12),y+20-Math.sin(1.2)*12);g.lineTo(x+11+d*(p?2:12+Math.cos(1.2)*12-2),y+20);g.lineTo(x+11+d*(12+Math.cos(1.2)*12),y+20+Math.sin(1.2)*12);g.stroke();
  if(p){g.strokeStyle='#cdbb9a';g.lineWidth=1.6;g.beginPath();g.moveTo(x+11+d*2,y+20);g.lineTo(x+11+d*30,y+20);g.stroke();g.fillStyle='#e8eef8';g.beginPath();g.moveTo(x+11+d*30,y+17.5);g.lineTo(x+11+d*37,y+20);g.lineTo(x+11+d*30,y+22.5);g.fill()}g.lineWidth=1},
 golem(e){const x=e.x,y=e.y,w=e.w,f=e.flash>0,b=Math.sin(G.tm/30)*1.2,pu=.6+.4*Math.sin(G.tm/10);
  g.fillStyle=kf(f,'#4a4a58');g.fillRect(x+3,y+40,16,18);g.fillRect(x+25,y+40,16,18);g.fillStyle=kf(f,'#6a6a7a');g.fillRect(x+3,y+40,5,18);g.fillRect(x+25,y+40,5,18);
  g.fillStyle=kf(f,e.col);g.fillRect(x,y+12+b,w,32);g.fillRect(x+8,y+b,28,16);
  g.fillStyle=kf(f,'#a4a4b2');g.fillRect(x,y+12+b,w,5);g.fillRect(x+8,y+b,28,4);
  g.strokeStyle='rgba(20,20,30,.55)';g.lineWidth=1.3;g.beginPath();g.moveTo(x+2,y+28+b);g.lineTo(x+18,y+24+b);g.lineTo(x+26,y+34+b);g.lineTo(x+w-2,y+30+b);g.moveTo(x+22,y+12+b);g.lineTo(x+20,y+24+b);g.moveTo(x+30,y+3+b);g.lineTo(x+26,y+12+b);g.stroke();g.lineWidth=1;
  g.fillStyle=kf(f,'#4a7a3a');g.fillRect(x+3,y+14+b,9,3);g.fillRect(x+30,y+7+b,7,3);g.fillRect(x+w-14,y+36+b,10,3);
  g.fillStyle=kf(f,'#707083');g.fillRect(x-9,y+14+b,11,30);g.fillRect(x+w-2,y+14+b,11,30);g.fillStyle=kf(f,'#8a8a9c');g.fillRect(x-11,y+40+b,15,10);g.fillRect(x+w-4,y+40+b,15,10);
  g.save();g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(x+22,y+27+b,2,x+22,y+27+b,16);rg.addColorStop(0,'rgba(255,200,90,'+pu+')');rg.addColorStop(1,'rgba(255,90,20,0)');g.fillStyle=rg;g.beginPath();g.arc(x+22,y+27+b,16,0,6.28);g.fill();g.restore();
  g.fillStyle='#ffb040';g.beginPath();g.arc(x+22,y+27+b,4,0,6.28);g.fill();g.fillStyle='#ff5a1a';g.fillRect(x+12,y+6+b,6,5);g.fillRect(x+24,y+6+b,6,5);
  if(e.armor){g.fillStyle='rgba(205,215,235,.55)';g.fillRect(x+2,y+14+b,w-4,28);g.strokeStyle='#e8eef8';g.lineWidth=3;g.strokeRect(x+2,y+14+b,w-4,28);g.lineWidth=1;g.fillStyle='#fff';for(const[px,py]of[[6,18],[w-8,18],[6,38],[w-8,38]])g.fillRect(x+px,y+py+b,3,3)}},
 boss(e){const x=e.x,y=e.y,w=e.w,f=e.flash>0,a=e.st==1&&e.stt<22,t=G.tm,sw=Math.sin(t/10)*3;
  if(a){g.save();g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(x+w/2,y+44,10,x+w/2,y+44,96);rg.addColorStop(0,'rgba(220,150,255,.5)');rg.addColorStop(1,'rgba(150,60,255,0)');g.fillStyle=rg;g.beginPath();g.arc(x+w/2,y+44,96,0,6.28);g.fill();g.restore()}
  g.fillStyle=kf(f,'#1c0a2c');g.beginPath();g.moveTo(x+6,y+24);g.lineTo(x-14,y+86+sw);g.lineTo(x+22,y+80);g.lineTo(x+w-22,y+80);g.lineTo(x+w+14,y+86-sw);g.lineTo(x+w-6,y+24);g.fill();
  g.fillStyle=kf(f,'#2a1040');g.fillRect(x+8,y+58,20,30);g.fillRect(x+40,y+58,20,30);g.fillStyle=kf(f,'#5a1fa0');g.fillRect(x+8,y+58,6,30);g.fillRect(x+40,y+58,6,30);g.fillStyle='#ffd36b';g.fillRect(x+6,y+82,24,6);g.fillRect(x+38,y+82,24,6);
  g.fillStyle=kf(f,e.col);g.fillRect(x,y+20,w,42);g.fillStyle=kf(f,'#b070ff');g.fillRect(x,y+20,10,42);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x+w-10,y+20,10,42);
  g.fillStyle=kf(f,'#3a1a60');g.fillRect(x+6,y+50,w-12,6);g.fillStyle='#ffd36b';g.beginPath();g.moveTo(x+w/2,y+26);g.lineTo(x+w/2+9,y+38);g.lineTo(x+w/2,y+50);g.lineTo(x+w/2-9,y+38);g.fill();g.fillStyle=a?'#fff':'#ff3a6a';g.beginPath();g.arc(x+w/2,y+38,3,0,6.28);g.fill();
  g.fillStyle=kf(f,'#7a30d0');for(const sx of[x-12,x+w-2]){g.fillRect(sx,y+22,14,36);g.fillStyle='#ffd36b';g.beginPath();g.moveTo(sx+2,y+22);g.lineTo(sx+7,y+8);g.lineTo(sx+12,y+22);g.fill();g.fillStyle=kf(f,'#7a30d0')}
  g.fillStyle=kf(f,'#5a1fa0');g.fillRect(x+10,y,48,26);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(x+10,y,8,26);
  g.fillStyle='#ffd36b';g.beginPath();g.moveTo(x+12,y);g.lineTo(x+6,y-22);g.lineTo(x+24,y+2);g.moveTo(x+44,y+2);g.lineTo(x+62,y-22);g.lineTo(x+56,y);g.fill();
  g.fillStyle='#10061c';g.fillRect(x+14,y+8,40,12);g.fillStyle=a?'#fff':'#ff3a6a';g.fillRect(x+18,y+11,9,6);g.fillRect(x+41,y+11,9,6);
  g.save();g.globalCompositeOperation='lighter';g.fillStyle=a?'rgba(255,255,255,.6)':'rgba(255,60,110,.45)';g.beginPath();g.arc(x+22,y+14,8,0,6.28);g.arc(x+46,y+14,8,0,6.28);g.fill();g.restore()},
 drake(e){const x=e.x,y=e.y,w=e.w,h=e.h,f=e.flash>0,c=kf(f,e.col),fl=Math.sin(G.tm/6)*16;g.translate(x+w/2,y+h/2);g.scale(G.pl.x>x?1:-1,1);
  const wg=g.createLinearGradient(-72,-40,-8,10);wg.addColorStop(0,kf(f,'#5a0f0a'));wg.addColorStop(1,kf(f,'#c0401e'));g.fillStyle=wg;
  g.beginPath();g.moveTo(-8,-4);g.lineTo(-64,-46-fl);g.quadraticCurveTo(-52,-26,-46,-18-fl*.4);g.quadraticCurveTo(-40,-8,-30,0);g.quadraticCurveTo(-52,6,-72,18+fl);g.quadraticCurveTo(-30,14,-6,10);g.fill();
  g.strokeStyle=kf(f,'#2a0806');g.lineWidth=2;g.beginPath();g.moveTo(-8,-4);g.lineTo(-64,-46-fl);g.moveTo(-10,0);g.lineTo(-72,18+fl);g.moveTo(-10,-2);g.lineTo(-46,-18-fl*.4);g.stroke();g.lineWidth=1;
  g.fillStyle=kf(f,'#7a1e12');g.beginPath();g.moveTo(-34,0);g.quadraticCurveTo(-60,-2,-84,10);g.lineTo(-34,10);g.fill();g.beginPath();g.moveTo(-84,10);g.lineTo(-96,4);g.lineTo(-90,16);g.fill();
  const bg=g.createLinearGradient(0,-19,0,19);bg.addColorStop(0,c);bg.addColorStop(.6,kf(f,'#b03a20'));bg.addColorStop(1,kf(f,'#e8a060'));g.fillStyle=bg;g.beginPath();g.ellipse(0,0,38,19,0,0,6.28);g.fill();
  g.strokeStyle='rgba(60,10,6,.35)';g.lineWidth=1;for(let i=-3;i<=3;i++){g.beginPath();g.arc(i*9,2,7,.2,2.9);g.stroke()}
  g.fillStyle=kf(f,'#8a2a14');for(let i=0;i<5;i++){g.beginPath();g.moveTo(-28+i*13,-17+Math.abs(i-2)*2);g.lineTo(-24+i*13,-26+Math.abs(i-2)*2);g.lineTo(-20+i*13,-17+Math.abs(i-2)*2);g.fill()}
  g.fillStyle=c;g.beginPath();g.ellipse(38,-8,17,12,0,0,6.28);g.fill();g.beginPath();g.moveTo(46,-2);g.lineTo(60,2);g.lineTo(46,6);g.fill();
  g.fillStyle='#f4ead0';for(let i=0;i<3;i++){g.beginPath();g.moveTo(48+i*4,0);g.lineTo(50+i*4,5);g.lineTo(52+i*4,0);g.fill()}
  g.fillStyle=kf(f,'#a82a1a');g.beginPath();g.moveTo(6,-8);g.lineTo(52,-54+fl);g.lineTo(34,-4);g.fill();g.fillStyle='#e8d8b0';g.beginPath();g.moveTo(30,-14);g.lineTo(34,-30);g.lineTo(38,-14);g.fill();
  g.save();g.globalCompositeOperation='lighter';const gl=g.createRadialGradient(56,2,1,56,2,18);gl.addColorStop(0,'rgba(255,200,80,'+(.5+.3*Math.sin(G.tm/5))+')');gl.addColorStop(1,'rgba(255,80,20,0)');g.fillStyle=gl;g.beginPath();g.arc(56,2,18,0,6.28);g.fill();g.restore();
  g.fillStyle='#ffd36b';g.fillRect(42,-13,6,5);g.fillStyle='#200';g.fillRect(45,-12,2,3)},
 worm(e){const x=e.x,y=e.y,w=e.w,h=e.h,f=e.flash>0,c=kf(f,e.col),fy=e.fy==null?y+h:e.fy;
  if(e.hid){g.fillStyle='#4a3424';g.beginPath();g.ellipse(x+w/2,fy,36,9,0,Math.PI,0);g.fill();g.fillStyle='#6a4a30';g.beginPath();g.ellipse(x+w/2-8,fy-2,16,4,0,Math.PI,0);g.fill();return}
  g.beginPath();g.rect(x-14,y-20,w+28,fy-y+20);g.clip();
  const gr=g.createLinearGradient(x,0,x+w,0);gr.addColorStop(0,kf(f,'#5a3a22'));gr.addColorStop(.35,c);gr.addColorStop(1,kf(f,'#4a2e1a'));g.fillStyle=gr;rr(x,y+10,w,fy-y,14,14,0,0);g.fill();
  g.fillStyle='rgba(30,16,8,.45)';for(let i=0;i<5;i++){g.fillRect(x,y+24+i*16+Math.sin(G.tm/18+i)*2,w,4)}
  g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+6,y+12,8,fy-y);
  g.fillStyle=kf(f,'#2a0e0a');g.beginPath();g.ellipse(x+w/2,y+14,w*.42,15,0,0,6.28);g.fill();g.fillStyle='#8a1a1a';g.beginPath();g.ellipse(x+w/2,y+17,w*.3,9,0,0,6.28);g.fill();
  g.fillStyle='#f4ead0';for(let i=0;i<7;i++){const tx=x+w/2-w*.4+i*w*.8/6;g.beginPath();g.moveTo(tx-3,y+8);g.lineTo(tx,y+18);g.lineTo(tx+3,y+8);g.fill();g.beginPath();g.moveTo(tx-3,y+24);g.lineTo(tx,y+16);g.lineTo(tx+3,y+24);g.fill()}
  g.fillStyle='#ffd36b';g.fillRect(x+14,y+34,9,9);g.fillRect(x+w-23,y+34,9,9);g.fillStyle='#300';g.fillRect(x+17,y+36,3,5);g.fillRect(x+w-20,y+36,3,5)}
};
const _pe=Enemy.prototype.draw;
Enemy.prototype.draw=function(){const A=EART[this.type];if(!A||this.dead)return _pe.call(this);const x=this.x,y=this.y,w=this.w,h=this.h;
 g.save();if(!this.mini){g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+w/2,y+h,w*.6,4,0,0,6.28);g.fill()}
 A(this);g.restore();g.save();
 if(this.slow>0){g.fillStyle='rgba(120,210,255,.35)';g.fillRect(x,y,w,h)}
 if(this.stun>0){g.fillStyle='#ffe27a';g.font='bold 14px Georgia';g.textAlign='center';g.fillText('✦ ✦',x+w/2,y-16)}
 if(this.burn>0){g.fillStyle='rgba(255,'+(110+((G.tm>>2)%3)*40)+',40,.5)';g.beginPath();g.ellipse(x+w/2,y+h*.4,w*.5,h*.55,0,0,6.28);g.fill()}
 if(this.hp<this.maxhp&&!this.boss){g.fillStyle='#300';g.fillRect(x,y-10,w,4);g.fillStyle='#e33';g.fillRect(x,y-10,w*cl(this.hp/this.maxhp,0,1),4)}
 g.restore()};
/* ---------- cenário: decoração por bioma ---------- */
const _ld=Level.prototype.draw;
Level.prototype.draw=function(cx,cy){_ld.call(this,cx,cy);const c0=Math.floor(cx/T),c1=c0+31,r0=Math.max(0,Math.floor(cy/T)-3),r1=Math.min(MH,r0+25),t=G.tm;
 for(let r=r0;r<r1;r++)for(let c=c0;c<=c1&&c<MW;c++){if(this.m[r*MW+c]!=1)continue;const z=zoneY(r*T),hh=(c*131+r*71)%97,x=c*T,y=r*T;
  if(this.at(c,r-1)==0){
   if(z==2){g.fillStyle='#74d45e';for(let i=0;i<5;i++){const bx=x+3+i*6+((hh>>i)&3),bh=3+((hh*(i+3))%5),sw=Math.sin(t/20+c+i)*1.2;g.beginPath();g.moveTo(bx-1.5,y+2);g.lineTo(bx+sw,y-bh);g.lineTo(bx+1.5,y+2);g.fill()}
    if(hh%9==0){const fx=x+8+hh%16;g.fillStyle='#4aa05a';g.fillRect(fx-.5,y-3,1,4);g.fillStyle=['#ffd36b','#ff8aa8','#ffffff'][hh%3];g.beginPath();g.arc(fx,y-4,2.4,0,6.28);g.fill()}}
   else if(z==3){if(hh%7==0){const p=.5+.5*Math.sin(t/20+c);g.save();g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(x+16,y-6,1,x+16,y-6,22);rg.addColorStop(0,'rgba(120,220,255,'+(.45*p+.2)+')');rg.addColorStop(1,'rgba(60,140,255,0)');g.fillStyle=rg;g.fillRect(x-6,y-28,44,44);g.restore();g.fillStyle='#bff0ff';g.beginPath();g.moveTo(x+12,y);g.lineTo(x+16,y-12);g.lineTo(x+20,y);g.fill()}
    else if(hh%11==3){g.fillStyle='#d9c8ff';g.fillRect(x+14,y-5,3,6);g.fillStyle='#b070ff';g.beginPath();g.ellipse(x+15.5,y-6,7,4,0,Math.PI,0);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+12,y-8,2,2)}}
   else if(z==4){if(hh%6==0){const fh=7+Math.sin(t/4+c)*3;g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,110,30,.9)';g.beginPath();g.moveTo(x+11,y);g.quadraticCurveTo(x+13,y-fh,x+16,y-fh-5);g.quadraticCurveTo(x+19,y-fh,x+21,y);g.fill();g.fillStyle='rgba(255,220,120,.9)';g.beginPath();g.moveTo(x+14,y);g.quadraticCurveTo(x+16,y-fh*.6,x+16,y-fh);g.quadraticCurveTo(x+18,y-fh*.6,x+18,y);g.fill();g.restore()}
    else if(hh%4==1){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,90,30,'+(.25+.15*Math.sin(t/12+c))+')';g.fillRect(x+2,y-2,T-4,3);g.restore()}}
   else if(z==1){if(hh%5==0){g.fillStyle='#fff';g.beginPath();g.ellipse(x+16,y+1,13,4.5,0,Math.PI,0);g.fill()}if(hh%13==2){g.fillStyle='#8a90a4';g.beginPath();g.ellipse(x+10,y,5,3.5,0,Math.PI,0);g.fill()}}
   else if(z==0){if(hh%3==0){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x+9,y+1,8,Math.PI,0);g.arc(x+22,y+2,7,Math.PI,0);g.fill()}}}
  if(this.at(c,r+1)==0&&z!=0){g.fillStyle='rgba(0,0,0,.2)';g.fillRect(x,y+T,T,5)}}};
/* ---------- fundo: neblina, raios de sol, aves, esporos e brilho de lava ---------- */
const _bg=drawBG;
drawBG=function(){_bg();const z=G.zone,cam=G.cam,t=G.tm;
 if(z<3){const gr=g.createLinearGradient(0,VH*.45,0,VH);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(1,z==0?'rgba(255,255,255,.34)':z==1?'rgba(200,220,255,.26)':'rgba(255,240,210,.2)');g.fillStyle=gr;g.fillRect(0,VH*.45,VW,VH*.55);
  g.save();g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const sx=VW*.8,k=.35+i*.11,a=.04+.02*Math.sin(t/90+i);g.fillStyle='rgba(255,243,192,'+a+')';g.beginPath();g.moveTo(sx-6,70);g.lineTo(sx+8,70);g.lineTo(sx-VH*k+60+i*18,VH);g.lineTo(sx-VH*k-40+i*18,VH);g.fill()}g.restore()}
 if(z==1||z==2){g.strokeStyle='rgba(30,40,60,.55)';g.lineWidth=1.6;for(let i=0;i<4;i++){const bx=((t*.5*(.6+i*.15)+i*300)%(VW+200))-100,by=70+i*26+Math.sin(t/30+i)*6,fl=Math.sin(t/6+i)*3;g.beginPath();g.moveTo(bx-6,by-fl);g.quadraticCurveTo(bx-2,by-4,bx,by);g.quadraticCurveTo(bx+2,by-4,bx+6,by-fl);g.stroke()}g.lineWidth=1}
 if(z==0){for(let i=0;i<5;i++){const x=((i*260-cam.x*.35+t*.15)%1500+1500)%1500-250,y=VH-90+i%2*30,rg=g.createRadialGradient(x,y,10,x,y,120);rg.addColorStop(0,'rgba(255,255,255,.5)');rg.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=rg;g.fillRect(x-130,y-120,260,240)}}
 if(z==3){g.save();g.globalCompositeOperation='lighter';for(let i=0;i<26;i++){const sx=(((i*97-cam.x*.2*(1+i%2)+t*.12*(1+i%3))%(VW+40))+VW+40)%(VW+40)-20,sy=((i*61+t*.1*(i%3+1))%VH);g.globalAlpha=.25+.2*Math.sin(t/20+i);g.fillStyle=i%2?'#7ad8ff':'#9bffd0';g.beginPath();g.arc(sx,sy,1.5+i%3,0,6.28);g.fill()}g.restore()}
 if(z==4){const p=.5+.5*Math.sin(t/25),gr=g.createLinearGradient(0,VH*.5,0,VH);gr.addColorStop(0,'rgba(255,60,20,0)');gr.addColorStop(1,'rgba(255,90,30,'+(.22+.1*p)+')');g.fillStyle=gr;g.fillRect(0,VH*.5,VW,VH*.5)}};
/* ---------- castelos, altares, baús e lojas ---------- */
const _dp=drawPOI;
drawPOI=function(){_dp();const P=G.pl,cam=G.cam,t=G.tm;
 for(const x of CASTLES){const px=x*T,ty=G.lv.gt[2][x]*T;if(px+CW*T<cam.x-40||px>cam.x+VW+40)continue;
  for(const tx of[px+T,px+(CW-1)*T]){const fy=ty-11*T;g.fillStyle='#3a3048';g.fillRect(tx-1,fy-34,3,36);g.fillStyle='#b02a3a';g.beginPath();g.moveTo(tx+2,fy-32);g.quadraticCurveTo(tx+14,fy-30+Math.sin(t/8+x)*3,tx+24,fy-26+Math.sin(t/8+x+1)*4);g.quadraticCurveTo(tx+14,fy-22,tx+2,fy-18);g.fill();g.fillStyle='#ffd36b';g.fillRect(tx+7,fy-27,5,3)}
  const bx=px+4*T+8,by=ty-9*T+4;g.fillStyle='#8a1f2e';g.beginPath();g.moveTo(bx,by);g.lineTo(bx+T*1.4,by);g.lineTo(bx+T*1.4,by+58);g.lineTo(bx+T*.7,by+48);g.lineTo(bx,by+58);g.fill();g.fillStyle='#ffd36b';g.beginPath();g.moveTo(bx+T*.7,by+10);g.lineTo(bx+T*.7+8,by+22);g.lineTo(bx+T*.7,by+34);g.lineTo(bx+T*.7-8,by+22);g.fill();
  g.save();g.globalCompositeOperation='lighter';for(let cc=x;cc<x+CW;cc++)if(cc%4==1){const fl=.22+.08*Math.sin(t/5+cc),rg=g.createRadialGradient(cc*T+16,ty-4*T+10,2,cc*T+16,ty-4*T+10,80);rg.addColorStop(0,'rgba(255,170,70,'+fl+')');rg.addColorStop(1,'rgba(255,120,30,0)');g.fillStyle=rg;g.fillRect(cc*T-64,ty-4*T-70,160,170)}g.restore()}
 for(const a of ALT){if(P.ab[a.k])continue;const ax=a.c*T+16,ay=a.r*T;if(ax<cam.x-80||ax>cam.x+VW+80)continue;
  g.save();g.globalCompositeOperation='lighter';const bg=g.createLinearGradient(0,ay-260,0,ay);bg.addColorStop(0,'rgba(0,0,0,0)');bg.addColorStop(1,AC[a.k]);g.globalAlpha=.22+.08*Math.sin(t/14);g.fillStyle=bg;g.fillRect(ax-14,ay-260,28,260);g.globalAlpha=.7;g.strokeStyle=AC[a.k];g.lineWidth=2;g.setLineDash([6,5]);g.beginPath();g.ellipse(ax,ay-2,26,6,0,t/30,t/30+6.283);g.stroke();g.setLineDash([]);g.restore()}
 for(const o of G.lv.chests){if(o.t||o.x<cam.x-40||o.x>cam.x+VW+40)continue;const k=(t+o.x)%90;if(k<14){const s=Math.sin(k/14*3.14)*6,sx=o.x+6+(o.x%16),sy=o.y-22;g.fillStyle='#fff';g.fillRect(sx-s,sy-.8,s*2,1.6);g.fillRect(sx-.8,sy-s,1.6,s*2)}}
 for(const s of SHOPS){const sx=s.c*T+28,sy=s.r*T;if(sx<cam.x-90||sx>cam.x+VW+90)continue;g.save();g.globalCompositeOperation='lighter';const rg=g.createRadialGradient(sx,sy-30,2,sx,sy-30,70);rg.addColorStop(0,'rgba(255,200,110,'+(.28+.06*Math.sin(t/7+s.c))+')');rg.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=rg;g.fillRect(sx-80,sy-110,160,150);g.restore()}};
/* ---------- personagem: poeira e rastro ---------- */
const _gu=Player.prototype.update,_gd=Player.prototype.draw;
Player.prototype.update=function(){const ar=!this.onG,vy=this.vy;_gu.call(this);
 if(ar&&this.onG&&vy>5)burst(this.x+11,this.y+40,8,['#cbbfa0','#a89c80'],2.4,18,5,.04);
 else if(this.onG&&Math.abs(this.vx)>4&&G.tm%5==0)burst(this.x+11,this.y+40,2,'#cbbfa0',1.4,14,4,.02)};
Player.prototype.draw=function(){if(!this.dead&&(this.dash>0||this.roll>0||this.slam>0||this.aspin>0)){for(let i=4;i>=1;i--){g.fillStyle='rgba(150,210,255,'+(.26-i*.05)+')';rr(this.x-this.vx*i*.9,this.y-this.vy*i*.9+4,22,34,8,8,5,5);g.fill()}}
 _gd.call(this)};
/* ---------- HUD ---------- */
hud=function(){const P=G.pl,m=MAGICS[P.mi],full=CH_FULL[P.wi],t=G.tm,hpR=P.hp/P.mhp;
 if(P.hurtT>0){g.fillStyle='rgba(210,20,30,'+(P.hurtT/30*.22)+')';g.fillRect(0,0,VW,VH)}
 if(hpR<.3&&!P.dead){const a=(.3-hpR)/.3*(.35+.15*Math.sin(t/7)),rg=g.createRadialGradient(VW/2,VH/2,VH*.35,VW/2,VH/2,VW*.62);rg.addColorStop(0,'rgba(160,0,20,0)');rg.addColorStop(1,'rgba(160,0,20,'+a+')');g.fillStyle=rg;g.fillRect(0,0,VW,VH)}
 pill(10,10,254,66,9,'rgba(10,8,18,.75)','#8a6a2a');
 barra(16,16,198,14,hpR,'#ff7a7a','#b01c28');barra(16,35,198,12,P.mp/P.mmx,'#7ab8ff','#2a58c8');barra(16,54,198,9,P.xp/P.xn(),'#ffe27a','#c89a1a');
 texto('HP '+Math.ceil(P.hp)+' / '+Math.ceil(P.mhp),22,27,'left',11);texto('MP '+Math.floor(P.mp),22,45,'left',10);
 pill(220,14,40,36,7,'rgba(0,0,0,.45)','#5a4a2a');g.fillStyle=P.ab[m.k]?m.col:'#444';g.beginPath();g.arc(240,32,11,0,6.28);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.beginPath();g.arc(237,28,4,0,6.28);g.fill();
 if(m.k=='none'){g.strokeStyle='#000';g.lineWidth=2.4;g.beginPath();g.moveTo(234,26);g.lineTo(246,38);g.moveTo(246,26);g.lineTo(234,38);g.stroke();g.lineWidth=1}else texto('FGC'[P.mi],240,36,'center',12,'#000');
 texto('Nv '+P.lv,240,64,'center',11,'#ffe27a');
 pill(VW-174,10,164,40,9,'rgba(10,8,18,.75)','#8a6a2a');g.fillStyle='#ffd24a';g.beginPath();g.arc(VW-156,26,8,0,6.28);g.fill();g.fillStyle='#b98a1a';g.beginPath();g.arc(VW-156,26,5,0,6.28);g.fill();g.fillStyle='#ffe27a';g.fillRect(VW-157,23,2,6);
 texto(String(P.gold),VW-140,32,'left',16,'#ffd24a');
 for(let i=0;i<3;i++){const lit=i<G.souls;g.fillStyle=lit?'#9be8ff':'#2a2a3a';g.beginPath();g.arc(VW-48+i*16,26,5.5,0,6.28);g.fill();if(lit){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(150,230,255,.5)';g.beginPath();g.arc(VW-48+i*16,26,10,0,6.28);g.fill();g.restore()}}
 pill(10,80,150,26,7,'rgba(10,8,18,.75)','#5a4a2a');g.save();g.translate(28,94);g.scale(.35,.35);drawWeapon(P.wi,P.wi==1?1.2:.9,P.wi==1?10:0);g.restore();
 texto(WEAPONS[P.wi].n+(P.thrown&&P.thrown.wi==P.wi?' (fora)':''),46,98,'left',13,'#ffe9c4');
 {const dq=P.ab.dash?1-P.dcd/DCD:0,dx=178,dy=93;g.fillStyle='rgba(10,8,18,.75)';g.beginPath();g.arc(dx,dy,15,0,6.28);g.fill();g.lineWidth=4;g.strokeStyle='#2a3a4a';g.beginPath();g.arc(dx,dy,10,0,6.28);g.stroke();g.strokeStyle=P.ab.dash?(dq>=1?'#7bd8ff':'#3a7aa8'):'#555';g.beginPath();g.arc(dx,dy,10,-1.5708,-1.5708+6.283*dq);g.stroke();g.lineWidth=1;texto(P.ab.dash?'DASH':'--',dx,dy+3,'center',8,dq>=1?'#fff':'#9ab')}
 if(P.ab.charge){const p=Math.min(1,P.chg/full),pronto=P.chg>=full,col=m.k=='fire'?'#ff7a2a':m.k=='ice'?'#8ee8ff':WCOL[P.wi];pill(10,110,150,18,6,'rgba(10,8,18,.75)','#5a4a2a');barra(14,114,142,10,p,pronto?'#ffffff':col,col);
  if(pronto){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.25+.2*Math.sin(t/4);g.fillStyle=col;rr(14,114,142,10,5,5,5,5);g.fill();g.restore()}
  texto(pronto?'ESPECIAL PRONTO':P.chg>0?'Carga '+((full-P.chg)/60).toFixed(1)+'s':'Segure atacar: '+full/60+'s',85,122,'center',9);
  barra(14,131,142,5,1-P.xcd/XCD[P.wi],P.xcd>0?'#5a9ac8':'#9be8ff',P.xcd>0?'#2a5a88':'#4ab0e0')}
 {const x0=VW-174,y0=58,mw=160,mh=60;pill(x0-4,y0-4,mw+8,mh+8,7,'rgba(10,8,18,.75)','#5a4a2a');for(let l=0;l<5;l++){g.fillStyle=PAL[l][0];g.globalAlpha=.85;g.fillRect(x0,y0+l*12,mw,11);g.globalAlpha=1}
  for(const a of ALT)if(!P.ab[a.k]){g.fillStyle='#ffe27a';g.fillRect(x0+a.c/MW*mw-1,y0+a.l*12+4,3,3)}
  for(const e of G.en)if((e.boss||e.mini)&&!e.dead){g.fillStyle='#c050ff';g.fillRect(x0+e.x/(MW*T)*mw-2,y0+e.y/(MH*T)*mh-2,4,4)}
  g.strokeStyle='rgba(255,255,255,.35)';g.strokeRect(x0+cl((G.cam.x/(MW*T))*mw,0,mw-VW/(MW*T)*mw),y0+cl(G.cam.y/(MH*T)*mh,0,mh-6),VW/(MW*T)*mw,VH/(MH*T)*mh);
  g.fillStyle='#fff';g.beginPath();g.arc(x0+P.x/(MW*T)*mw,y0+P.y/(MH*T)*mh,2.6,0,6.28);g.fill()}
 texto('WASD/setas mover e mirar · Espaço pular · Shift correr · ↓↓ rolar · J ataque · K defesa · L dash · U magia · I classe · E interagir · P pausa',VW/2,VH-8,'center',11,'rgba(255,255,255,.65)');
 if(G.tipT>0){G.tipT--;pill(VW/2-210,VH-52,420,22,8,'rgba(10,8,18,.7)',null);texto(G.tip,VW/2,VH-36,'center',14,'#ffd36b')}
 if(G.near&&G.st=='play'){pill(VW/2-170,VH-80,340,22,8,'rgba(10,8,18,.7)','#8a6a2a');texto(BIND.interact.map(keyName).join(' / ')+': falar com o '+NM[G.near.k],VW/2,VH-64,'center',14,'#ffd36b')}
 const b=G.boss;if(b&&!b.dead){pill(VW/2-212,12,424,26,9,'rgba(10,8,18,.8)','#8a6a2a');barra(VW/2-204,17,408,12,b.hp/b.maxhp,'#c070ff','#5a1fa0');texto(b.type=='drake'?'Dragão das Alturas':b.type=='worm'?'Verme das Profundezas':'Guardião da Forja',VW/2,27,'center',12)}
 if(G.msg.t>0){G.msg.t--;g.globalAlpha=Math.min(1,G.msg.t/30);pill(VW/2-240,148,480,76,12,'rgba(10,8,18,.78)','#ffd36b');texto(G.msg.a,VW/2,184,'center',24,'#ffd36b');texto(G.msg.b,VW/2,208,'center',14,'#fff');g.globalAlpha=1}
 if(G.banner>0&&G.st=='play'){g.globalAlpha=Math.min(1,G.banner/40);texto(ZN[G.zone],VW/2,110,'center',30,'#ffe9c4');g.strokeStyle='rgba(255,233,196,.7)';g.lineWidth=2;g.beginPath();g.moveTo(VW/2-120,120);g.lineTo(VW/2+120,120);g.stroke();g.globalAlpha=1;g.lineWidth=1}};
