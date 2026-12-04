/* Verificação do mundo: conectividade, castelos e pontos de entrada.
   Modelo de movimento conservador: pulo simples sobe 3 blocos e alcança 4 colunas;
   com pulo duplo sobe 6 blocos e alcança 5 colunas. O corpo ocupa 2 blocos de altura. */
'use strict';
function bfsWorld(L,sc,sr,dj){
 const H=dj?6:3,W=dj?5:4,fr=(c,r)=>L.at(c,r)==0,so=(c,r)=>L.at(c,r)>0,
  ok=(c,r)=>c>0&&c<MW-1&&r>2&&r<MH-3&&fr(c,r)&&fr(c,r-1)&&so(c,r+1),
  seen=new Uint8Array(MW*MH),q=[];
 const add=(c,r)=>{if(!ok(c,r))return;const k=r*MW+c;if(!seen[k]){seen[k]=1;q.push(c,r)}};
 const drop=(c,r)=>{let y=r;while(y<MH-3&&!so(c,y+1)){y++;if(!fr(c,y))return}add(c,y)};
 add(sc,sr);
 for(let i=0;i<q.length;i+=2){const c=q[i],r=q[i+1];
  for(const d of[-1,1]){const c2=c+d;if(ok(c2,r))add(c2,r);else if(c2>0&&c2<MW-1&&fr(c2,r)&&fr(c2,r-1))drop(c2,r)}
  for(let dr=0;dr<=H;dr++)for(let dc=-W;dc<=W;dc++){if(!dc&&!dr)continue;const c2=c+dc,r2=r-dr;if(c2<1||c2>=MW-1||seen[r2*MW+c2]||!ok(c2,r2))continue;
   let free=true;const a=Math.min(c,c2),b=Math.max(c,c2);
   for(let cc=a;cc<=b&&free;cc++)for(let rr=r2-2;rr<=r;rr++){if(cc==c2&&rr>r2)continue;if(!fr(cc,rr)){free=false;break}}
   if(free)add(c2,r2)}}
 return{at:(c,r)=>!!seen[r*MW+c]}}
function verifyWorld(L){const iss=[],sr=FL[2]-1,A=bfsWorld(L,12,sr,0),B=bfsWorld(L,12,sr,1),flr=(l,c)=>L.gt[l][c]-1;
 const need=(S,nome,c,l)=>{if(!S.at(c,flr(l,c)))iss.push(nome+' inacessível (coluna '+c+', nível '+l+')')};
 for(const a of ALT)if(['dj','heal','ice','fire'].includes(a.k))need(A,'altar '+a.k+' (sem pulo duplo)',a.c,a.l);
 need(A,'fim da Terra (sem pulo duplo)',MW-10,2);
 for(const x of CASTLES){need(A,'entrada do castelo',x-2,2);need(A,'saída do castelo',x+CW+1,2)}
 for(let l=0;l<2;l++)for(let c=1;c<MW-1;c++)if(A.at(c,flr(l,c))){iss.push('nível '+l+' acessível sem pulo duplo (coluna '+c+')');break}
 for(const a of ALT)need(B,'altar '+a.k,a.c,a.l);
 for(const s of SHOPS)need(B,'loja '+s.k,s.c,s.l);
 for(const[c,l]of[[1250,0],[1260,3],[1300,4]])need(B,'chefão',c,l);
 if(!bfsWorld(L,1300,flr(4,1300),1).at(12,sr))iss.push('volta ao início impossível a partir do Guardião');
 let un=0;for(const q of L.chests)if(!B.at(Math.floor(q.x/T),q.y/T-1))un++;
 if(un)iss.push(un+' baús inacessíveis');
 return{ok:!iss.length,issues:iss}}
function repairCastles(L){let n=0;for(const x of CASTLES){const t=L.gt[2][x];for(let c=x;c<x+CW;c++){if(L.at(c,t)==0){L.m[t*MW+c]=1;n++}for(let r=t-4;r<t;r++)if(L.at(c,r)!=0){L.m[r*MW+c]=0;n++}}}return n}
const _ng=newGame;
newGame=function(){_ng();try{const n=repairCastles(G.lv);if(n)console.warn('FerrisMana: castelo reparado ('+n+' blocos)');
 const r=verifyWorld(G.lv);if(!r.ok)console.warn('FerrisMana: problemas no mundo',r.issues)}catch(e){console.warn(e)}};
