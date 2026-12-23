'use strict';
/* Mundo: 0 ar, 1 pedra, 2 parede marrom (machado), 3 selo de fogo */
function rr(x,y,w,h,a,b,c,d){g.beginPath();g.moveTo(x+a,y);g.lineTo(x+w-b,y);if(b)g.arcTo(x+w,y,x+w,y+b,b);else g.lineTo(x+w,y);g.lineTo(x+w,y+h-c);if(c)g.arcTo(x+w,y+h,x+w-c,y+h,c);else g.lineTo(x+w,y+h);g.lineTo(x+d,y+h);if(d)g.arcTo(x,y+h,x,y+h-d,d);else g.lineTo(x,y+h);g.lineTo(x,y+a);if(a)g.arcTo(x,y,x+a,y,a);else g.lineTo(x,y);g.closePath()}
class Level{
 constructor(){
  const m=this.m=new Uint8Array(MW*MH),R=(x,y,w,h,v)=>{for(let j=Math.max(0,y);j<Math.min(MH,y+h);j++)for(let i=Math.max(0,x);i<Math.min(MW,x+w);i++)m[j*MW+i]=v};this.R=R;
  this.top=[];this.chests=[];this.castles=[];this.spots=[];this.gt=[[],[],[],[],[]];this.halls=[];this.feat=[];
  const near=(l,c,d)=>[...ALT,...SHOPS].some(k=>k.l==l&&Math.abs(c-k.c)<d),cz=c=>CASTLES.some(x=>c>x-3&&c<x+CW+3),arena=(l,c)=>(l!=2)&&c>1195||(l==2&&c>=1322),
   fixo=(l,c)=>c<4||c>MW-9||sh(l,c)||near(l,c,6)||arena(l,c)||(l==2&&(c<42||cz(c))),
   H=(a,b)=>(((a*2654435761)^(b*40503))>>>0)%1000/1000,
   KINDS=[['vale','pico','mesa','pico'],['mont','mesa','mont','vale'],['mont','mesa','vale','mont'],['pico','mesa','vale'],['pico','mesa','pico','vale']];
  for(let l=0;l<5;l++){const F=FL[l],gt=this.gt[l],h=new Array(MW).fill(0),pin=new Array(MW).fill(false),amp=[1,1.2,1.5,1.1,1.1][l],hmax=[3,6,7,5,5][l],tun=[],ext=[];
   /* ondulação base: três ondas somadas, com vales de até 2 blocos */
   for(let c=0;c<MW;c++)h[c]=cl(Math.round(amp*(1.5*Math.sin(c/11+l*1.7)+1.3*Math.sin(c/27+l*.9+1)+.9*Math.sin(c/61+l*2.3+2))),-2,hmax);
   /* acidentes: montanhas (com túnel e câmara), mesas com degraus, vales e picos */
   for(let c=60+Math.floor(H(l,1)*30);c<MW-80;){const kd=KINDS[l][Math.floor(H(c,l+11)*KINDS[l].length)];let w,hp=0,pw=0,mm=0,ns=0;
    if(kd=='mont'){w=44+2*Math.floor(H(c,3)*6);hp=7+Math.floor(H(c,5)*6)}
    else if(kd=='mesa'){pw=8+Math.floor(H(c,7)*5);mm=H(c,9)<.5?4:6;ns=mm/2-1;w=pw+6*ns}
    else if(kd=='vale'){w=12+2*Math.floor(H(c,13)*4)}
    else{w=14+2*Math.floor(H(c,15)*4);hp=l==0?2:3+Math.floor(H(c,17)*4)}
    let livre=true;for(let q=c-3;q<c+w+3;q++)if(fixo(l,q)){livre=false;break}
    if(!livre){c+=9;continue}
    if(kd=='mont'||kd=='pico'){const half=w/2;for(let k=0;k<w;k++){h[c+k]=Math.max(0,Math.round(hp*(1-Math.abs(k+.5-half)/half)));pin[c+k]=true}
     if(kd=='mont'&&hp>=8&&(l==1||l==2))tun.push({c0:c+3,c1:c+w-3,cx:c+(w>>1),hp})}
    else if(kd=='mesa'){for(let k=0;k<w;k++){const d=Math.min(k,w-1-k),lv=d<3*ns?2*(Math.floor(d/3)+1):mm;h[c+k]=lv;pin[c+k]=true}ext.push({x:(c+(w>>1))*T,y:F*T-mm*T})}
    else{for(let k=0;k<w;k++){const d=Math.min(k,w-1-k);h[c+k]=d>=4?-2:d>=2?-1:0;pin[c+k]=true}}
    this.feat.push({l,kind:kd,c,w,hp:hp||mm});
    c+=w+34+Math.floor(H(c,19)*46)}
   for(let c=0;c<MW;c++)if(fixo(l,c)){h[c]=0;pin[c]=true}
   /* suavização: no máximo 1 bloco de subida a cada 2 colunas, para dar para escalar pulando */
   for(let it=0;it<10;it++){for(let c=2;c<MW;c++)if(!pin[c])h[c]=Math.min(h[c],h[c-2]+1);for(let c=MW-3;c>=0;c--)if(!pin[c])h[c]=Math.min(h[c],h[c+2]+1)}
   /* inclinação máxima de 1 bloco por coluna (cada degrau vira uma rampa de 45 graus); colunas fixas ficam planas */
   for(let it=0;it<4;it++){for(let c=1;c<MW;c++)if(!fixo(l,c))h[c]=Math.min(h[c],h[c-1]+1);for(let c=MW-2;c>=0;c--)if(!fixo(l,c))h[c]=Math.min(h[c],h[c+1]+1);
    for(let c=1;c<MW;c++)if(!fixo(l,c))h[c]=Math.max(h[c],h[c-1]-1);for(let c=MW-2;c>=0;c--)if(!fixo(l,c))h[c]=Math.max(h[c],h[c+1]-1)}
   for(let c=0;c<MW;c++){gt[c]=F-h[c];R(c,gt[c],1,F+4-gt[c],1)}
   /* rampas: cada degrau de 1 bloco entre colunas vizinhas vira uma diagonal na coluna mais baixa */
   for(let c=0;c<MW-1;c++){if(gt[c]-gt[c+1]==1)m[(gt[c]-1)*MW+c]=7;else if(gt[c+1]-gt[c]==1)m[(gt[c+1]-1)*MW+c+1]=8}
   for(const s of SHAFT[l]||[])R(s,F,16,4,0); /* poços para o nível de baixo */
   if(l>0)for(const x0 of SHAFT[l-1]){const st=l<3?5:3,n=l<3?7:11;for(let k=1;k<=n;k++)R(x0+(k%2?0:9),F-st*k,7,1,1);R(x0+9,F-st*n,7,1,1)} /* degraus até o nível de cima: 5 blocos (pulo duplo) até as montanhas e nuvens, 3 nos demais; o degrau do topo existe dos dois lados e serve de ponte sobre o poço */
   /* túneis e câmaras dentro das montanhas (corredor de 3 blocos de altura, piso no nível do chão) */
   for(const t of tun){for(let c=t.c0;c<t.c1;c++)R(c,F-3,1,3,0);let s0=-1;
    for(let c=t.c0;c<=t.c1;c++){const teto=c<t.c1&&h[c]>=4;if(teto&&s0<0)s0=c;if(!teto&&s0>=0){this.halls.push([s0,c,F-3,F]);for(let q=s0;q<c;q++)m[F*MW+q]=6;s0=-1}}
    if(t.hp>=10){R(t.cx-2,F-6,5,6,0);this.halls.push([t.cx-2,t.cx+3,F-6,F]);for(let q=t.cx-2;q<t.cx+3;q++)m[F*MW+q]=6;ext.push({x:t.cx*T,y:F*T});this.feat.push({l,kind:'tunel',c:t.c0,w:t.c1-t.c0,hp:t.hp})}}
   /* baús: posições regulares em trechos planos, mais os das mesas e câmaras */
   const plano=q=>gt[q-1]==gt[q]&&gt[q]==gt[q+1]&&gt[q+1]==gt[q+2],cc=[];
   for(let c=60+l*13;c<MW-20;c+=97){let ok=-1;for(let d=0;d<24&&ok<0;d++)for(const sg of[1,-1]){const q=c+sg*d;if(q>6&&q<MW-20&&!sh(l,q)&&!near(l,q,6)&&!(l==2&&cz(q))&&!arena(l,q)&&plano(q)){ok=q;break}}if(ok>=0)cc.push(ok)}
   for(const q of cc)this.chests.push({x:q*T,y:gt[q]*T,t:0});
   for(const e of ext)this.chests.push({x:e.x,y:e.y,t:0,rico:1});
   const ocup=cc.concat(ext.map(e=>Math.floor(e.x/T)));
   if(l!=2)for(let c=63;c<MW-10;c+=11)if([-2,-1,0,1,2,3].every(q=>gt[c+q]==gt[c])&&!near(l,c,6)&&!sh(l,c)&&!arena(l,c)&&!ocup.some(q=>Math.abs(q-c)<4))R(c,gt[c]-3,2,3,1);
   /* estalactites no teto das cavernas */
   if(l>=3)for(let c=8;c<MW-8;c++)if(!sh(l,c)&&!near(l,c,8)&&!arena(l,c)){const k=Math.round(1.3+1.2*Math.sin(c/7+l)+.9*Math.sin(c/3.1+l*2)+(H(c,l+3)-.5));if(k>0)R(c,FL[l-1]+4,1,Math.min(3,k),1)} /* teto irregular das cavernas */
   if(l==2)for(const c of CASTLES){const t=gt[c];R(c,t-3,CW,3,0);R(c,t-6,CW,2,4);R(c,t-10,2,4,4);R(c+CW-2,t-10,2,4,4);R(c+3,t-9,CW-6,3,4);R(c,t-11,1,1,4);R(c+CW-1,t-11,1,1,4);this.halls.push([c,c+CW,t-4,t]);for(let q=c;q<c+CW;q++)m[t*MW+q]=6} /* castelo com salão de passagem: 4 blocos de altura livres e as duas pontas abertas */
  }
  for(const o of[...ALT,...SHOPS])R(o.c-1,o.r-6,6,6,0); /* espaço livre em altares e lojas */
  R(8,FL[2]-11,15,11,0); /* área livre no ponto de entrada do jogador */
  for(const q of this.chests)R(Math.floor(q.x/T)-1,q.y/T-3,4,3,0);
  R(0,0,MW,1,1);R(0,0,1,MH,1);R(MW-1,0,1,MH,1);
  {const F=FL[2];R(1322,F-32,2,32,1);R(1322,F-33,78,1,1);R(1324,F-32,74,1,0);}
  R(7,FL[2]-12,1,12,5); /* portão das 3 almas, no início */
 }
 at(c,r){return c<0||c>=MW?1:r<0?0:r>=MH?1:this.m[r*MW+c]}
 solid(c,r){const t=this.at(c,r);return t>0&&t<7}
 breakRect(b,kind){const want=kind=='axe'?2:3;let done=0;
  for(let r=Math.floor(b.y/T);r<=Math.floor((b.y+b.h)/T)&&!done;r++)for(let c=Math.floor(b.x/T);c<=Math.floor((b.x+b.w)/T)&&!done;c++)if(this.at(c,r)==want){
   done=1;const s=[[c,r]];
   while(s.length){const[a,d]=s.pop();if(this.at(a,d)!=want)continue;this.m[d*MW+a]=0;if((a+d)%3==0)burst(a*T+16,d*T+16,3,want==2?['#8a6a4a','#5a4030']:['#ff7a2a','#ffcc55'],3,35,6,.25);s.push([a+1,d],[a-1,d],[a,d+1],[a,d-1])}
   shake(8);G.hs=4;G.ft.push(new Float(c*T+16,r*T,want==2?'Caminho aberto!':'Selo rompido!','#ffd36b',90))}}
 drawRamp(t,x,y,r){const z=zoneY(y),p=PAL[z],a=t==7?[x,y+T,x+T,y+T,x+T,y]:[x,y+T,x+T,y+T,x,y];
  g.fillStyle=p[0];g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(a[2],a[3]);g.lineTo(a[4],a[5]);g.closePath();g.fill();
  g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+10,y+22,4,3);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+(t==7?20:6),y+24,3,3);
  g.strokeStyle=p[1];g.lineWidth=6;g.beginPath();if(t==7){g.moveTo(x,y+T-1);g.lineTo(x+T,y+1)}else{g.moveTo(x,y+1);g.lineTo(x+T,y+T-1)}g.stroke();g.lineWidth=1;
  if(z==2){g.strokeStyle='#74d45e';g.lineWidth=2;for(let i=0;i<4;i++){const q=(i+.5)/4,bx=x+q*T,by=t==7?y+T-q*T:y+q*T;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+(t==7?-1:1),by-5);g.stroke()}g.lineWidth=1}}
 draw(cx,cy){
  const c0=Math.floor(cx/T),c1=c0+31,r0=Math.max(0,Math.floor(cy/T)-3),r1=Math.min(MH,r0+25);
  for(let r=r0;r<r1;r++)for(let c=c0;c<=c1&&c<MW;c++){const t=this.m[r*MW+c],x=c*T,y=r*T;
   if(!t){for(const h of this.halls)if(c>=h[0]&&c<h[1]&&r>=h[2]&&r<h[3]){g.fillStyle='#161222';g.fillRect(x,y,T,T);if(r==h[2]&&c%4==1){g.fillStyle='#ffb347';g.fillRect(x+14,y+2,4,7);g.fillStyle='rgba(255,180,70,.15)';g.fillRect(x-8,y,48,26)}break}
    if(zoneY(y)>2){g.fillStyle='#0c0a14';g.fillRect(x,y,T,T);if((c*5+r*3)%7==0){g.fillStyle='rgba(255,255,255,.04)';g.fillRect(x+4,y+4,10,10)}}if(!(typeof TIL!='undefined'&&typeof document.createElement=='function')&&this.at(c,r+1)>0){g.fillStyle=PAL[zoneY(y)][0];if(this.at(c-1,r)>0){g.beginPath();g.moveTo(x,y+T);g.lineTo(x+11,y+T);g.arc(x+11,y+T-11,11,Math.PI/2,Math.PI);g.fill()}if(this.at(c+1,r)>0){g.beginPath();g.moveTo(x+T,y+T);g.lineTo(x+T-11,y+T);g.arc(x+T-11,y+T-11,11,Math.PI/2,0,true);g.fill()}}continue}
   if(t==4){const U4=this.at(c,r-1)!=4,L4=this.at(c-1,r)!=4,R4=this.at(c+1,r)!=4;rr(x-.5,y-.5,T+1,T+1,U4&&L4?9:0,U4&&R4?9:0,0,0);g.fillStyle='#4a4668';g.fill();g.fillStyle='#5a5678';g.fillRect(x+5,y+5,10,10);g.fillRect(x+17,y+17,11,11);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+T-2,T,2);if((c*3+r)%5==0){g.fillStyle='#ffd36b';g.fillRect(x+12,y+9,8,12)}continue}
   if(t==5){g.fillStyle='#1a1226';g.fillRect(x,y,T,T);g.strokeStyle='#6a5a9a';g.strokeRect(x+1.5,y+1.5,T-3,T-3);if(r%3==0){g.fillStyle=((r/3|0)%4)<G.souls?'#9be8ff':'#2a2a3a';g.beginPath();g.arc(x+16,y+16,8,0,6.28);g.fill()}continue}
   if(t==2){g.fillStyle='#6b4a30';g.fillRect(x,y,T,T);g.strokeStyle='#2b1a0e';g.lineWidth=2;g.beginPath();g.moveTo(x+4,y+2);g.lineTo(x+16,y+14);g.lineTo(x+10,y+30);g.moveTo(x+16,y+14);g.lineTo(x+30,y+20);g.stroke();g.lineWidth=1;continue}
   if(t==3){g.fillStyle='#2a1420';g.fillRect(x,y,T,T);g.strokeStyle='rgba(255,120,40,'+(.6+.3*Math.sin(G.tm/15+r))+')';g.lineWidth=2;g.beginPath();g.moveTo(x+6,y);g.lineTo(x+14,y+16);g.lineTo(x+8,y+T);g.moveTo(x+14,y+16);g.lineTo(x+T,y+10);g.stroke();g.lineWidth=1;continue}
   if(t>=7){this.drawRamp(t,x,y,r);continue}
   if(typeof TIL!='undefined'&&typeof document.createElement=='function'){TIL.tile(this,c,r,x,y);continue}
   const z=zoneY(y),p=PAL[z],h=(c*7+r*13)%5,hh=(c*131+r*71)%97,deep=z>2,U=this.at(c,r-1)==0,D=this.at(c,r+1)==0,L=this.at(c-1,r)==0,Rr=this.at(c+1,r)==0,k=13,a=U&&L?k:0,b=U&&Rr?k:0,e=D&&Rr?k:0,d=D&&L?k:0,rd=a||b||e||d;
   rr(x-.5,y-.5,T+1,T+1,a,b,e,d);g.fillStyle=p[0];g.fill();
   if(rd){g.save();g.clip()}
   g.fillStyle='rgba(255,255,255,.07)';g.fillRect(x+(hh%5)*6+2,y+(hh%3)*9+6,4,3);g.fillRect(x+((hh>>2)%5)*5+3,y+((hh>>1)%3)*8+14,3,3);
   g.fillStyle='rgba(0,0,0,.14)';g.fillRect(x+((hh>>3)%6)*5+1,y+((hh>>2)%4)*7+5,3,3);
   if(!U&&this.at(c,r-2)>0){g.fillStyle='rgba(0,0,10,.12)';g.fillRect(x,y,T,T)}
   if(D){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(x,y+T-5,T,5)}
   if(L){g.fillStyle='rgba(255,255,255,.1)';g.fillRect(x,y,3,T)}
   if(Rr){g.fillStyle='rgba(0,0,0,.22)';g.fillRect(x+T-4,y,4,T)}
   if(z==0){g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x+8+h*3,y+12,9,0,6.28);g.arc(x+22,y+10+h,8,0,6.28);g.fill()}
   else if(z==4&&h<2){g.fillStyle='rgba(255,'+(90+h*60)+',40,'+(.4+.25*Math.sin(G.tm/18+c))+')';g.fillRect(x+4,y+T-9,T-8,3);g.fillRect(x+10,y+8,3,10)}
   else if(z==3&&h==1){g.fillStyle='rgba(180,240,255,.4)';g.fillRect(x+6,y+6,3,12);g.fillRect(x+20,y+16,3,9)}
   else if(z==1&&h<2){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+3,y+3,T-6,6)}
   if(rd)g.restore();
   if(U){g.fillStyle=p[1];rr(x-.5,y-.5,T+1,7,a,b,3,3);g.fill();g.beginPath();g.arc(x+6+(hh%4)*6,y+7,3.5,0,6.28);g.fill();g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x+a,y,T-a-b,2);
    if((c*11+r)%7==0){if(z==2){g.fillStyle='#5a3a20';g.fillRect(x+14,y-14,5,14);g.fillStyle='#2f7a3a';g.beginPath();g.arc(x+16,y-26,14,0,6.28);g.arc(x+6,y-18,10,0,6.28);g.arc(x+27,y-18,10,0,6.28);g.fill();g.fillStyle='#4aa05a';g.beginPath();g.arc(x+12,y-31,7,0,6.28);g.fill()}
     else{g.fillStyle=deep?'#7ad8ff':p[1];g.beginPath();g.moveTo(x+8,y);g.lineTo(x+14,y-16);g.lineTo(x+20,y);g.fill();g.beginPath();g.moveTo(x+18,y);g.lineTo(x+24,y-10);g.lineTo(x+28,y);g.fill()}}}
   if(this.at(c,r+1)==0&&deep&&h<3){g.fillStyle=p[1];g.globalAlpha=.8;g.beginPath();g.moveTo(x+6,y+T);g.lineTo(x+16,y+T+10+h*5);g.lineTo(x+26,y+T);g.fill();g.globalAlpha=1}
  }}
}
