'use strict';
/* Mundo: 0 ar, 1 pedra, 2 parede marrom (machado), 3 selo de fogo */
function rr(x,y,w,h,a,b,c,d){g.beginPath();g.moveTo(x+a,y);g.lineTo(x+w-b,y);if(b)g.arcTo(x+w,y,x+w,y+b,b);else g.lineTo(x+w,y);g.lineTo(x+w,y+h-c);if(c)g.arcTo(x+w,y+h,x+w-c,y+h,c);else g.lineTo(x+w,y+h);g.lineTo(x+d,y+h);if(d)g.arcTo(x,y+h,x,y+h-d,d);else g.lineTo(x,y+h);g.lineTo(x,y+a);if(a)g.arcTo(x,y,x+a,y,a);else g.lineTo(x,y);g.closePath()}

/* ---------- Geração orgânica: cavernas em andares (níveis 1, 3, 4) e ilhas flutuantes (nível 0) ---------- */
/* Camada principal: corredor largo ao longo do piso gt (altura variável, câmaras em forma de bolha). Camada superior (níveis 3 e 4):
   salas com piso ondulado ligadas por túneis em rampa e por poços (chaminés) com plataformas escalonadas a cada 3 blocos. */
function caveGen(L,l,gt){
 const m=L.m,F=FL[l],Tp=36*l,N=MW,inn=L.inn,rn=(a,b)=>(((a*2654435761)^(b*40503+l*9791+17))>>>0)%1000/1000,
  air=(c,r0,r1)=>{if(c<1||c>=N-1)return;for(let r=Math.max(1,r0);r<=r1&&r<MH-1;r++){m[r*N+c]=0;inn[r*N+c]=1}},put=(c,r)=>{if(c>0&&c<N-1&&r>0&&r<MH-1)m[r*N+c]=1};
 const sky=new Array(N).fill(Tp);
 if(l==1)for(let c=0;c<N;c++){let v=cl(Math.round(43+3*Math.sin(c/19)+2*Math.sin(c/7.3+1)+1.5*Math.sin(c/43+2)),41,47);const t=cl((c-1170)/25,0,1);sky[c]=Math.round(v*(1-t)+(Tp+3)*t)}
 for(let c=1;c<N-1;c++)for(let r=sky[c];r<=F+3;r++)m[r*N+c]=1;
 const cm=c=>Math.max(Tp+3,sky[Math.max(0,Math.min(N-1,c))]+3),shx=c=>(SHAFT[l-1]||[]).concat(SHAFT[l]||[]).some(s=>c>s-6&&c<s+23);
 /* 1. espinha: túnel sinuoso que acompanha o piso gt (altares, lojas, inimigos e chefões ficam nele) */
 const cr=new Array(N).fill(0),bul=new Array(N).fill(0);
 for(let k=60+rn(7,1)*40;k<1170;k+=60+rn(k,8)*60){const rx=8+Math.floor(rn(k,9)*8),ry=2+Math.floor(rn(k,10)*3),kc=Math.floor(k);if(shx(kc))continue;for(let q=kc-rx;q<=kc+rx;q++)bul[q]=Math.max(bul[q],Math.round(ry*Math.sqrt(Math.max(0,1-((q-kc)/rx)*((q-kc)/rx)))))}
 for(let c=1;c<N-1;c++){const hc=Math.max(8,9+Math.round(1.5*Math.sin(c/9.1+l)+Math.sin(c/23+2*l)+.7*Math.sin(c/3.7)));cr[c]=Math.max(gt[c]-hc-bul[c],cm(c))}
 for(const s of SHAFT[l-1]||[])for(let c=s-1;c<=s+17;c++)cr[c]=Tp;
 for(let c=1186;c<N-1;c++){if(c>=1198)cr[c]=cm(c)+Math.round(1.5+1.5*Math.sin(c/6));else cr[c]=Math.max(cr[c],F-13)}
 for(let it=0;it<2;it++){for(let c=2;c<N-1;c++)if(cr[c]!=Tp)cr[c]=Math.max(cr[c],cr[c-1]-2);for(let c=N-3;c>0;c--)if(cr[c]!=Tp)cr[c]=Math.max(cr[c],cr[c+1]-2)}
 for(let c=1;c<N-1;c++){cr[c]=Math.min(cr[c],gt[c]-6);air(c,cr[c],gt[c]-1)}
 /* 2. rede de salas-bolha em 3-4 alturas, ligadas por túneis de piso inclinado (<=45 graus) */
 const nodes=[],tun=(x0,f0,x1,f1,amp,h,ph,pr)=>{const n=x1-x0;if(n<=0)return;for(let x=x0;x<=x1;x++){const t=(x-x0)/n,sm=t*t*(3-2*t);let f=Math.round(f0+(f1-f0)*sm+amp*Math.sin(Math.PI*t*(1+(ph|0))));
   const hh=h+Math.round(.9*Math.sin(x/4.3+ph)),r0=Math.max(cm(x),f-hh);if(pr)air(x,r0,Math.min(f-1,gt[x]-1));else air(x,r0,f-1)}},
  room=(cx,rx,fN,H,dp,seed)=>{for(let x=cx-rx;x<=cx+rx;x++){const d=Math.abs(x-cx)/rx,fl=fN+Math.round(dp*(1-d*d)),dome=Math.round(H*Math.pow(Math.max(0,1-Math.pow(d,2.4)),1/2.4)+1.3*Math.sin(x/3+seed)*(1-d));
    const top=Math.min(fl-5,Math.max(cm(x),fl-Math.max(5,dome)));air(x,top,fl-1)}};
 /* a cadeia de salas alterna entre "acima" e "abaixo" do túnel principal (que sobe e desce em terraços), então os caminhos se cruzam */
 const opt=(cx,rx,H,dp,side)=>{let gmn=1e9,gmx=0;for(let q=cx-rx-2;q<=cx+rx+2;q+=2){gmn=Math.min(gmn,gt[Math.max(1,Math.min(N-2,q))]);gmx=Math.max(gmx,gt[Math.max(1,Math.min(N-2,q))])}
  const cmx=Math.max(cm(cx-rx),cm(cx+rx),cm(cx));if(side==0)return{lo:cmx+H+dp+1,hi:gmn-17-dp};return{lo:gmx+3+H,hi:F+1-dp}};
 let cx=34+Math.floor(rn(3,3)*20),f=F-8,k=0,side=1,prev=null;
 while(cx<1165){const rx=l==1?5+Math.floor(rn(cx,31)*6):6+Math.floor(rn(cx,31)*12),dp=Math.floor(rn(cx,33)*(l==1?2:4));let H=l==1?5+Math.floor(rn(cx,32)*4):6+Math.floor(rn(cx,32)*7),done=false;
  const g0=prev?(rn(cx,35)<.2?28+Math.floor(rn(cx,36)*12):8+Math.floor(rn(cx,37)*14)):0;
  for(let at=0;at<9&&!done;at++){const cc=prev?prev.cx+prev.rx+g0+rx+at*7:cx;if(cc+rx>1170)break;
   if([...(SHAFT[l-1]||[]),...(SHAFT[l]||[])].some(s=>cc+rx>s-6&&cc-rx<s+23))continue;
   const g=prev?cc-rx-(prev.cx+prev.rx):99;
   for(const sd of(rn(cc,39)<.4?[1-side,side]:[side,1-side])){let Hh=H;let o=opt(cc,rx,Hh,dp,sd);while(o.hi<o.lo&&Hh>5){Hh--;o=opt(cc,rx,Hh,dp,sd)}if(o.hi<o.lo)continue;
    const w=prev?Math.floor(g*.62):99,a0=Math.max(o.lo,prev?prev.f-w:o.lo),a1=Math.min(o.hi,prev?prev.f+w:o.hi);if(a0>a1)continue;
    const fN=cl(prev?prev.f+Math.round((rn(cc,40)-.5)*2*w):f,a0,a1);const nd={cx:cc,rx,f:fN,H:Hh,dp,i:k++};nodes.push(nd);room(cc,rx,fN,Hh,dp,nd.i);prev=nd;side=sd;done=true;cx=cc+rx+4;break}}
  if(!done){cx+=prev?10:20;if(prev&&cx-prev.cx>120)prev=null}}
 /* túneis da cadeia (de uma sala à seguinte) */
 for(let i=0;i+1<nodes.length;i++){const a=nodes[i],b=nodes[i+1];if(a.pseudo)break;let x0=a.cx+a.rx,x1=b.cx-b.rx;if(x1-x0<2)continue;
  const dyy=Math.abs(b.f-a.f);if(dyy>(x1-x0)*.66+1)b.f=a.f+Math.sign(b.f-a.f)*Math.floor((x1-x0)*.6);
  tun(x0,a.f,x1,b.f,Math.min(2,Math.floor((x1-x0)/11)),5,i,1)}
 /* laços: túnel direto entre salas separadas por 2-3 posições da cadeia (traçado com curva própria) */
 for(let i=0;i+3<nodes.length&&!nodes[0].pseudo;i+=1+Math.floor(rn(i,41)*2)){const a=nodes[i],b=nodes[i+2+Math.floor(rn(i,42)*2)];if(!b)continue;const x0=a.cx+a.rx-3,x1=b.cx-b.rx+3,dy=Math.abs(b.f-a.f);if(x1-x0<2*dy+10||rn(i,43)<.12)continue;
  tun(x0,a.f+1,x1,b.f+1,Math.min(4,Math.floor((x1-x0)/14)),5,i+1,1)}
 /* poços (chaminés) de 7 blocos com plataformas escalonadas a cada 3 blocos, ligando uma sala ao túnel principal */
 const chim=(x)=>{let fm=1e9,gb=0,ok=true;for(let c=x;c<=x+6;c++){if(shx(c))ok=false;fm=Math.min(fm,m[1]*0+0);}if(!ok)return false;
  let top=1e9;for(let c=x;c<=x+6;c++){let r=cm(c);while(r<F&&m[r*N+c]==0)r++;top=Math.min(top,r)} /* primeiro bloco sólido da coluna (piso da sala) */
  let tf=0;for(let c=x;c<=x+6;c++){let r=cm(c)+1;while(r<F&&m[r*N+c]==0)r++;tf=Math.max(tf,r);if(m[r*N+c]!=1)return false}
  let gb2=0;for(let c=x;c<=x+6;c++)gb2=Math.max(gb2,gt[c]);if(gb2-tf<12)return false;
  for(let c=x;c<=x+6;c++)air(c,tf-1,gt[c]-1);let j=0;for(let p=gb2-3;p>tf+2;p-=3,j++)for(let q=0;q<4;q++)put(j%2?x+3+q:x+q,p);return true};
 /* ligações da rede com a espinha: túnel que desce/sobe até o piso gt */
 const lig=(n)=>{for(const sg of[1,-1]){const x0=sg>0?n.cx+n.rx:n.cx-n.rx;for(let dx=8;dx<70;dx+=2){const xs=x0+sg*dx;if(xs<8||xs>1180||shx(xs))continue;const dy=Math.abs(gt[xs]-n.f);if(dy*2+4>dx)continue;
   if(sg>0)tun(x0,n.f,xs,gt[xs],Math.min(2,Math.floor(dx/12)),5,n.i);else tun(xs,gt[xs],x0,n.f,Math.min(2,Math.floor(dx/12)),5,n.i);return true}}return false};
 if(!nodes[0]||!nodes[0].pseudo)nodes.forEach((n,i)=>{const okL=lig(n);if(!okL){const okC=n.rx>=8&&chim(n.cx-3);if(typeof DBGN!='undefined')console.log('lig falhou',l,n.cx,n.f,gt[n.cx],okC)};if(i%2==1&&n.rx>=7)chim(n.cx-3+Math.floor(rn(i,71)*5)-2);});
 /* becos sem saída com baú: sala pequena ao lado de uma sala da cadeia */
 let nb=0;for(const a of nodes){if(!a.pseudo&&a.i%3!=1||rn(a.cx,51)<.2)continue;const sg=rn(a.cx,52)<.5?1:-1,g=10+Math.floor(rn(a.cx,53)*8),rxL=5+Math.floor(rn(a.cx,54)*3),cxL=a.cx+sg*(a.rx+g+rxL);if(cxL<20||cxL>1170||shx(cxL-rxL)||shx(cxL+rxL))continue;
  const HL=6+Math.floor(rn(a.cx,55)*3),lo=Math.max(cm(cxL-rxL),cm(cxL+rxL),cm(cxL))+HL+3,fL=cl(a.f+(a.pseudo?-1:(rn(a.cx,56)<.5?-1:1))*Math.floor(g/(a.pseudo?2:3)),lo,F-6);
  room(cxL,rxL,fL,HL,2,a.i);const xa=sg>0?a.cx+a.rx:a.cx-a.rx,xb=sg>0?cxL-rxL:cxL+rxL;if(sg>0)tun(xa,a.f,xb,fL,0,5,2,1);else tun(xb,fL,xa,a.f,0,5,2,1);
  {let yy=fL-2;while(yy<F+2&&m[(yy+1)*N+cxL]==0)yy++;L.chests.push({x:cxL*T,y:(yy+1)*T,t:0,rico:1})}nb++}
 /* 3. paredes mais orgânicas: remove espinhos de 1 bloco (autômato leve) fora dos poços e da arena */
 for(let r=Tp+2;r<F+1;r++)for(let c=2;c<1184;c++){if(m[r*N+c]!=1||shx(c))continue;let a=0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++)if((i||j)&&m[(r+j)*N+c+i]==0)a++;if(a>=7){m[r*N+c]=0;inn[r*N+c]=1}}
 /* estalactites em forma de lente penduradas do teto da espinha */
 for(let c=10;c<1182;c+=3+Math.floor(rn(c,21)*6)){if(shx(c)||shx(c+4))continue;const w=3+Math.floor(rn(c,22)*4),len0=2+Math.floor(rn(c,23)*3);
  for(let q=0;q<w;q++){const x=c+q;if(x>=1186)continue;if(m[(cr[x]+1)*N+x]!=0||m[(cr[x]-1)*N+x]!=1)continue;const ln=Math.min(Math.round(len0*Math.sin(Math.PI*(q+.5)/w)+.4),gt[x]-cr[x]-8);for(let kk=0;kk<ln;kk++){m[(cr[x]+kk)*N+x]=1;inn[(cr[x]+kk)*N+x]=0}}}
}
function islands(L,gt){
 const m=L.m,F=FL[0],N=MW,rn=(a,b)=>(((a*2654435761)^(b*40503+5))>>>0)%1000/1000,put=(c,r)=>{if(c>0&&c<N-1&&r>0&&r<MH-1)m[r*N+c]=1},
  prot=[...(SHAFT[0]||[]).map(s=>[s-8,s+26]),...[...ALT,...SHOPS].filter(a=>a.l==0).map(a=>[a.c-9,a.c+9])],isl=[];
 let c=1;while(c<1150){let end=Math.min(1150,c+(c<90?60:42)+Math.floor(rn(c,1)*70));for(let it=0;it<3;it++)for(const w of prot)if(end>w[0]-4&&end<w[1]+4)end=w[1]+6;
  isl.push([c,Math.min(end,1150)]);c=end+5+Math.floor(rn(c,2)*5)}
 isl.push([c<1150?1150:c,N-2]);
 const thk=new Array(N).fill(0);
 for(const[a,b]of isl){const mid=(a+b)/2,hw=Math.max(1,(b-a)/2),big=a>=1150;for(let q=a;q<=b;q++){const d=(q-mid)/hw;thk[q]=big?4:2+Math.round(7*Math.sqrt(Math.max(0,1-d*d))+1.3*Math.sin(q*.8+a))}}
 for(let q=1;q<N-1;q++){gt[q]=gt[q];for(let r=gt[q];r<=F+12;r++)if(r>=0)m[r*N+q]=0;if(thk[q]>0)for(let r=gt[q];r<gt[q]+Math.max(2,thk[q]);r++)m[r*N+q]=1}
 /* pontes de nuvens nos vãos + conjuntos de plataformas altas com baú */
 for(let i=0;i+1<isl.length;i++){const g0=isl[i][1]+1,g1=isl[i+1][0]-1,w=g1-g0+1;if(w<=0)continue;
  for(let k=0;k<(w>8?2:1);k++){const cx=g0+Math.round(w*(k+1)/((w>8?2:1)+1))-1,pr=F-Math.round(rn(cx,3)*2);for(let q=cx-1;q<=cx+1;q++){put(q,pr);put(q,pr+1)}put(cx-2,pr+1);put(cx+2,pr+1)}
  for(let q=g0;q<=g1;q++)gt[q]=F+1+(q&1)}
 for(const[a,b]of isl)if(b-a>=84&&a<1150){const x=a+Math.floor((b-a)*(.3+.4*rn(a,6))),r0=gt[x]-1;if(prot.some(w=>x>w[0]-12&&x<w[1]+12))continue;
  for(let q=0;q<4;q++){put(x+q,r0-3);put(x+q,r0-2)}for(let q=0;q<4;q++)put(x+5+q,r0-7);for(let q=0;q<9;q++){put(x+11+q,r0-11);if(q>1&&q<7)put(x+11+q,r0-10)}
  L.chests.push({x:(x+14)*T,y:(r0-11)*T,t:0,rico:1})}
}
class Level{
 constructor(){
  const m=this.m=new Uint8Array(MW*MH),R=(x,y,w,h,v)=>{for(let j=Math.max(0,y);j<Math.min(MH,y+h);j++)for(let i=Math.max(0,x);i<Math.min(MW,x+w);i++)m[j*MW+i]=v};this.R=R;
  this.top=[];this.chests=[];this.castles=[];this.spots=[];this.gt=[[],[],[],[],[]];this.halls=[];this.feat=[];this.inn=new Uint8Array(MW*MH);
  const near=(l,c,d)=>[...ALT,...SHOPS].some(k=>k.l==l&&Math.abs(c-k.c)<d),cz=c=>CASTLES.some(x=>c>x-3&&c<x+CW+3),arena=(l,c)=>(l!=2)&&c>1195||(l==2&&c>=1322),
   fixo=(l,c)=>c<4||c>MW-9||sh(l,c)||near(l,c,6)||arena(l,c)||(l==2&&(c<42||cz(c))),
   H=(a,b)=>(((a*2654435761)^(b*40503))>>>0)%1000/1000,
   KINDS=[['vale','pico','mesa','pico'],['mesa','pico','mesa','vale'],['mont','mesa','vale','mont'],['pico','mesa','vale'],['pico','mesa','pico','vale']];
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
   if(l==1||l>=3){const hm=l==1?12:18;for(let c=0;c<MW;c++){const u=.5+.5*(.6*Math.sin(c/53+l*2.1)+.4*Math.sin(c/23+l)),ST=3;h[c]=Math.round(u*hm/ST)*ST;if(H(c,l+90)<.04)h[c]=Math.max(0,h[c]-3)}ext.length=0;tun.length=0;this.feat=this.feat.filter(q=>q.l!=l)}
   for(let c=0;c<MW;c++)if(fixo(l,c)){h[c]=0;pin[c]=true}
   /* suavização: no máximo 1 bloco de subida a cada 2 colunas, para dar para escalar pulando */
   for(let it=0;it<10;it++){for(let c=2;c<MW;c++)if(!pin[c])h[c]=Math.min(h[c],h[c-2]+1);for(let c=MW-3;c>=0;c--)if(!pin[c])h[c]=Math.min(h[c],h[c+2]+1)}
   /* inclinação máxima de 1 bloco por coluna (cada degrau vira uma rampa de 45 graus); colunas fixas ficam planas */
   for(let it=0;it<4;it++){for(let c=1;c<MW;c++)if(!fixo(l,c))h[c]=Math.min(h[c],h[c-1]+1);for(let c=MW-2;c>=0;c--)if(!fixo(l,c))h[c]=Math.min(h[c],h[c+1]+1);
    for(let c=1;c<MW;c++)if(!fixo(l,c))h[c]=Math.max(h[c],h[c-1]-1);for(let c=MW-2;c>=0;c--)if(!fixo(l,c))h[c]=Math.max(h[c],h[c+1]-1)}
   for(let c=0;c<MW;c++){gt[c]=F-h[c];R(c,gt[c],1,F+4-gt[c],1)}
   const orgn=l==0||l==1||l>=3;
   if(l==0)islands(this,gt);else if(orgn)caveGen(this,l,gt);
   /* rampas: cada degrau de 1 bloco entre colunas vizinhas vira uma diagonal na coluna mais baixa */
   if(!orgn)for(let c=0;c<MW-1;c++){if(gt[c]-gt[c+1]==1)m[(gt[c]-1)*MW+c]=7;else if(gt[c+1]-gt[c]==1)m[(gt[c+1]-1)*MW+c+1]=8}
   for(const s of SHAFT[l]||[])R(s,F,16,4,0); /* poços para o nível de baixo */
   if(l>0)for(const x0 of SHAFT[l-1]){const st=l<3?5:3,n=l<3?7:11;for(let k=1;k<=n;k++)R(x0+(k%2?0:9),F-st*k,7,1,1);R(x0+9,F-st*n,7,1,1)} /* degraus até o nível de cima: 5 blocos (pulo duplo) até as montanhas e nuvens, 3 nos demais; o degrau do topo existe dos dois lados e serve de ponte sobre o poço */
   /* túneis e câmaras dentro das montanhas (corredor de 3 blocos de altura, piso no nível do chão) */
   for(const t of tun){for(let c=t.c0;c<t.c1;c++)R(c,F-3,1,3,0);let s0=-1;
    for(let c=t.c0;c<=t.c1;c++){const teto=c<t.c1&&h[c]>=4;if(teto&&s0<0)s0=c;if(!teto&&s0>=0){this.halls.push([s0,c,F-3,F]);for(let q=s0;q<c;q++)m[F*MW+q]=6;s0=-1}}
    if(t.hp>=10){R(t.cx-2,F-6,5,6,0);this.halls.push([t.cx-2,t.cx+3,F-6,F]);for(let q=t.cx-2;q<t.cx+3;q++)m[F*MW+q]=6;ext.push({x:t.cx*T,y:F*T});this.feat.push({l,kind:'tunel',c:t.c0,w:t.c1-t.c0,hp:t.hp})}}
   /* baús: posições regulares em trechos planos, mais os das mesas e câmaras */
   const plano=q=>gt[q-1]==gt[q]&&gt[q]==gt[q+1]&&gt[q+1]==gt[q+2],cc=[];
   for(let c=60+l*13;c<MW-20;c+=(l==2?97:260)){let ok=-1;for(let d=0;d<24&&ok<0;d++)for(const sg of[1,-1]){const q=c+sg*d;if(q>6&&q<MW-20&&!sh(l,q)&&!near(l,q,6)&&!(l==2&&cz(q))&&!arena(l,q)&&plano(q)){ok=q;break}}if(ok>=0)cc.push(ok)}
   for(const q of cc)this.chests.push({x:q*T,y:gt[q]*T,t:0});
   for(const e of ext)this.chests.push({x:e.x,y:e.y,t:0,rico:1});
   const ocup=cc.concat(ext.map(e=>Math.floor(e.x/T)));
   if(l==99)for(let c=63;c<MW-10;c+=11)if([-2,-1,0,1,2,3].every(q=>gt[c+q]==gt[c])&&!near(l,c,6)&&!sh(l,c)&&!arena(l,c)&&!ocup.some(q=>Math.abs(q-c)<4))R(c,gt[c]-3,2,3,1);
   /* estalactites no teto das cavernas */
   if(l==99)for(let c=8;c<MW-8;c++)if(!sh(l,c)&&!near(l,c,8)&&!arena(l,c)){const k=Math.round(1.3+1.2*Math.sin(c/7+l)+.9*Math.sin(c/3.1+l*2)+(H(c,l+3)-.5));if(k>0)R(c,FL[l-1]+4,1,Math.min(3,k),1)} /* teto irregular das cavernas */
   if(l==2)for(const c of CASTLES){const t=gt[c];R(c,t-3,CW,3,0);R(c,t-6,CW,2,4);R(c,t-10,2,4,4);R(c+CW-2,t-10,2,4,4);R(c+3,t-9,CW-6,3,4);R(c,t-11,1,1,4);R(c+CW-1,t-11,1,1,4);this.halls.push([c,c+CW,t-4,t]);for(let q=c;q<c+CW;q++)m[t*MW+q]=6} /* castelo com salão de passagem: 4 blocos de altura livres e as duas pontas abertas */
  }
  /* rampas globais: degrau de 1 bloco no piso vira diagonal (cavernas e ilhas) */
  for(let l=0;l<5;l++)if(l==0||l==1||l>=3)for(let r=36*l+1;r<Math.min(MH-1,36*l+36);r++)for(let c=1;c<MW-2;c++){const i=r*MW+c;if(m[i]||m[i-MW]||!m[i+MW]||m[i+MW]>6)continue;
   if(m[i+1]==1&&!m[i+1-MW]&&m[i-1+MW]!=7&&!(m[i-1]==1))m[i]=7;else if(c>1&&m[i-1]==1&&!m[i-1-MW]&&!(m[i+1]==1))m[i]=8}
  for(const o of[...ALT,...SHOPS])R(o.c-1,o.r-6,6,6,0); /* espaço livre em altares e lojas */
  R(8,FL[2]-11,15,11,0); /* área livre no ponto de entrada do jogador */
  for(const q of this.chests)R(Math.floor(q.x/T)-1,q.y/T-3,4,3,0);
  R(0,0,MW,1,1);R(0,0,1,MH,1);R(MW-1,0,1,MH,1);
  {const F=FL[2];R(1322,F-32,2,32,1);R(1322,F-33,78,1,1);R(1324,F-32,74,1,0);}
  R(7,FL[2]-12,1,12,5); /* portão das 3 almas, no início */
  if(typeof bfsWorld=='function'){const B=bfsWorld(this,12,FL[2]-1,1),seen=new Uint8Array(MW*MH);
   for(const l of[1,3,4])for(let r0=36*l+1;r0<36*l+36;r0++)for(let c0=1;c0<MW-1;c0++){const k0=r0*MW+c0;if(seen[k0]||m[k0]!=0&&m[k0]<7||!this.inn[k0])continue;
    const comp=[k0],st=[k0];seen[k0]=1;let hit=false;while(st.length){const k=st.pop(),c=k%MW,r=(k-c)/MW;if(B.at(c,r))hit=true;for(const d of[1,-1,MW,-MW]){const j=k+d;if(j<MW*(36*l)||j>=MW*(36*l+36)||seen[j])continue;const t=m[j];if(t==0||t>=7){seen[j]=1;comp.push(j);st.push(j)}}}
    if(!hit)for(const j of comp){m[j]=1;this.inn[j]=0}}
   /* ar "inútil": mais de 13 blocos acima de qualquer chão alcançável (vazios altos demais) vira rocha */
   for(const l of[1,3,4]){const ra=r=>B.at;const R0=36*l+1,R1=36*l+36,col=[];for(let c=0;c<MW;c++){col[c]=[];for(let r=R0;r<R1;r++)if(this.m[r*MW+c]==0&&B.at(c,r))col[c].push(r)}
    for(let c=2;c<1180;c++)for(let r=R0;r<R1;r++){const k=r*MW+c;if(m[k]!=0&&m[k]<7||!this.inn[k]&&m[k]<7)continue;if(m[k]==0&&!this.inn[k])continue;let ok=false;for(let c2=c-7;c2<=c+7&&!ok;c2++){const a=col[c2];if(a)for(const r2 of a)if(r2>=r-1&&r2<=r+13){ok=true;break}}
     if(!ok){m[k]=1;this.inn[k]=0}}}
  }
  if(typeof bfsWorld=='function'){const B=bfsWorld(this,12,FL[2]-1,1);this.chests=this.chests.filter(q=>B.at(Math.floor(q.x/T),q.y/T-1))} /* sem baús inalcançáveis */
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
    if(this.inn[r*MW+c]&&zoneY(y)!=2){const zz=zoneY(y);g.fillStyle=zz==1?'#232838':zz==3?'#0c0a14':zz==4?'#1a0a10':'#2a3550';g.fillRect(x,y,T,T);if((c*7+r*5)%9==0){g.fillStyle='rgba(255,255,255,.04)';g.fillRect(x+6,y+6,9,9)}}else if(zoneY(y)>2){g.fillStyle='#0c0a14';g.fillRect(x,y,T,T);if((c*5+r*3)%7==0){g.fillStyle='rgba(255,255,255,.04)';g.fillRect(x+4,y+4,10,10)}}if(!(typeof TIL!='undefined'&&typeof document.createElement=='function')&&this.at(c,r+1)>0){g.fillStyle=PAL[zoneY(y)][0];if(this.at(c-1,r)>0){g.beginPath();g.moveTo(x,y+T);g.lineTo(x+11,y+T);g.arc(x+11,y+T-11,11,Math.PI/2,Math.PI);g.fill()}if(this.at(c+1,r)>0){g.beginPath();g.moveTo(x+T,y+T);g.lineTo(x+T-11,y+T);g.arc(x+T-11,y+T-11,11,Math.PI/2,0,true);g.fill()}}continue}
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

/* minimapa: amostra o mapa real (sólido x ar x cavidade) numa imagem w x h, em cache */
Level.prototype.miniMap=function(w,h){if(typeof document.createElement!='function')return null;
 if(this._mm&&this._mm.width==w&&this._mm.height==h)return this._mm;
 const cv=this._mm=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d'),bx=MW/w,by=MH/h;
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){let sol=0,cav=0,n=0;for(let r=Math.floor(py*by);r<Math.floor((py+1)*by);r++)for(let c=Math.floor(px*bx);c<Math.floor((px+1)*bx);c++){n++;const t=this.m[r*MW+c];if(t>0&&t<7)sol++;else if(this.inn[r*MW+c])cav++}
  const z=cl(Math.floor((py+.5)*by/36),0,4);if(sol/n>=.4){q.fillStyle=PAL[z][0];q.fillRect(px,py,1,1)}else if(cav>0){q.fillStyle='rgba(255,255,255,.12)';q.fillRect(px,py,1,1)}}
 return cv};
