'use strict';
/* Personagem em pixel art desenhado à mão (grade 24x30 + 1px de contorno; cada pixel = 2x2 no jogo).
   Cabeça, tronco e acessórios são desenhados por classe; pernas, corrida, pulo, escorregão e rolagem são montados por quadro.
   O contorno escuro é gerado sozinho ao redor da silhueta. */
const SPR={S:2,W:26,H:32,cache:{}};
SPR.PAL={
 base:{s:'#f2c8a0',S:'#cf9a72',e:'#1c1830',w:'#ffffff',m:'#9a5a4a',g:'#6a4326',T:'#ffd36b',b:'#3b2417',B:'#6a4a2c',d:'#c8c0b0',K:'#14101c'},
 sem:{b:'#6b4423',c:'#8a7a54',C:'#c8b88a',D:'#e8dcb0',t:'#c8323c',r:'#c8323c',P:'#6a5440',p:'#4a3a2c',M:'#8a7a54',a:'#8a7a54'},
 sam:{a:'#1c1822',b:'#3a3446',t:'#e8e8f4',c:'#1e1e2e',C:'#2e2e44',D:'#505070',r:'#b02a3a',P:'#262636',p:'#181824',M:'#a02a3a'},
 esp:{h:'#4a5878',H:'#8090b0',L:'#c0d0f0',q:'#c0202e',p:'#2a3454',c:'#3a4c80',C:'#6a80b0',D:'#a0b8e8',r:'#2a58c0',P:'#3a4668',M:'#c0d0f0',a:'#3a4c80'},
 arc:{h:'#1f4a28',H:'#3a8a4a',L:'#70c070',c:'#265024',C:'#3f7a3c',D:'#6fb05a',r:'#8a5a2a',P:'#6a4a2c',p:'#4a321c',M:'#6a4a2c',a:'#265024'}};
SPR.HEAD={
 sem:["...bbbbbbbb...","..bbccbbbbbb..",".bbccccbbbbbb.",".bbbbbbbbbbbbb","ttttttttttttt.","bbbbsssssssss.","bbbbssssswess.","bbbbsssssssss.","bbbbsssssSmss.","..bbSsssssss..","...SSssssSS...","....SSSSSS...."],
 sam:["..aaa.........","..aaaaaaaaaa..",".aaabbaaaaaaa.",".aaaaaaaaaaaaa","ttttttttttttt.","aaaasssssssss.","aaaaswsssewss.","aaaasssssssss.","aaaasssssSmss.","..aaSsssssss..","...SSssssSS...","....SSSSSS...."],
 esp:[".qq.hhhhhhh...","qqq.hHHHHHHh..",".qqhHHLLLHHHh.","..hHHLLHHHHHHh","..hHHHHHHHHHHh","..hHHsssssssHh","..hHHsssswessH","..hHHsssssssHh","..hhHsssssmsHh","...hHHSsssssh.","...hhHHSSSHh..","....hhhhhhh..."],
 arc:["...hhhhhhhh...","..hHHHHHHHHh..",".hHHLLLHHHHHHh",".hHHLLHHHHHHHh","hHHHHHHHHHHHHh","hHHHHsssssssHh","hHHHHssswessHh","hHHHHsssssssHh","hHHHhSssssmsHh",".hHHHhSsssssh.","..hHHHhSSSSh..","...hhhhhhhh..."]};
