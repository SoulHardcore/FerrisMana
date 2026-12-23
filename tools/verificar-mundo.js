/* Uso: node tools/verificar-mundo.js
   Gera o mundo, verifica a conectividade (js/verify.js) e simula o personagem
   atravessando cada castelo com a física real do jogo. Sai com código 1 se algo falhar. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','sprites','level','entities','fx','player','main','verify'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){let falhas=0;const dizer=(ok,msg)=>{console.log((ok?'OK    ':'FALHA ')+msg);if(!ok)falhas++};
 start();const L=G.lv;
 let t=Date.now();const r=verifyWorld(L);dizer(r.ok,'conectividade do mundo ('+(Date.now()-t)+' ms)'+(r.ok?'':': '+r.issues.join('; ')));
 // salão de cada castelo: 4 blocos livres e piso contínuo
 for(const x of CASTLES){const tt=L.gt[2][x];let ok=true;for(let c=x-2;c<x+CW+2;c++){if(!L.solid(c,tt))ok=false;for(let q=tt-4;q<tt;q++)if(L.solid(c,q))ok=false}dizer(ok,'salão livre no castelo da coluna '+x)}
 // ponto de entrada do jogador livre
 let livre=true;for(let c=10;c<=14;c++)for(let q=FL[2]-6;q<FL[2];q++)if(L.solid(c,q))livre=false;dizer(livre&&L.solid(12,FL[2]),'ponto de entrada do jogador livre');
 // altares, lojas e baús com espaço livre
 let esp=true;for(const o of[...ALT,...SHOPS])for(let c=o.c;c<o.c+3;c++)for(let q=o.r-5;q<o.r;q++)if(L.solid(c,q))esp=false;dizer(esp,'altares e lojas sem blocos sobrepostos');
 // física real: o personagem atravessa cada castelo andando e pulando
 const P=G.pl;for(const x of CASTLES){const tt=L.gt[2][x];P.x=(x-4)*T;P.y=tt*T-41;P.vx=P.vy=0;P.dead=0;P.hp=P.mhp=9999;G.en=[];for(let i=0;i<30;i++)update();
  Input.k.KeyD=1;for(let i=0;i<260&&P.x<(x+CW+3)*T;i++){update();if(i%40==20)Input.p.Space=1}Input.k.KeyD=0;dizer(P.x>=(x+CW+3)*T,'personagem atravessa o castelo da coluna '+x+' (física real)')}
 // relevo variado: sem longos trechos retos, degraus escaláveis, montanhas com túnel, mesas e vales
 {let maxReto=0;const quebra=[];for(const l of[2]){const g=L.gt[l];let run=1,best=1;for(let c=5;c<MW-9;c++){if((c>1195&&l!=2)||(l==2&&c>=1316))break;if(g[c]==g[c-1]){run++;best=Math.max(best,run)}else run=1}maxReto=Math.max(maxReto,best);let degrau=0;for(let c=1;c<MW;c++)degrau=Math.max(degrau,Math.abs(g[c]-g[c-1]));if(degrau>2)quebra.push(l+':'+degrau)}
  dizer(maxReto<=50,'nenhum trecho reto passa de 50 colunas (maior: '+maxReto+')');
  dizer(!quebra.length,'nenhum degrau passa de 2 blocos entre colunas vizinhas (superfície da Terra)'+(quebra.length?' (camada:degrau '+quebra.join(', ')+')':''));
  const tp={};L.feat.forEach(f=>tp[f.kind]=(tp[f.kind]||0)+1);
  dizer((tp.mont||0)>=2&&(tp.mesa||0)>=4&&(tp.vale||0)>=6&&(tp.tunel||0)>=1&&(tp.pico||0)>=3,'relevo com montanhas ('+tp.mont+'), mesas ('+tp.mesa+'), vales ('+tp.vale+'), picos ('+tp.pico+') e túneis com câmara ('+tp.tunel+')')}
 // túneis nas montanhas: o personagem atravessa o corredor com a física real
 {const tun=L.feat.filter(f=>f.kind=='tunel');let ok=0;for(const f of tun){const F=FL[f.l];P.x=f.c*T;P.y=F*T-41;P.vx=P.vy=0;P.dead=0;P.hp=P.mhp=9999;G.en=[];for(let i=0;i<20;i++)update();
   Input.k.KeyD=1;for(let i=0;i<900&&P.x<(f.c+f.w-2)*T;i++)update();Input.k.KeyD=0;if(P.x>=(f.c+f.w-2)*T)ok++}
  dizer(ok==tun.length&&tun.length>0,'personagem atravessa '+ok+' de '+tun.length+' túneis de montanha (física real)')}
 // baús sobre chão firme e com espaço livre; inimigos de solo em trechos planos e livres
 {let ruins=0;for(const q of L.chests){const c=Math.floor(q.x/T),r=q.y/T;if(!L.solid(c,r)||L.solid(c,r-1)||L.solid(c,r-2)||L.solid(c+1,r-1))ruins++}dizer(ruins==0,'todos os '+L.chests.length+' baús ficam sobre chão firme e livres ('+L.chests.filter(o=>o.rico).length+' raros em mesas e câmaras)')}
 {start();const L3=G.lv;let ruins=0,n=0;for(const e of G.en){if(!['sword','archer','golem','boar','mage','imp'].includes(e.type))continue;n++;const l=zoneY(e.y),c=Math.floor(e.x/T),q=L3.gt[l];if(!(q[c-1]==q[c]&&q[c]==q[c+1]&&q[c+1]==q[c+2])||L3.solid(c,q[c]-1)||L3.solid(c+1,q[c]-1)||L3.solid(c+2,q[c]-1))ruins++}dizer(ruins==0&&n>150,'inimigos de solo ('+n+') em trechos planos e livres de blocos')}
 // o validador detecta o castelo antigo (torres de 5 blocos e sem passagem)
 const t0=CASTLES[0],tt0=L.gt[2][t0];L.R(t0,tt0-5,CW,5,4);const r2=verifyWorld(L);dizer(!r2.ok,'validador detecta castelo sem passagem ('+r2.issues.length+' problemas)');
 // limites de salto medidos com a física real (o verificador assume 3 blocos no pulo simples e 6 no duplo)
 start();{const L2=G.lv,P2=G.pl;G.en=[];const sobe=(H,dj)=>{const F=FL[1],c0=70;for(let c=60;c<90;c++){for(let r=F-12;r<F;r++)L2.m[r*MW+c]=0;for(let r=F;r<F+4;r++)L2.m[r*MW+c]=1}L2.R(c0,F-H,3,H,1);
  P2.ab.dj=dj?1:0;P2.x=(c0-5)*T;P2.y=F*T-41;P2.vx=P2.vy=0;P2.hp=P2.mhp=9999;P2.dash=0;P2.roll=0;for(let i=0;i<30;i++)update();
  Input.k.KeyD=1;let topo=false,jt=-99,j2=false;
  for(let i=0;i<140;i++){const d=c0*T-(P2.x+22);if(d<75&&P2.onG&&jt<0){Input.p.Space=1;Input.k.Space=1;jt=i}
   if(jt>=0&&i==jt+(dj?30:24))Input.k.Space=0;if(dj&&jt>=0&&!j2&&i==jt+16){Input.p.Space=1;j2=true}
   update();if(P2.onG&&P2.y+40<=(F-H)*T+1&&P2.x+22>c0*T)topo=true}
  Input.k.KeyD=0;Input.k.Space=0;return topo};
  dizer(sobe(3,0)&&!sobe(4,0),'pulo simples sobe 3 blocos e não sobe 4');dizer(sobe(6,1)&&!sobe(7,1),'pulo duplo sobe 6 blocos e não sobe 7')}
 console.log(falhas?'\\n'+falhas+' verificação(ões) falharam':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
