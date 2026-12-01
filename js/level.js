'use strict';
/* Mundo: 0 ar, 1 pedra, 2 parede marrom (machado), 3 selo de fogo */
class Level{
 constructor(){
  const m=this.m=new Uint8Array(MW*MH),R=(x,y,w,h,v)=>{for(let j=Math.max(0,y);j<Math.min(MH,y+h);j++)for(let i=Math.max(0,x);i<Math.min(MW,x+w);i++)m[j*MW+i]=v};this.R=R;
  this.top=[];this.chests=[];this.castles=[];this.spots=[];this.gt=[[],[],[],[],[]];
  const near=(l,c,d)=>[...ALT,...SHOPS].some(k=>k.l==l&&Math.abs(c-k.c)<d);
  for(let l=0;l<5;l++){const F=FL[l],gt=this.gt[l];
   for(let c=0;c<MW;c++){let h=0;
    if(l==2&&!(c<42||near(2,c,6)||(c>65&&c<91)||(c>93&&c<104)||(c>117&&c<128)||c>132))h=Math.max(0,Math.round(3+3*Math.sin(c/7)+2*Math.sin(c/19)));
    gt[c]=F-h}
   if(l==2){for(let c=1;c<MW;c++)gt[c]=Math.max(gt[c],gt[c-1]-1);for(let c=MW-2;c>=0;c--)gt[c]=Math.max(gt[c],gt[c+1]-1)}
   for(let c=0;c<MW;c++)R(c,gt[c],1,F+4-gt[c],1);
   if(l<4)R(SHAFT[l],F,16,4,0); /* poço da escada para o nível de baixo */
   if(l>0){const x0=SHAFT[l-1],st=l<3?5:3,n=l<3?7:11;for(let k=1;k<=n;k++)R(x0+(k%2?0:9),F-st*k,7,1,1)} /* subir p/ montanhas e nuvens exige pulo duplo (degraus de 5 blocos) */ /* degraus zigue-zague até o nível de cima */
   {const cc=[110,88,60,30,100][l];this.chests.push({x:cc*T,y:gt[cc]*T,t:0})}
   if(l!=2)for(let c=63;c<132;c+=11)if(!near(l,c,6)&&!sh(l,c)&&!(l==0&&c>64&&c<90)&&!((l==3||l==4)&&c>88&&c<110))R(c,F-3,2,3,1);
   if(l==2)for(const c of[96,120]){const t=gt[c];R(c,t-3,6,3,4);R(c,t-5,1,2,4);R(c+5,t-5,1,2,4)} /* castelos sólidos */
  }
  R(0,0,MW,1,1);R(0,0,1,MH,1);R(MW-1,0,1,MH,1);
  R(7,FL[2]-12,1,12,5); /* portão das 3 almas, no início */
 }
 at(c,r){return c<0||c>=MW?1:r<0?0:r>=MH?1:this.m[r*MW+c]}
 solid(c,r){return this.at(c,r)>0}
 breakRect(b,kind){const want=kind=='axe'?2:3;let done=0;
  for(let r=Math.floor(b.y/T);r<=Math.floor((b.y+b.h)/T)&&!done;r++)for(let c=Math.floor(b.x/T);c<=Math.floor((b.x+b.w)/T)&&!done;c++)if(this.at(c,r)==want){
   done=1;const s=[[c,r]];
   while(s.length){const[a,d]=s.pop();if(this.at(a,d)!=want)continue;this.m[d*MW+a]=0;if((a+d)%3==0)burst(a*T+16,d*T+16,3,want==2?['#8a6a4a','#5a4030']:['#ff7a2a','#ffcc55'],3,35,6,.25);s.push([a+1,d],[a-1,d],[a,d+1],[a,d-1])}
   shake(8);G.hs=4;G.ft.push(new Float(c*T+16,r*T,want==2?'Caminho aberto!':'Selo rompido!','#ffd36b',90))}}
 draw(cx,cy){
  const c0=Math.floor(cx/T),c1=c0+31,r0=Math.max(0,Math.floor(cy/T)-3),r1=Math.min(MH,r0+25);
  for(let r=r0;r<r1;r++)for(let c=c0;c<=c1&&c<MW;c++){const t=this.m[r*MW+c],x=c*T,y=r*T;
   if(!t){if(zoneY(y)>2){g.fillStyle='#0c0a14';g.fillRect(x,y,T,T);if((c*5+r*3)%7==0){g.fillStyle='rgba(255,255,255,.04)';g.fillRect(x+4,y+4,10,10)}}continue}
   if(t==4){g.fillStyle='#4a4668';g.fillRect(x,y,T,T);g.fillStyle='#5a5678';g.fillRect(x+2,y+2,13,13);g.fillRect(x+17,y+17,13,13);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+T-2,T,2);if((c*3+r)%5==0){g.fillStyle='#ffd36b';g.fillRect(x+12,y+9,8,12)}continue}
   if(t==5){g.fillStyle='#1a1226';g.fillRect(x,y,T,T);g.strokeStyle='#6a5a9a';g.strokeRect(x+1.5,y+1.5,T-3,T-3);if(r%4==0){g.fillStyle=((r>>2)%3)<G.souls?'#9be8ff':'#2a2a3a';g.beginPath();g.arc(x+16,y+16,8,0,6.28);g.fill()}continue}
   if(t==2){g.fillStyle='#6b4a30';g.fillRect(x,y,T,T);g.strokeStyle='#2b1a0e';g.lineWidth=2;g.beginPath();g.moveTo(x+4,y+2);g.lineTo(x+16,y+14);g.lineTo(x+10,y+30);g.moveTo(x+16,y+14);g.lineTo(x+30,y+20);g.stroke();g.lineWidth=1;continue}
   if(t==3){g.fillStyle='#2a1420';g.fillRect(x,y,T,T);g.strokeStyle='rgba(255,120,40,'+(.6+.3*Math.sin(G.tm/15+r))+')';g.lineWidth=2;g.beginPath();g.moveTo(x+6,y);g.lineTo(x+14,y+16);g.lineTo(x+8,y+T);g.moveTo(x+14,y+16);g.lineTo(x+T,y+10);g.stroke();g.lineWidth=1;continue}
   const z=zoneY(y),p=PAL[z],h=(c*7+r*13)%5,up=this.at(c,r-1)>0,deep=z>2;
   g.fillStyle=p[0];g.fillRect(x,y,T,T);
   g.fillStyle='rgba(255,255,255,'+(.03+h*.012)+')';g.fillRect(x+2,y+2,T/2-3,T/2-3);g.fillRect(x+T/2+1,y+T/2+1,T/2-3,T/2-3);
   g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+T-2,T,2);g.fillRect(x+T-2,y,2,T);
   if(z==0){g.fillStyle='rgba(255,255,255,.6)';g.beginPath();g.arc(x+8+h*3,y+12,9,0,6.28);g.arc(x+22,y+10+h,8,0,6.28);g.fill()}
   else if(z==4&&h<2){g.fillStyle='rgba(255,'+(90+h*60)+',40,'+(.4+.25*Math.sin(G.tm/18+c))+')';g.fillRect(x+4,y+T-9,T-8,3);g.fillRect(x+10,y+8,3,10)}
   else if(z==3&&h==1){g.fillStyle='rgba(180,240,255,.4)';g.fillRect(x+6,y+6,3,12);g.fillRect(x+20,y+16,3,9)}
   else if(z==1&&h<2){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(x+3,y+3,T-6,6)}
   if(up&&this.at(c,r-2)>0){g.fillStyle='rgba(0,0,10,.12)';g.fillRect(x,y,T,T)}
   if(!up){g.fillStyle=p[1];g.fillRect(x,y,T,5);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x,y,T,2);
    if(h%2){g.fillStyle=p[1];g.fillRect(x+4,y+5,3,4);g.fillRect(x+20,y+5,4,6)}
    if((c*11+r)%7==0){if(z==2){g.fillStyle='#5a3a20';g.fillRect(x+14,y-8,4,8);g.fillStyle='#2f7a3a';for(let i=0;i<3;i++){g.beginPath();g.moveTo(x+2+i*3,y-6-i*10);g.lineTo(x+16,y-26-i*10);g.lineTo(x+30-i*3,y-6-i*10);g.fill()}}
     else{g.fillStyle=deep?'#7ad8ff':p[1];g.beginPath();g.moveTo(x+8,y);g.lineTo(x+14,y-16);g.lineTo(x+20,y);g.fill();g.beginPath();g.moveTo(x+18,y);g.lineTo(x+24,y-10);g.lineTo(x+28,y);g.fill()}}}
   if(this.at(c,r+1)==0&&deep&&h<3){g.fillStyle=p[1];g.globalAlpha=.8;g.beginPath();g.moveTo(x+6,y+T);g.lineTo(x+16,y+T+10+h*5);g.lineTo(x+26,y+T);g.fill();g.globalAlpha=1}
  }}
}
