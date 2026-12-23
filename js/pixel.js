'use strict';
/* Etapa 2: pipeline de pixel art. O quadro é reduzido para 480x288 (pixel de 2x2), quantizado numa paleta fixa com
   dithering ordenado e ampliado sem suavização. Textos são desenhados depois, em resolução cheia, para continuarem legíveis. */
const PIX={on:typeof document.createElement=='function',W:480,H:288};
/* paleta fixa de 32 cores (estilo Endesga-32) */
PIX.pal=['be4a2f','d77643','ead4aa','e4a672','b86f50','733e39','3e2731','a22633','e43b44','f77622','feae34','fee761','63c74d','3e8948','265c42','193c3e','124e89','0099db','2ce8f5','ffffff','c0cbdc','8b9bb4','5a6988','3a4466','262b44','181425','ff0044','68386c','b55088','f6757a','e8b796','c28569'].map(h=>[parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]);
if(PIX.on){try{
 PIX.lo=document.createElement('canvas');PIX.lo.width=PIX.W;PIX.lo.height=PIX.H;PIX.lg=PIX.lo.getContext('2d',{willReadFrequently:true});
 const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];PIX.B=B;
 /* LUT 5 bits por canal -> cor mais próxima da paleta (índice) */
 const LU=new Uint8Array(32768);for(let r=0;r<32;r++)for(let gg=0;gg<32;gg++)for(let b=0;b<32;b++){const R=r*8+4,G2=gg*8+4,Bb=b*8+4;let bi=0,bd=1e9;for(let k=0;k<32;k++){const p=PIX.pal[k],dr=R-p[0],dg=G2-p[1],db=Bb-p[2],d=2*dr*dr+4*dg*dg+3*db*db;if(d<bd){bd=d;bi=k}}LU[(r<<10)|(gg<<5)|b]=bi}
 PIX.LU=LU;PIX.fila=[];
const _f=g.fillText.bind(g),_s=g.strokeText.bind(g);
 PIX.cap=false;
 g.fillText=function(t,x,y){if(PIX.cap)PIX.fila.push([0,t,x,y,g.getTransform(),g.fillStyle,g.font,g.textAlign,g.globalAlpha]);else _f(t,x,y)};
 g.strokeText=function(t,x,y){if(PIX.cap)PIX.fila.push([1,t,x,y,g.getTransform(),g.strokeStyle,g.font,g.textAlign,g.globalAlpha,g.lineWidth]);else _s(t,x,y)};
 const _r=render;
 render=function(){
  if(!G.lv||G.st=='title'){return _r()}
  PIX.fila.length=0;PIX.cap=true;try{_r()}finally{PIX.cap=false}
  const lo=PIX.lg;lo.imageSmoothingEnabled=false;lo.drawImage(C,0,0,PIX.W,PIX.H);
  const im=lo.getImageData(0,0,PIX.W,PIX.H),d=im.data,W=PIX.W,H=PIX.H,P=PIX.pal,LU=PIX.LU,n=W*H;
  const idx=PIX.idx||(PIX.idx=new Uint8Array(n)),lum=PIX.lum||(PIX.lum=new Uint8Array(n));
  for(let y=0;y<H;y++){const by=(y&3)*4;for(let x=0;x<W;x++){const i=(y*W+x)*4,t=(B[by+(x&3)]-7.5)*0;let r=d[i]+t,gg=d[i+1]+t,b=d[i+2]+t;r=r<0?0:r>255?255:r;gg=gg<0?0:gg>255?255:gg;b=b<0?0:b>255?255:b;const k=LU[((r>>3)<<10)|((gg>>3)<<5)|(b>>3)];idx[y*W+x]=k;const p=P[k];lum[y*W+x]=(p[0]*3+p[1]*6+p[2])/10}}
  /* contorno interno escuro nas bordas de objetos claros contra fundo escuro */
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=y*W+x,l=lum[o];let e=0;if(x>0&&l-lum[o-1]>64)e=1;else if(x<W-1&&l-lum[o+1]>64)e=1;else if(y>0&&l-lum[o-W]>64)e=1;else if(y<H-1&&l-lum[o+W]>64)e=1;const p=P[idx[o]],i=o*4,f=e?.42:1;d[i]=p[0]*f;d[i+1]=p[1]*f;d[i+2]=p[2]*f;d[i+3]=255}
  lo.putImageData(im,0,0);
  g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(PIX.lo,0,0,VW,VH);
  for(const f of PIX.fila){g.setTransform(f[4]);g.globalAlpha=f[8];g.font=f[6];g.textAlign=f[7];
   if(f[0]){g.strokeStyle=f[5];g.lineWidth=f[9];_s(f[1],f[2],f[3])}else{g.fillStyle=f[5];_f(f[1],f[2],f[3])}}
  g.restore()}
}catch(e){PIX.on=false}}
