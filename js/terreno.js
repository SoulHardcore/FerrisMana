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
  if(fl&1)this.prop(L,c,r,x,y,z)},
 /* rampa: colunas de pixels com altura crescente, mesma textura do bloco */
 ramp(t,x,y){const z=zoneY(y),b=this.get(z,0,(x/T+y/T)%4|0),Zc=this.Z[z];g.imageSmoothingEnabled=false;
  for(let i=0;i<16;i++){const h=t==7?i+1:16-i;g.drawImage(b,i,16-h,1,h,x+i*2,y+(16-h)*2,2,h*2)}
  for(let i=0;i<16;i++){const h=t==7?i+1:16-i,ty=y+(16-h)*2;g.fillStyle=Zc[3];g.fillRect(x+i*2,ty,2,2);g.fillStyle=Zc[6];g.fillRect(x+i*2,ty+2,2,2);g.fillStyle=Zc[5];g.fillRect(x+i*2,ty+4,2,2);g.fillStyle=Zc[4];g.fillRect(x+i*2,ty+6,2,2)}},

 /* ---------- adereços proporcionais (árvores 110-170px, arbustos 30-45px, pedras 20-35px, cristais, cogumelos) ---------- */
 spr:{},
 hh(a,b,c){return this.H(a,b,c)},
 /* cria um sprite: fn(P) desenha em grade WxH (1 pixel = 2x2 no jogo); contorno automático */
 mk(key,w,h,fn){if(this.spr[key])return this.spr[key];const buf=new Array((w+2)*(h+2)).fill(null),P={w,h,set:(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)buf[(y+1)*(w+2)+x+1]=c},
   rect(x,y,ww,hh,c){for(let j=0;j<hh;j++)for(let i=0;i<ww;i++)this.set(x+i,y+j,c)},
   disc(cx,cy,r,c,ry){ry=ry||r;for(let j=-Math.ceil(ry);j<=Math.ceil(ry);j++)for(let i=-Math.ceil(r);i<=Math.ceil(r);i++)if((i*i)/(r*r)+(j*j)/(ry*ry)<=1)this.set(cx+i,cy+j,c)},
   tri(cx,top,bw,hgt,c){for(let j=0;j<hgt;j++){const hw=Math.round(bw/2*(j+1)/hgt);for(let i=-hw;i<=hw;i++)this.set(cx+i,top+j,c)}}};
  fn(P);const W2=w+2,H2=h+2,out=buf.slice();for(let y=0;y<H2;y++)for(let x=0;x<W2;x++){if(buf[y*W2+x])continue;if((x>0&&buf[y*W2+x-1])||(x<W2-1&&buf[y*W2+x+1])||(y>0&&buf[(y-1)*W2+x])||(y<H2-1&&buf[(y+1)*W2+x]))out[y*W2+x]='#14101c'}
  const can=document.createElement('canvas');can.width=W2;can.height=H2;const x=can.getContext('2d');for(let i=0;i<out.length;i++)if(out[i]){x.fillStyle=out[i];x.fillRect(i%W2,(i/W2)|0,1,1)}
  return this.spr[key]={can,w:W2,h:H2}},
 /* árvore de copa redonda: v=0 pequena (112px), 1 média (140px), 2 grande (170px) */
 tree(v){const hgt=[54,68,82][v],w=[44,54,66][v];return this.mk('tree'+v,w,hgt,P=>{const tw=[5,6,8][v],cx=w>>1,th=Math.round(hgt*.42),base=hgt-1;
   for(let j=0;j<th;j++){const flare=j<4?(4-j)>>1:0,wd=tw+flare*2,x0=cx-(wd>>1)+(j>th*.5?Math.round(Math.sin(j/5)*1):0);P.rect(x0,base-j,wd,1,'#6a4528');P.rect(x0,base-j,1,1,'#8a6038');P.rect(x0+wd-2,base-j,2,1,'#3e2616');if(j%5==2)P.rect(x0+1+(j%3),base-j,2,1,'#4a2e1a')}
   const R=Math.round(hgt*.30),cy=Math.round(hgt*.33),bl=[[0,0,R],[-R*.8,R*.45,R*.75],[R*.8,R*.4,R*.78],[-R*.3,-R*.55,R*.7],[R*.55,-R*.35,R*.62],[-R*1.05,R*.05,R*.5],[R*1.05,R*.1,R*.5]];
   for(const[dx,dy,r]of bl)P.disc(cx+dx,cy+dy,r,'#1f5a2c',r*.9);
   for(const[dx,dy,r]of bl)P.disc(cx+dx-1,cy+dy-2,r*.82,'#2f8a3a',r*.74);
   for(const[dx,dy,r]of bl)P.disc(cx+dx-r*.22,cy+dy-r*.32,r*.5,'#5ac85a',r*.42);
   for(let i=0;i<46;i++){const hx=this.H(i,v,7),a=hx/1000*6.28,rr=(this.H(i,v,9)/1000)*R*1.5;const px=cx+Math.cos(a)*rr*1.1,py=cy+Math.sin(a)*rr*.8-2;P.set(px,py,this.H(i,v,3)<500?'#9af07a':'#1f5a2c')}})},
 pine(v){const hgt=[54,70,84][v],w=[26,32,40][v];return this.mk('pine'+v,w,hgt,P=>{const cx=w>>1;P.rect(cx-1,hgt-9,3,9,'#5a3a20');const n=3+v;
   for(let k=0;k<n;k++){const top=Math.round(2+k*(hgt-16)/n),bw=Math.round(w*(.45+.55*(k+1)/n)),hg=Math.round((hgt-16)/n)+5;P.tri(cx,top,bw,hg,'#1f4a38');for(let j=0;j<hg;j++){const hw=Math.round(bw/2*(j+1)/hg);P.set(cx-hw+1,top+j,'#2f7a52');P.set(cx-hw+2,top+j,'#2f7a52');P.set(cx+hw-1,top+j,'#16382a')}
    for(let j=0;j<Math.min(4,hg);j++){const hw=Math.round(bw/2*(j+1)/hg);P.rect(cx-hw+1,top+j,Math.max(1,hw*2-1),1,j<2?'#ffffff':'#d8e4f8')}}})},
 bush(v){const w=[16,20,24][v],h=[9,11,13][v];return this.mk('bush'+v,w,h,P=>{const bl=[[.3,.62,.3],[.55,.5,.34],[.75,.66,.27],[.45,.3,.27]];for(const[a,b,r]of bl)P.disc(w*a,h*b,w*r*.6,'#1f5a2c',h*r*.9);for(const[a,b,r]of bl)P.disc(w*a-1,h*b-1,w*r*.5,'#2f8a3a',h*r*.7);for(const[a,b,r]of bl)P.disc(w*a-1.5,h*b-2,w*r*.25,'#6ad45a',h*r*.3);for(let i=0;i<4;i++)P.set(3+i*(w/4),h*.5+(i%2)*2,'#e84a5a')})},
 rock(v,z){const w=[10,14,18][v],h=[7,9,11][v],cs=z==4?['#3a1a22','#5a2a34','#8a4452']:z==3?['#2c5a6c','#4a8a9c','#8acbe0']:z==1?['#4a5068','#6c7490','#a0a8c4']:['#585868','#7a7a8c','#a8a8bc'];
  return this.mk('rock'+v+'_'+z,w,h,P=>{const pts=[[0,h],[1,h*.55],[w*.28,h*.15],[w*.6,0],[w*.9,h*.35],[w,h]];for(let j=0;j<h;j++){let l=w,r=0;for(let i=0;i<w;i++){const t=(i+.5)/w,top=h*(1-Math.min(1,Math.sin(Math.PI*Math.min(1,t*1.02)))*.95);if(j>=top-.5){l=Math.min(l,i);r=Math.max(r,i)}}
   for(let i=l;i<=r;i++)P.set(i,j,j>h*.65?cs[0]:cs[1]);P.set(l,j,cs[2]);if(j<h*.5)P.set(l+1,j,cs[2])}P.rect(w*.35,h*.6,Math.max(2,w*.3),1,cs[0])})},
 crystal(v,z){const hgt=[16,24,34][v],cs=z==4?['#ff6a3a','#ffb02a','#7e3040']:['#6ab8d0','#c8f4ff','#2b5a6b'];return this.mk('cry'+v+'_'+z,[14,20,26][v],hgt,P=>{const w=[14,20,26][v];const sp=[[.25,.7],[.5,1],[.75,.55],[.38,.45]];for(const[a,b]of sp){const bx=Math.round(w*a),hh2=Math.round(hgt*b),bw=v?4:3;for(let j=0;j<hh2;j++){const t=1-j/hh2,hw=Math.max(0,Math.round(bw/2*(j<hh2*.25?j/(hh2*.25):1)*(j>hh2*.8?(hh2-j)/(hh2*.2):1)));for(let i=-hw;i<=hw;i++)P.set(bx+i,hgt-1-j,i<0?cs[1]:i==0?cs[0]:cs[2])}}})},
 shroom(v){const hgt=[12,16,20][v],w=[12,16,20][v];return this.mk('shr'+v,w,hgt,P=>{const cx=w>>1,cap=Math.round(hgt*.5);P.rect(cx-1,cap,3,hgt-cap,'#e8dcc0');P.rect(cx+1,cap,1,hgt-cap,'#b8a888');P.disc(cx,cap-1,w/2-1,'#c8324a',cap-1);P.disc(cx-1,cap-2,w/2-3,'#e8506a',cap-3);for(let i=0;i<3;i++)P.set(cx-w/4+i*(w/4),cap-3+(i%2),'#fff0f0');for(let j=cap;j<cap+1;j++)P.rect(1,j,w-2,1,'#8a1c30')})},
 dead(v){const hgt=[44,60,76][v],w=[28,36,44][v];return this.mk('dead'+v,w,hgt,P=>{const cx=w>>1;for(let j=0;j<hgt*.7;j++)P.rect(cx-1-(j<4?1:0),hgt-1-j,j<4?4:3,1,j%7==3?'#2a1a1a':'#3a2424');const br=[[.5,-1,.5],[.65,1,.45],[.4,1,.4]];for(const[y0,dir,len]of br){let x=cx,y=hgt-1-Math.round(hgt*y0);for(let k=0;k<hgt*len*.5;k++){x+=dir*.8;y-=.9;P.set(x,y,'#3a2424');P.set(x+1,y,'#2a1a1a')}}})},
 /* escolhe e desenha o adereço de um bloco de superfície (só em trechos planos e longe de pontos de interesse) */
 prop(L,c,r,x,y,z){if(c<6||c>MW-8)return;const cell=Math.floor(c/8),col=cell*8+this.H(cell,z,5)%8;if(c!=col||this.H(cell,z,6)>780)return;
  if(L.at(c-1,r-1)||L.at(c+1,r-1)||!L.solid(c-1,r)&&L.at(c-1,r)!=7||!L.solid(c+1,r)&&L.at(c+1,r)!=8)return;
  if([...ALT,...SHOPS].some(k=>Math.abs(c-k.c)<9&&Math.abs(k.r-r)<12)||CASTLES.some(q=>c>q-5&&c<q+CW+5)||(z==2&&(c<42&&c>14)))return;
  const v=this.H(c,r,21)%3,k=this.H(c,r,33)%100;let s;
  if(z==2)s=k<42?this.tree(v):k<72?this.bush(v):this.rock(v,2);
  else if(z==1)s=k<45?this.pine(v):this.rock(v,1);
  else if(z==3)s=k<40?this.crystal(v,3):k<68?this.shroom(v):this.rock(v,3);
  else if(z==4)s=k<35?this.dead(v):k<65?this.crystal(v,4):this.rock(v,4);
  else s=k<50?this.bush(v):null;
  if(!s)return;g.imageSmoothingEnabled=false;g.drawImage(s.can,x+16-s.w,y+2-s.h*2+2,s.w*2,s.h*2)},
 H0:0};
{const _dr=Level.prototype.drawRamp;Level.prototype.drawRamp=function(t,x,y,r){if(typeof document.createElement!='function')return _dr.call(this,t,x,y,r);TIL.ramp(t,x,y)}}