SPR.TORSO=["..CCssCCCC..",".CCDDDCCCCCC","CCDDDCCCCCCC","CCDDCCCCCCCC","CDDCCCCCCCCC","CCCCCCCCCCCc","gggggTTggggg","ccCCCCCCCCcc","cccCCCCCCccc"];
SPR.mk=function(){return new Array(this.W*this.H).fill(null)};
SPR.set=function(b,x,y,c){if(x>=0&&y>=0&&x<this.W-2&&y<this.H-2)b[(y+1)*this.W+x+1]=c};
SPR.rect=function(b,x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(b,x+i,y+j,c)};
SPR.blit=function(b,rows,x0,y0,pal){for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){const ch=rows[j][i];if(ch!='.'&&pal[ch])this.set(b,x0+i,y0+j,pal[ch])}};
/* parte de cima (cabeça, tronco, braços, detalhes da classe) numa grade própria de 24x30, sem contorno */
SPR.upper=function(cls,pal){const u=this.mk();
 this.rect(u,4,14,3,6,pal.a||pal.c);                                  /* braço de trás */
 if(cls=='arc'){this.rect(u,3,10,3,13,pal.r);this.set(u,4,9,'#e8e0c0');this.set(u,5,8,'#e8e0c0');this.set(u,3,9,'#c03030')}   /* aljava */
 this.blit(u,this.TORSO,6,13,pal);
 if(cls=='sem'){this.rect(u,7,12,6,2,pal.r);this.rect(u,3,13,4,2,pal.r);this.set(u,2,15,pal.r)}                      /* cachecol */
 if(cls=='sam'){for(let i=0;i<10;i++)this.set(u,7+i,14+Math.min(8,Math.floor(i*.8)),pal.r);this.rect(u,14,13,4,3,pal.M)}  /* faixa e ombreira */
 if(cls=='esp'){this.rect(u,11,15,2,8,pal.r);this.rect(u,14,13,4,3,pal.M);this.set(u,14,13,'#fff')}                   /* tabardo e ombreira */
 if(cls=='arc'){for(let i=0;i<8;i++)this.set(u,7+i,14+i,pal.r)}                                                       /* tira da aljava */
 this.rect(u,16,14,3,6,pal.C);this.rect(u,16,14,1,6,pal.D);this.rect(u,17,19,2,2,pal.s||'#f2c8a0'); /* braço da frente e mão */
 this.blit(u,this.HEAD[cls],7,1,pal);return u};
SPR.leg=function(b,hx,fx,top,bot,pc,pd,bc,bh){for(let r=top;r<=bot;r++){const t=bot==top?0:(r-top)/(bot-top),x=Math.round(hx+(fx-hx)*t);this.rect(b,x,r,4,1,pc);this.set(b,x,r,pd)}
 const x=Math.round(fx);this.rect(b,x-1,bot-2,7,3,bc);this.rect(b,x-1,bot-2,7,1,bh)};
