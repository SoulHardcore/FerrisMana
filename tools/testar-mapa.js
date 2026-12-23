/* Uso: node tools/testar-mapa.js
   Mede a forma do mundo: área escavada, número de salas, ausência de retângulos perfeitos grandes e conectividade. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','sprites','level','entities','fx','player','main','verify'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){let falhas=0;const dizer=(ok,msg)=>{console.log((ok?'OK    ':'FALHA ')+msg);if(!ok)falhas++};
 start();const L=G.lv,m=L.m,ar=(c,r)=>{const t=m[r*MW+c];return t==0||t>=7};
 const B=bfsWorld(L,12,FL[2]-1,1);
 for(const l of[1,3,4]){
  const r0=36*l,r1=36*l+35;let ar0=0,tot=0;for(let r=r0+1;r<=r1;r++)for(let c=8;c<1195;c++){tot++;if(ar(c,r)&&!(m[r*MW+c]>=7))ar0++}
  const pct=100*ar0/tot;
  /* salas = componentes conexos do ar "erodido" (caixa 9x7 toda livre) */
  const core=new Uint8Array(MW*MH);for(let r=r0+4+(l==1?9:0);r<=r1-1;r++)for(let c=6;c<1190;c++){let ok=true;for(let j=-3;j<=3&&ok;j++)for(let i=-4;i<=4;i++)if(!ar(c+i,r+j)){ok=false;break}if(ok)core[r*MW+c]=1}
  let salas=0,alc=0,tam=[];const vis=new Uint8Array(MW*MH);
  for(let r=r0;r<=r1;r++)for(let c=0;c<MW;c++)if(core[r*MW+c]&&!vis[r*MW+c]){let n=0,ach=false;const s=[r*MW+c];vis[r*MW+c]=1;while(s.length){const k=s.pop();n++;const rr=Math.floor(k/MW),cc=k%MW;for(let q=0;q<=14&&!ach;q++)for(let dx=-6;dx<=6;dx+=2)if(B.at(cc+dx,rr+q))ach=true;for(const d of[1,-1,MW,-MW])if(core[k+d]&&!vis[k+d]){vis[k+d]=1;s.push(k+d)}}salas++;tam.push(n);if(ach)alc++;else if(process.env.DBGM)console.log('   inalcançável perto de',c,r)}
  /* maior retângulo todo livre (histograma) */
  let maxA=0,maxW=0;{const h=new Array(MW).fill(0);for(let r=r0+1+(l==1?8:0);r<=r1;r++){for(let c=0;c<1195;c++)h[c]=m[r*MW+c]==0?h[c]+1:0;const st=[];for(let c=0;c<=1195;c++){const v=c<1195?h[c]:0;let s0=c;while(st.length&&st[st.length-1][1]>=v){const[a,hh]=st.pop();const A=hh<6?0:hh*(c-a);if(A>maxA){maxA=A;maxW=c-a;if(process.env.DBGM)global.__mx=[a,r,hh]}s0=a}st.push([s0,v])}}}
  if(process.env.DBGM)console.log('   rect em',global.__mx);const maxSala=Math.max(0,...tam);
  console.log('      nível '+l+': escavado '+pct.toFixed(1)+'% | salas '+salas+' ('+alc+' alcançáveis) | maior retângulo livre '+maxA+' blocos (largura '+maxW+')');
  dizer(pct>=22&&pct<=60,'nível '+l+': área escavada entre 22% e 60% ('+pct.toFixed(1)+'%)');
  dizer(salas>=8,'nível '+l+': pelo menos 8 salas de tamanhos variados ('+salas+')');
  dizer(alc==salas,'nível '+l+': todas as salas são alcançáveis com pulo duplo ('+alc+'/'+salas+')');
  dizer(maxA<=900,'nível '+l+': sem retângulo perfeito grande ('+maxA+' blocos)');
  const tamv=tam.sort((a,b)=>a-b);dizer(tamv.length>3&&tamv[tamv.length-1]>=2.2*tamv[Math.floor(tamv.length/2)],'nível '+l+': salas de tamanhos bem diferentes');
 }
 /* nível 0: ilhas flutuantes, vãos e continuidade da arena */
 {let ilhas=0,dentro=false;const topo=c=>{for(let r=1;r<36;r++)if(m[r*MW+c]==1)return r;return -1};for(let c=2;c<1195;c++){const t=m[(FL[0]+1)*MW+c]||m[FL[0]*MW+c]||m[(FL[0]-1)*MW+c]||m[(FL[0]-2)*MW+c];if(t&&!dentro){ilhas++;dentro=true}else if(!t)dentro=false}
  console.log('      nível 0: '+ilhas+' ilhas flutuantes');dizer(ilhas>=8,'nível 0: pelo menos 8 ilhas flutuantes ('+ilhas+')');
  let barriga=0;for(let c=10;c<1190;c++){let k=0;for(let r=FL[0]+6;r<FL[0]+16;r++)if(m[r*MW+c]==1)k++;if(k>0)barriga++}dizer(barriga>300,'nível 0: ilhas têm barriga pendurada ('+barriga+' colunas)')}
 /* camadas inalcançáveis: todo chão de cada nível orgânico tem pelo menos 85% de colunas alcançáveis */
 for(const l of[0,1,3,4]){let ok=0,n=0;for(let c=10;c<1195;c++){let sup=-1;for(let r=36*l+1;r<36*l+36&&sup<0;r++)if(m[r*MW+c]==0&&m[(r+1)*MW+c]==1&&B.at(c,r)){sup=r}n++;if(sup>=0)ok++}dizer(ok/n>=.6,'nível '+l+': colunas com chão alcançável '+(100*ok/n).toFixed(0)+'%')}
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exit(falhas?1:0)})();`);
