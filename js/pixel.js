'use strict';
/* Etapa 2: pipeline de pixel art. O quadro é reduzido para 480x288 (pixel de 2x2), quantizado numa paleta fixa com
   dithering ordenado e ampliado sem suavização. Textos são desenhados depois, em resolução cheia, para continuarem legíveis. */
const PIX={on:typeof document.createElement=='function',W:480,H:288,niv:[0,36,73,109,146,182,219,255]};
if(PIX.on){try{
 PIX.lo=document.createElement('canvas');PIX.lo.width=PIX.W;PIX.lo.height=PIX.H;PIX.lg=PIX.lo.getContext('2d',{willReadFrequently:true});
 const lut=new Uint8Array(256*8);const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];PIX.B=B;
 const N=PIX.niv.length-1,st=255/N;PIX.q=v=>Math.max(0,Math.min(N,Math.round(v/st)))*st;
 PIX.fila=[];PIX.TB=[];for(let k=0;k<16;k++){const T=new Uint8Array(256),t=(k-7.5)*1.7;for(let v=0;v<256;v++)T[v]=q(v+t);PIX.TB.push(T)}
 const _f=g.fillText.bind(g),_s=g.strokeText.bind(g);
 PIX.cap=false;
 g.fillText=function(t,x,y){if(PIX.cap)PIX.fila.push([0,t,x,y,g.getTransform(),g.fillStyle,g.font,g.textAlign,g.globalAlpha]);else _f(t,x,y)};
 g.strokeText=function(t,x,y){if(PIX.cap)PIX.fila.push([1,t,x,y,g.getTransform(),g.strokeStyle,g.font,g.textAlign,g.globalAlpha,g.lineWidth]);else _s(t,x,y)};
 const _r=render;
 render=function(){
  if(!G.lv||G.st=='title'){return _r()}
  PIX.fila.length=0;PIX.cap=true;try{_r()}finally{PIX.cap=false}
  const lo=PIX.lg;lo.imageSmoothingEnabled=true;lo.drawImage(C,0,0,PIX.W,PIX.H);
  const im=lo.getImageData(0,0,PIX.W,PIX.H),d=im.data,W=PIX.W,q=PIX.q;
  const TB=PIX.TB;for(let y=0;y<PIX.H;y++){const by=(y&3)*4;for(let x=0;x<W;x++){const i=(y*W+x)*4,T=TB[B[by+(x&3)]];d[i]=T[d[i]];d[i+1]=T[d[i+1]];d[i+2]=T[d[i+2]]}}
  lo.putImageData(im,0,0);
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(PIX.lo,0,0,VW,VH);
  for(const f of PIX.fila){g.setTransform(f[4]);g.globalAlpha=f[8];g.font=f[6];g.textAlign=f[7];
   if(f[0]){g.strokeStyle=f[5];g.lineWidth=f[9];_s(f[1],f[2],f[3])}else{g.fillStyle=f[5];_f(f[1],f[2],f[3])}}
  g.restore()}
}catch(e){PIX.on=false}}
