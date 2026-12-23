'use strict';
/* Inimigos em pixel art feito à mão: soldado, arqueiro, mago (humanoides usam as peças de js/sprites.js), golem, javali,
   morcego, diabrete, dragão e demônio (montados com blocos sombreados). Contorno automático e quadros de animação.
   Cada pixel = 2x2 no jogo; o desenho encosta os pés na base da hitbox e espelha conforme e.dir. */
const INIM={cache:{},S:2,
 sh(c,f){const n=parseInt(c.slice(1),16),r=Math.min(255,Math.round((n>>16&255)*f)),gg=Math.min(255,Math.round((n>>8&255)*f)),b=Math.min(255,Math.round((n&255)*f));return'#'+((1<<24)|(r<<16)|(gg<<8)|b).toString(16).slice(1)},
 hs(a,b){let h=(a*374761393+b*668265263)|0;h=(h^(h>>>13))*1274126177|0;return((h^(h>>>16))>>>0)%100},
 /* buffer de pixels */
 B(w,h){const o={w,h,p:new Array(w*h).fill(null)};
  o.s=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=1&&y>=1&&x<w-1&&y<h-1)o.p[y*w+x]=c};
  o.r=(x,y,ww,hh,c)=>{for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)o.s(x+i,y+j,c)};
  o.e=(cx,cy,rx,ry,c)=>{for(let j=Math.floor(-ry);j<=ry;j++)for(let i=Math.floor(-rx);i<=rx;i++)if((i*i)/(rx*rx+.01)+(j*j)/(ry*ry+.01)<=1.05)o.s(cx+i,cy+j,c)};
  o.l=(x0,y0,x1,y1,c,t)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))||1;for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;o.r(Math.round(x),Math.round(y),t||1,t||1,c)}};
  /* bloco com luz em cima/esquerda, sombra embaixo/direita e pontinhos de textura */
  o.b=(x,y,ww,hh,c,tex)=>{o.r(x,y,ww,hh,c);o.r(x,y,ww,1,INIM.sh(c,1.25));o.r(x,y,1,hh,INIM.sh(c,1.15));o.r(x,y+hh-1,ww,1,INIM.sh(c,.7));o.r(x+ww-1,y,1,hh,INIM.sh(c,.78));
   if(tex)for(let j=1;j<hh-1;j++)for(let i=1;i<ww-1;i++){const q=INIM.hs(x+i,y+j);if(q<tex)o.s(x+i,y+j,INIM.sh(c,.72));else if(q>100-tex)o.s(x+i,y+j,INIM.sh(c,1.25))}};
  return o},
 can(o,flash){const K='#14101c',W=o.w,H=o.h,out=o.p.slice();
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(o.p[y*W+x])continue;if((x>0&&o.p[y*W+x-1])||(x<W-1&&o.p[y*W+x+1])||(y>0&&o.p[(y-1)*W+x])||(y<H-1&&o.p[(y+1)*W+x]))out[y*W+x]=K}
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  for(let i=0;i<out.length;i++)if(out[i]){x.fillStyle=flash&&out[i]!=K?'#fff':out[i];x.fillRect(i%W,(i/W)|0,1,1)}
  return {can:c,w:W,h:H}},
 get(key,flash,fn){const k=key+(flash?'F':'');return this.cache[k]||(this.cache[k]=this.can(fn(),flash))},
 /* desenha um sprite: pés na base da hitbox, centrado, espelhado por dir */
 put(e,sp,dx,dy){const S=this.S,x=e.x+e.w/2,y=e.y+e.h;g.save();g.translate(x,y);g.scale(e.dir||1,1);g.imageSmoothingEnabled=false;
  g.drawImage(sp.can,-(sp.w/2)*S+(dx||0),-(sp.h-1)*S+(dy||0)+2,sp.w*S,sp.h*S);g.restore()},
 walk(e){return Math.abs(e.vx||0)>.25?Math.floor((G.tm+e.x*.7)/7)%2:0},
 pline(x0,y0,x1,y1,c,t){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))/2|0||1;g.fillStyle=c;for(let i=0;i<=n;i++){g.fillRect(Math.round((x0+(x1-x0)*i/n)/2)*2,Math.round((y0+(y1-y0)*i/n)/2)*2,t||2,t||2)}},
 /* arma na mão: coordenadas relativas ao centro dos pés, já espelhadas */
 arma(e,fn){g.save();g.translate(e.x+e.w/2,e.y+e.h);g.scale(e.dir||1,1);fn();g.restore()}};