SPR.place=function(b,u,dx,dy,sh,piv){for(let y=0;y<this.H-2;y++)for(let x=0;x<this.W-2;x++){const c=u[(y+1)*this.W+x+1];if(!c)continue;const k=sh?Math.round(sh*Math.max(0,piv-y)):0;this.set(b,x+dx-k,y+dy,c)}};
SPR.outline=function(b){const W=this.W,H=this.H,o=b.slice();for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(b[y*W+x])continue;if((x>0&&b[y*W+x-1])||(x<W-1&&b[y*W+x+1])||(y>0&&b[(y-1)*W+x])||(y<H-1&&b[(y+1)*W+x]))o[y*W+x]=this.PAL.base.K}return o};
SPR.build=function(cls,pose,k){const pal=Object.assign({},this.PAL.base,this.PAL[cls]||this.PAL.sem),b=this.mk(),u=this.upper(cls,pal),pc=pal.P||pal.C,pd=pal.p||pal.c,bb=pal.b,bh=pal.B;
 if(pose=='idle'){this.leg(b,9,9,22,29,pd,pd,bb,bh);this.leg(b,13,13,22,29,pc,pd,bb,bh);this.place(b,u,0,k?1:0,0,0)}
 else if(pose=='run'){const a=k*Math.PI/2,sf=Math.sin(a),sb=-sf,lf=Math.max(0,Math.cos(a))*3,lb=Math.max(0,-Math.cos(a))*3;
  this.leg(b,9,Math.round(9+sb*5),22,Math.round(29-lb),pd,pd,bb,bh);this.leg(b,13,Math.round(13+sf*5),22,Math.round(29-lf),pc,pd,bb,bh);this.place(b,u,0,k%2?-1:0,0,0)}
 else if(pose=='jump'){this.leg(b,9,6,22,27,pd,pd,bb,bh);this.leg(b,13,16,22,26,pc,pd,bb,bh);this.place(b,u,0,-1,0,0)}
 else if(pose=='fall'){this.leg(b,9,6,22,29,pd,pd,bb,bh);this.leg(b,13,16,22,28,pc,pd,bb,bh);this.place(b,u,0,0,0,0)}
 else if(pose=='slide'){ /* sentado e inclinado para trás, perna da frente esticada, poeira atrás */
  this.rect(b,7,26,7,3,pd);this.rect(b,3,27,5,2,bb);this.rect(b,3,27,5,1,bh);          /* perna de trás dobrada */
  this.rect(b,12,25,8,3,pc);this.rect(b,12,25,8,1,pd);this.rect(b,19,23,5,5,bb);this.rect(b,19,23,5,1,bh);  /* perna da frente esticada */
  this.place(b,u,-2,4,.32,22)}
 else if(pose=='roll'){const cx=12,cy=22,R=7,ang=k*Math.PI/2;
  for(let y=-R;y<=R;y++)for(let x=-R;x<=R;x++){const d=Math.hypot(x,y);if(d<=R+.3){this.set(b,cx+x,cy+y,d>R-1.5||(x+y>3)?pal.c:(x+y<-3?pal.D:pal.C))}}
  const q=(r,rad,c,s)=>{const px=Math.round(cx+Math.cos(ang+rad)*r),py=Math.round(cy+Math.sin(ang+rad)*r);this.rect(b,px-s,py-s,2*s,2*s,c)};
  q(6,-.4,pal.s,2);q(6,-.4,(pal.b||pal.h||pal.a),1);q(6,Math.PI+.2,bb,2);q(5,Math.PI/2+.3,pal.r||pal.C,1)}
 this.rect(b,0,0,0,0,'');return this.outline(b)};
SPR.frame=function(cls,pose,k){const key=cls+pose+k;if(this.cache[key])return this.cache[key];
 const px=this.build(cls,pose,k),can=typeof document!='undefined'&&typeof document.createElement=='function'?document.createElement('canvas'):null;
 if(can){can.width=this.W;can.height=this.H;const x=can.getContext('2d');for(let i=0;i<px.length;i++)if(px[i]){x.fillStyle=px[i];x.fillRect(i%this.W,(i/this.W)|0,1,1)}}
 return this.cache[key]={can,px}};
/* desenha o corpo (já com translate no centro-x e escala de direção); base = y do chão local */
SPR.body=function(P,br,air,mv){const sl=P.sld>0,rl=P.roll>0,cls=P.cls||'sem';let pose='idle',k=0;
 if(rl){pose='roll';k=Math.floor(G.tm/3)%4}else if(sl)pose='slide';else if(air)pose=P.vy<0?'jump':'fall';else if(mv){pose='run';k=Math.floor(G.tm/5)%4}else k=Math.floor(G.tm/34)%2;
 const f=this.frame(cls,pose,k),base=sl?20:40,ox=-13*this.S,oy=base-(this.H-1)*this.S+(pose=='idle'?0:0);
 if(sl&&typeof G!='undefined'){g.fillStyle='rgba(200,190,170,.55)';for(let i=0;i<4;i++){const q=(G.tm*2+i*9)%24;g.fillRect(-34-q,base-3-i*2,4+i,3)}}
 if(f.can){g.save();g.imageSmoothingEnabled=false;g.drawImage(f.can,ox,oy,this.W*this.S,this.H*this.S);g.restore()}
 else for(let i=0;i<f.px.length;i++)if(f.px[i]){g.fillStyle=f.px[i];g.fillRect(ox+(i%this.W)*this.S,oy+((i/this.W)|0)*this.S,this.S,this.S)}};