/* humanoides: reaproveitam as peças do personagem com outras paletas e cabeças */
Object.assign(SPR.PAL,{
 foeS:{h:'#4a3030',H:'#9a4040',L:'#d07070',q:'#e0a030',c:'#5a2a22',C:'#b04a3a',D:'#d8826a',r:'#e0a030',P:'#3a2a2a',p:'#241818',M:'#c04a3a',a:'#5a2a22',e:'#ff4a2a'},
 foeA:{h:'#3a2a18',H:'#6a8a3a',L:'#9ac85a',c:'#2a3a1c',C:'#4a6a2c',D:'#7aa84a',r:'#7a5a2a',P:'#4a3a24',p:'#2c2216',M:'#7a5a2a',a:'#2a3a1c'},
 foeM:{h:'#2a1450',H:'#6a3ab0',L:'#a070e0',c:'#2a1450',C:'#5a2ea0',D:'#8a5ad0',r:'#ffd36b',P:'#2a1450',p:'#1a0c38',M:'#ffd36b',a:'#2a1450',e:'#ffd36b',w:'#ffd36b'}});
SPR.HEAD.foeS=SPR.HEAD.esp;SPR.HEAD.foeA=SPR.HEAD.arc;SPR.HEAD.foeM=SPR.HEAD.arc;
INIM.hum=function(e,cls,pose,k,extra){return this.get(cls+pose+k+(extra||''),e.flash>0,()=>{const pal=Object.assign({},SPR.PAL.base,SPR.PAL[cls]),b=SPR.mk(),u=SPR.upper(cls,pal);
  if(cls=='foeM'){SPR.rect(b,6,21,12,9,pal.c);SPR.rect(b,5,24,14,6,pal.C);SPR.rect(b,5,28,14,2,pal.D);SPR.rect(b,11,22,2,8,pal.M);SPR.place(b,u,0,k?1:0,0,0)}
  else{const pc=pal.P,pd=pal.p;if(pose=='run'){const a=k*Math.PI;SPR.leg(b,9,Math.round(9-Math.sin(a)*4),22,29-(k?2:0),pd,pd,'#3b2417','#6a4a2c');SPR.leg(b,13,Math.round(13+Math.sin(a)*4),22,29-(k?0:2),pc,pd,'#3b2417','#6a4a2c')}
   else{SPR.leg(b,9,9,22,29,pd,pd,'#3b2417','#6a4a2c');SPR.leg(b,13,13,22,29,pc,pd,'#3b2417','#6a4a2c')}SPR.place(b,u,0,k?1:0,0,0)}
  const o=INIM.B(SPR.W,SPR.H);for(let i=0;i<b.length;i++)o.p[i]=b[i];return o})};
INIM.sprHum=function(e,cls){const f=e.flash>0,k=this.walk(e),sp=this.hum(e,cls,k||Math.abs(e.vx||0)>.25?'run':'idle',k||0);
 const x=e.x+e.w/2,y=e.y+e.h;g.save();g.translate(x,y);g.scale(e.dir||1,1);g.imageSmoothingEnabled=false;g.drawImage(sp.can,-26,-62+2,52,64);g.restore();return f};
const PX_OK=()=>typeof document!='undefined'&&typeof document.createElement=='function';
/* ----- peças de cada tipo ----- */
INIM.draw={
 sword(e){INIM.sprHum(e,'foeS');const p=e.act>0?(22-e.act)/22:-1;
  INIM.arma(e,()=>{const a=p<0?-1.1:-2.3+p*3.0,hx=10,hy=-20,L=26;g.save();INIM.pline(hx,hy,hx+Math.cos(a)*L,hy+Math.sin(a)*L,e.flash>0?'#fff':'#d8dce8');INIM.pline(hx,hy,hx+Math.cos(a)*L*.5,hy+Math.sin(a)*L*.5,e.flash>0?'#fff':'#f4f6ff',2);
   g.fillStyle='#e0a030';g.fillRect(hx-4+Math.round(Math.cos(a+1.57)*4/2)*2,hy-2+Math.round(Math.sin(a+1.57)*4/2)*2,8,2);g.restore();
   if(p>=.3&&p<=.75){g.strokeStyle='rgba(255,255,255,.5)';g.lineWidth=3;g.beginPath();g.arc(hx,hy,L,a-.9,a);g.stroke()}})},
 archer(e){INIM.sprHum(e,'foeA');const w=e.wind>0?1-e.wind/24:0;
  INIM.arma(e,()=>{const bx=16,by=-22,c='#8a6a4a';g.fillStyle=e.flash>0?'#fff':c;for(let i=-7;i<=7;i++){const o=Math.round((i*i)/12)*2;g.fillRect(bx-o+6,by+i*2,3,2)}
   g.fillStyle='#ddd';g.fillRect(bx-4-Math.round(w*8)*2/2*2+6,by,2,2);for(let i=0;i<7;i++){}g.fillStyle='#e8e0c0';for(let i=-7;i<=7;i+=2)g.fillRect(bx-2-Math.round(w*6)*2,by+i*2,1,2);
   if(w>0){g.fillStyle='#caa';g.fillRect(bx-8-Math.round(w*6)*2,by,14+Math.round(w*6)*2,2);g.fillStyle='#fff';g.fillRect(bx+6,by-1,4,4)}})},
 mage(e){INIM.sprHum(e,'foeM');const a=e.act>0?(26-e.act)/26:0,t=G.tm;
  INIM.arma(e,()=>{const sx=16,top=-58;g.fillStyle='#7a5a3a';g.fillRect(sx,top+6,3,54);g.fillStyle='#4a3420';g.fillRect(sx+2,top+6,1,54);
   const r=6+Math.round(a*6),c=e.flash>0?'#fff':(a>.3?'#ffd36b':'#c070ff');g.fillStyle=c;g.fillRect(sx-r/2*0+1-r/2+1,top-r/2+4,r,r);g.fillStyle='#fff';g.fillRect(sx+1,top+1,2,2);
   if((t>>3)%2){g.fillStyle='rgba(200,120,255,.7)';g.fillRect(sx-6,top-4,2,2);g.fillRect(sx+8,top+6,2,2)}})},
 golem(e){const k=INIM.walk(e),at=e.act>14?1:0,ar=e.armor?1:0;const sp=INIM.get('golem'+k+at+ar,e.flash>0,()=>{const o=INIM.B(44,46),c='#8a8a99',cd='#5a5a6a',st='#b8c4da';
   const lf=k?2:0,lb=k?0:2;o.b(8,32-lb*0,10,14+0,cd,10);o.b(24,32-lf*0,10,14,cd,10);o.r(7,44,12,2,INIM.sh(cd,.6));o.r(23,44,12,2,INIM.sh(cd,.6));
   o.b(6,13,32,22,c,14);o.b(14,2,16,13,INIM.sh(c,1.05),12);o.b(2,10,12,10,c,12);o.b(30,10,12,10,c,12);
   o.b(0,18+(at?-14:0)+0,9,18,cd,12);o.b(34,18+(at?-14:0),9,18,cd,12);o.b(-1<0?0:0,34+(at?-14:0),11,9,c,12);o.b(33,34+(at?-14:0),11,9,c,12);
   o.r(18,6,3,3,'#ffd36b');o.r(25,6,3,3,'#ffd36b');o.r(19,7,1,1,'#fff');o.r(26,7,1,1,'#fff');o.r(18,12,10,2,'#2a2a34');
   o.b(19,20,8,8,'#3a3040');o.r(21,22,4,4,'#ffb02a');o.r(22,23,2,2,'#fff2b0');
   for(let i=0;i<7;i++){o.s(9+i*4,15+(i%3)*5,'#3e3e4a');o.s(10+i*4,16+(i%3)*5,'#3e3e4a')}for(let i=0;i<5;i++)o.r(9+i*6,34,2,1,'#4a6a3a');
   if(ar){o.b(5,14,34,4,st,6);o.b(1,9,13,4,st,6);o.b(29,9,13,4,st,6);o.b(3,22,5,3,st,6)}return o});INIM.put(e,sp,0,0)},
 boar(e){const k=INIM.walk(e),ch=e.st==1?1:0;const sp=INIM.get('boar'+k+ch,e.flash>0,()=>{const o=INIM.B(36,24),c='#8a5a3a';
   const l=k?1:0;o.b(7,16,3,6+l,'#3a2418');o.b(12,16,3,6-l+1,'#3a2418');o.b(21,16,3,6-l+1,'#3a2418');o.b(26,16,3,6+l,'#3a2418');
   o.e(16,11,13,8,c);o.e(16,6,12,3,INIM.sh(c,1.2));o.e(28,12,6,5,INIM.sh(c,1.1));o.b(31,11,5,5,'#d8a090');o.r(33,12,1,1,'#3a1a10');
   o.r(31,15,2,4,'#f4ead0');o.r(32,14,1,1,'#f4ead0');o.e(26,5,2,3,INIM.sh(c,.7));o.r(27,9,2,2,ch?'#fff':'#ff3a2a');
   for(let i=0;i<9;i++)o.r(6+i*2,2+(i%2),1,3,'#4a2c18');o.r(1,7,3,2,'#4a2c18');o.r(0,5,2,3,'#4a2c18');
   for(let i=0;i<10;i++){const q=INIM.hs(i,3);o.s(6+q%20,8+q%9,INIM.sh(c,.75))}return o});INIM.put(e,sp,0,0)},
 bat(e){const k=Math.floor((G.tm*.5+e.x*.1))%3,wy=[0,8,14][k];const sp=INIM.get('bat'+k,e.flash>0,()=>{const o=INIM.B(34,22),c='#7a4aa0',d='#3a2a50';
   const wing=(sg)=>{const sx=17+sg*3;for(let i=0;i<=13;i++){const t=i/13,x=sx+sg*(1+i),top=7+(wy-7)*Math.pow(t,1.3)*(wy<7?1:1),bot=11+Math.sin(t*3.14)*3+ (i%4==3?3:0);for(let y=Math.round(Math.min(top,11));y<=Math.round(bot);y++)o.s(x,y,y<top+2?c:d)}o.l(sx,9,sx+sg*14,wy,INIM.sh(c,1.3))};
   wing(-1);wing(1);o.e(17,11,3,5,c);o.e(17,7,3,3,INIM.sh(c,1.15));o.r(14,3,2,3,c);o.r(19,3,2,3,c);o.r(15,7,1,1,'#ff3a3a');o.r(19,7,1,1,'#ff3a3a');o.r(16,10,1,2,'#fff');o.r(18,10,1,2,'#fff');return o});INIM.put(e,sp,0,2)},
 imp(e){const k=INIM.walk(e),w=e.wind>0?1:0;const sp=INIM.get('imp'+k+w,e.flash>0,()=>{const o=INIM.B(20,26),c='#e0402a';
   o.r(3,15,2,2,'#e0402a');o.l(3,14,1,8,c);o.r(1,6,2,3,INIM.sh(c,.8));o.l(2,10,0,8,INIM.sh(c,.8),1);
   const l=k?1:0;o.b(6,19,3,6-l,INIM.sh(c,.7));o.b(11,19,3,5+l,INIM.sh(c,.7));o.r(5,24-l,5,1,'#3a1a10');o.r(10,24+l-1,5,1,'#3a1a10');
   o.b(5,11,10,9,c,12);o.r(7,13,6,5,INIM.sh(c,1.2));o.e(10,6,5,4.5,INIM.sh(c,1.05));o.r(3,0,2,5,'#4a1a10');o.r(15,0,2,5,'#4a1a10');o.s(3,0,'#c8b090');o.s(16,0,'#c8b090');
   o.r(11,5,2,2,w?'#fff':'#ffd36b');o.r(7,5,2,2,w?'#fff':'#ffd36b');o.r(9,9,3,1,'#2a0a08');o.s(9,10,'#fff');o.s(11,10,'#fff');
   o.r(15,12,3,6,INIM.sh(c,.9));o.r(16,17,2,2,'#f0c0a0');o.r(2,13,3,5,INIM.sh(c,.9));if(w){o.r(16,10,2,2,'#ffb02a');o.r(18,9,2,2,'#fff2b0')}return o});INIM.put(e,sp,0,0)},
 drake(e){const k=Math.floor(G.tm/6)%4,wy=[-6,4,14,4][k];const sp=INIM.get('drake'+k,e.flash>0,()=>{const o=INIM.B(64,38),c='#d04a2a',cd='#7a1e12',bl='#e8a060';
   const wing=(sx,ph)=>{const tx=sx-18+(ph?4:0),ty=6+wy+(ph?2:0);for(let j=0;j<=8;j++)o.l(tx,ty,sx+j,13+j*.25,ph?'#7a1e12':'#a82a1a',1);o.l(tx,ty,sx,12,'#e8a060',1);o.l(tx+7,ty+(13-ty)*.4,sx+2,13,'#e8a060',1)};
   wing(31,1);for(let i=0;i<22;i++){o.e(10+i*1.3,24-i*.18,6-i*.2,3.5-i*.1,i%2?cd:INIM.sh(cd,1.1))}o.l(6,24,1,21,cd,2);o.s(1,20,'#a82a1a');
   o.e(34,19,14,8,c);o.e(34,23,12,3.5,bl);for(let i=0;i<6;i++)o.s(24+i*4,12+(i%2),'#8a2a18');
   o.e(50,13,6,5,INIM.sh(c,1.1));o.b(53,13,9,5,INIM.sh(c,1.05));o.r(55,17,6,1,'#f4ead0');o.r(60,13,1,1,'#2a0a08');o.l(46,8,40,2,'#e8d8b0',1);o.l(50,8,46,1,'#e8d8b0',1);o.r(52,10,2,2,'#ffd36b');o.s(53,10,'#2a0a08');
   o.r(28,26,3,5,cd);o.r(40,26,3,5,cd);o.r(27,31,5,1,'#e8d8b0');o.r(39,31,5,1,'#e8d8b0');wing(38,0);return o});INIM.put(e,sp,0,-8)},
 boss(e){const k=INIM.walk(e)|(Math.floor(G.tm/20)%2),a=e.st==1&&e.stt<22?1:0;const sp=INIM.get('boss'+k+a,e.flash>0,()=>{const o=INIM.B(52,60),c='#9b3dff',cd='#5a1fa0';
   o.b(10,46,13,13,'#2a1040',8);o.b(29,46,13,13,'#2a1040',8);o.r(9,58,15,2,'#14081c');o.r(28,58,15,2,'#14081c');
   o.b(7,22,38,28,c,14);o.b(16,28,20,16,INIM.sh(c,1.25),8);o.b(12,6,28,20,cd,10);
   o.l(14,7,9,-0,'#ffd36b',3);o.l(9,1,7,-1,'#ffd36b',2);o.l(38,7,43,-0,'#ffd36b',3);
   o.r(17,13,7,5,a?'#fff':'#ff3a6a');o.r(30,13,7,5,a?'#fff':'#ff3a6a');o.r(19,14,2,3,'#2a0a18');o.r(32,14,2,3,'#2a0a18');
   o.r(20,21,14,3,'#1a0820');for(let i=0;i<7;i++)o.r(20+i*2,21,1,2,'#f4ead0');
   o.b(0,22,9,30+(a?-0:0),INIM.sh(c,.85),12);o.b(43,22,9,30,INIM.sh(c,.85),12);o.b(-1<0?0:0,48,11,10,'#5a1fa0',6);o.b(41,48,11,10,'#5a1fa0',6);
   for(let i=0;i<6;i++){o.s(12+i*6,32+(i%3)*4,INIM.sh(c,.65));o.s(13+i*6,40,INIM.sh(c,1.4))}o.r(22,34,8,2,'#ffd36b');return o});INIM.put(e,sp,0,0)}};
if(PX_OK()){for(const t of Object.keys(INIM.draw))EART[t]=INIM.draw[t]}
