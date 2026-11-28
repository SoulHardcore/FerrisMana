const C=document.getElementById('c'),g=C.getContext('2d'),ov=document.getElementById('ov');
const VW=960,VH=576,T=32,MW=420,MH=36;
const rnd=(a,b)=>a+Math.random()*(b-a),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const K={},P={};let MX=720,MY=288,MOUSE=0;
const down=(...c)=>c.some(k=>K[k])?1:0, hit=(...c)=>{let r=0;for(const k of c)if(P[k]){r=1;P[k]=0}return r};
addEventListener('keydown',e=>{if(!K[e.code])P[e.code]=1;K[e.code]=1;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code))e.preventDefault();
 if(e.code=='KeyP'||e.code=='Escape'){if(st=='play')show('pause');else if(st=='pause'||st=='shop')resume()}});
addEventListener('keyup',e=>K[e.code]=0);
addEventListener('blur',()=>{if(st=='play')show('pause')});
const mm=e=>{const r=C.getBoundingClientRect();MX=(e.clientX-r.left)*VW/r.width;MY=(e.clientY-r.top)*VH/r.height;MOUSE=1};C.addEventListener('mousemove',mm);C.addEventListener('mousedown',e=>{mm(e);e.preventDefault();P['m'+e.button]=1});
C.addEventListener('contextmenu',e=>e.preventDefault());
const ovl=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const isS=t=>t=='#'||t=='B'||t=='F';
let LV,PL,EN,PR,PA,FT,SH=0,HS=0,cx=0,cy=0,tm=0,st='title',winT=0,zone=0,banner=0,boss=null;
const ZN=['Entrada da Forja','Cavernas de Cristal','Ruínas Violeta','Minas Geladas','Salão do Guardião'];
const PAL=[['#5a4030','#4f9a3f'],['#2d4a6b','#5a8fc0'],['#4a2d6b','#8a5ac0'],['#2b5a6b','#9fe0f0'],['#5a1f2d','#c04a5a']];
const BGP=[['#3a78b8','#a8d4ee','#ffe08a','#3a6a4a'],['#0c2236','#050b14','#5ec8ff','#08182a'],['#2a1040','#0c0516','#d27bff','#1a0a2a'],['#0e3040','#04141c','#bff4ff','#0a2230'],['#3a0f1a','#14040a','#ff4a6a','#2a0a12']];
const WK=['sword','spear','axe'],MK=['fire','ice','heal'];
const ALT=[[25,'heal'],[70,'dj'],[130,'spear'],[190,'fire'],[245,'dash'],[300,'ice'],[355,'axe']];
const SHP=[[8,'F'],[48,'H'],[110,'F'],[160,'M'],[222,'H'],[270,'F'],[330,'M'],[378,'H']].map(a=>({c:a[0],k:a[1]}));
const AC={heal:'#7dff9a',dj:'#bfe8ff',spear:'#e8f0ff',fire:'#ff7a2a',dash:'#9bd6ff',ice:'#8ee8ff',axe:'#ffd24a'};
const AI={heal:['Magia de Cura','L usa a magia · R troca de magia'],dj:['Pulo Duplo','Aperte pulo de novo no ar'],spear:['Lança','Tecla 2 · K arremessa'],fire:['Magia de Fogo','Rompe selos de fogo'],dash:['Esquiva','Shift'],ice:['Magia de Gelo','Estilhaços que desaceleram'],axe:['Machado','Tecla 3 · quebra paredes marrons']};
const NM={F:'Ferreiro',M:'Mago',H:'Curandeiro'};
let TIP='',TT=0,MS={t:0},NS=null;const CH=[],PLT=[],TP=[];
const zoneAt=x=>Math.min(4,Math.floor(x/T/84));

/* ---------- Partículas e textos ---------- */
class Particle{constructor(x,y,vx,vy,l,c,s,gr=.1){Object.assign(this,{x,y,vx,vy,l,m:l,c,s,gr})}
 update(){this.x+=this.vx;this.y+=this.vy;this.vy+=this.gr;this.l--}
 draw(){g.globalAlpha=Math.max(0,this.l/this.m);g.fillStyle=this.c;g.fillRect(this.x-this.s/2,this.y-this.s/2,this.s,this.s);g.globalAlpha=1}}
const burst=(x,y,n,col,sp=3,l=30,s=4,gr=.1)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(.3,1)*sp;PA.push(new Particle(x,y,Math.cos(a)*v,Math.sin(a)*v,l*rnd(.6,1),Array.isArray(col)?col[i%col.length]:col,rnd(2,s),gr))}};
class Float{constructor(x,y,t,c){Object.assign(this,{x,y,t,c,l:50})}
 update(){this.y-=.8;this.l--}
 draw(){g.globalAlpha=Math.min(1,this.l/20);g.fillStyle=this.c;g.strokeStyle='#000';g.lineWidth=3;g.font='bold 16px Georgia';g.textAlign='center';g.strokeText(this.t,this.x,this.y);g.fillText(this.t,this.x,this.y);g.globalAlpha=1}}
const shake=n=>SH=Math.max(SH,n);

/* ---------- Level ---------- */
class Level{
 constructor(){this.m=[];for(let r=0;r<MH;r++)this.m.push(Array(MW).fill('.'));
  const R=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)this.m[j][i]=c};
  R(0,0,MW,1,'#');R(0,34,MW,2,'#');R(0,0,1,MH,'#');R(MW-1,0,1,MH,'#');
  const sp=[...ALT.map(a=>a[0]),...SHP.map(s=>s.c),82,200,385],RS=[];
  for(let c=0;c<MW;c++){const d=Math.min(...sp.map(q=>Math.abs(c-q)));const h=c<12||c>386?0:Math.round(Math.max(0,3*Math.sin(c/7)+2*Math.sin(c/17+1)+1.5*Math.sin(c/41)+1)*cl((d-3)/8,0,1));RS[c]=Math.min(h,7)}
  for(let c=1;c<MW;c++)RS[c]=Math.min(RS[c],RS[c-1]+1);for(let c=MW-2;c>=0;c--)RS[c]=Math.min(RS[c],RS[c+1]+1);
  for(let c=0;c<MW;c++){TP[c]=34-RS[c];R(c,TP[c],1,36-TP[c],'#');const z=zoneAt(c*T);if(z==1||z==3)R(c,1,1,4+Math.round(2*Math.sin(c/6)+1.5*Math.sin(c/13)+(z==3?2:0)),'#')}
  R(82,28,2,6,'#');R(200,1,2,33,'F');R(385,1,2,33,'B');this.R=R;
  CH.length=0;PLT.length=0;for(let k=0;k<10;k++)for(let c=6+(k*5)%14;c<MW-8;c+=14)if(![82,200,385].some(q=>Math.abs(c-q)<14)){if(this.m[31-3*k][c]!='.'||this.m[31-3*k][c+3]!='.')continue;R(c,31-3*k,4,1,'=');PLT.push([c,31-3*k]);if(k>2&&(c*k)%3==0)CH.push({x:(c+1)*T,y:(31-3*k)*T,t:0})}
  R(30,32,2,2,'#');R(150,32,2,2,'#')}
 at(c,r){if(c<0||c>=MW)return'#';if(r<0||r>=MH)return'.';return this.m[r][c]}
 solid(c,r){return isS(this.at(c,r))}
 breakRect(b,kind){const want=kind=='axe'?'B':'F';let found=0;
  for(let r=Math.floor(b.y/T);r<=Math.floor((b.y+b.h)/T);r++)for(let c=Math.floor(b.x/T);c<=Math.floor((b.x+b.w)/T);c++)if(this.at(c,r)==want&&!found){
   found=1;const s=[[c,r]];while(s.length){const[a,d]=s.pop();if(this.at(a,d)!=want)continue;this.m[d][a]='.';
    burst(a*T+16,d*T+16,3,want=='B'?['#8a6a4a','#5a4030']:['#ff7a2a','#ffcc55'],3,35,6,.25);s.push([a+1,d],[a-1,d],[a,d+1],[a,d-1])}
   shake(8);HS=4;const t=new Float(c*T+16,r*T,want=='B'?'Caminho aberto!':'Selo rompido!','#ffd36b');t.l=90;FT.push(t)}}
 draw(){
  const pal=[['#4a3a35','#6e564c'],['#2d4a6b','#5a8fc0'],['#4a2d6b','#8a5ac0']][zone];
  const c0=Math.floor(cx/T),c1=c0+Math.ceil(VW/T)+1;
  for(let r=0;r<MH;r++)for(let c=c0;c<=c1&&c<MW;c++){const t=this.m[r][c],x=c*T,y=r*T;if(t=='.')continue;
   if(t=='#'){const z=zoneAt(x);const p=PAL[z];
    const h=(c*7+r*13)%5;g.fillStyle=p[0];g.fillRect(x,y,T,T);g.fillStyle='rgba(255,255,255,'+(.03+h*.012)+')';g.fillRect(x+2,y+2,T/2-3,T/2-3);g.fillRect(x+T/2+1,y+T/2+1,T/2-3,T/2-3);g.fillStyle='rgba(0,0,0,.3)';g.fillRect(x,y+T-2,T,2);g.fillRect(x+T-2,y,2,T);if(h==0){g.fillStyle=p[1];g.globalAlpha=.45;g.fillRect(x+8,y+10,4,10);g.globalAlpha=1}if(isS(this.at(c,r-1))&&isS(this.at(c,r-2))){g.fillStyle='rgba(0,0,10,.22)';g.fillRect(x,y,T,T)}
    if(!isS(this.at(c,r-1))){g.fillStyle=p[1];g.fillRect(x,y,T,5);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(x,y,T,2);if(h%2){g.fillStyle=p[1];g.fillRect(x+4,y+5,3,4);g.fillRect(x+20,y+5,4,6)}}}
   else if(t=='='){g.fillStyle='#7a5a3a';g.fillRect(x,y,T,9);g.fillStyle='#a98250';g.fillRect(x,y,T,3);g.fillStyle='#3a2a1a';g.fillRect(x+4,y+9,4,5);g.fillRect(x+T-8,y+9,4,5)}
   else if(t=='B'){g.fillStyle='#6b4a30';g.fillRect(x,y,T,T);g.strokeStyle='#2b1a0e';g.lineWidth=2;g.beginPath();g.moveTo(x+4,y+2);g.lineTo(x+16,y+14);g.lineTo(x+10,y+30);g.moveTo(x+16,y+14);g.lineTo(x+30,y+20);g.stroke();g.lineWidth=1}
   else{g.fillStyle='#2a1420';g.fillRect(x,y,T,T);g.strokeStyle='rgba(255,120,40,'+(.6+.3*Math.sin(tm/15+r))+')';g.lineWidth=2;g.beginPath();g.moveTo(x+6,y);g.lineTo(x+14,y+16);g.lineTo(x+8,y+T);g.moveTo(x+14,y+16);g.lineTo(x+T,y+10);g.stroke();g.lineWidth=1}}}
}

/* ---------- Física ---------- */
function moveBody(b){
 const d=b.vx;b.x+=b.vx;b.wall=0;if(b.onG&&d){const fc=Math.floor((d>0?b.x+b.w:b.x)/T),fr=Math.floor((b.y+b.h-1)/T);if(LV.solid(fc,fr)&&!LV.solid(fc,fr-1)&&!LV.solid(fc,fr-2)&&!LV.solid(fc,fr-3))b.y=fr*T-b.h}
 let c0=Math.floor(b.x/T),c1=Math.floor((b.x+b.w-.01)/T),r0=Math.floor(b.y/T),r1=Math.floor((b.y+b.h-.01)/T);
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(LV.solid(c,r)){if(d>0)b.x=c*T-b.w;else if(d<0)b.x=(c+1)*T;b.wall=1}
 const py=b.y;b.y+=b.vy;b.onG=0;
 c0=Math.floor(b.x/T);c1=Math.floor((b.x+b.w-.01)/T);r0=Math.floor(b.y/T);r1=Math.floor((b.y+b.h-.01)/T);
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const t=LV.at(c,r);
  if(isS(t)||(t=='='&&b.vy>0&&py+b.h<=r*T+1)){if(b.vy>0){b.y=r*T-b.h;b.onG=1}else if(b.vy<0)b.y=(r+1)*T;b.vy=0}}}

/* ---------- Armas e Magias ---------- */
class Weapon{constructor(n,o){this.n=n;Object.assign(this,o)}}
const WEAPONS=[new Weapon('Espada',{dur:14,hitAt:4,reach:46,hh:44,dmg:10,kb:3}),
 new Weapon('Lança',{dur:10,hitAt:3,reach:82,hh:14,dmg:6,kb:2}),
 new Weapon('Machado',{dur:34,hitAt:15,reach:42,hh:48,dmg:28,kb:6,axe:1})];
class Magic{constructor(n,cost,col){this.n=n;this.cost=cost;this.col=col}}
const MAGICS=[new Magic('Fogo',20,'#ff7a2a'),new Magic('Gelo',15,'#8ee8ff'),new Magic('Cura',30,'#7dff9a')];
function drawWeapon(wi,ang,ext=0){g.save();g.rotate(ang);g.translate(0,-ext);
 if(wi==0){g.fillStyle='#5a3a20';g.fillRect(-2,0,4,9);g.fillStyle='#d4af37';g.fillRect(-7,-2,14,3);g.fillStyle='#dfe8f5';g.beginPath();g.moveTo(-3,-2);g.lineTo(0,-36);g.lineTo(3,-2);g.fill()}
 else if(wi==1){g.fillStyle='#7a5a3a';g.fillRect(-1.5,-44,3,62);g.fillStyle='#dfe8f5';g.beginPath();g.moveTo(-5,-44);g.lineTo(0,-62);g.lineTo(5,-44);g.fill()}
 else{g.fillStyle='#7a5a3a';g.fillRect(-2,-34,4,46);g.fillStyle='#b8c4d4';g.beginPath();g.moveTo(2,-36);g.lineTo(20,-42);g.lineTo(20,-16);g.lineTo(2,-22);g.fill();g.fillStyle='#fff';g.fillRect(18,-40,2,22)}
 g.restore()}

/* ---------- Jogador ---------- */
class Player{
 constructor(){this.reset()}
 xn(){return 30+this.lv*25}
 get dm(){return(1+.15*this.wl)*(1+.04*(this.lv-1))}
 nx(L,i){for(let k=1;k<=L.length;k++){const j=(i+k)%L.length;if(this.ab[L[j]])return j}return i}
 gain(xp,gd,x,y){this.xp+=xp;this.gold+=gd;FT.push(new Float(x,y-14,'+'+gd+' ouro · +'+xp+' xp','#ffe27a'));
  while(this.xp>=this.xn()){this.xp-=this.xn();this.lv++;this.mhp+=10;this.mmx+=5;this.hp=this.mhp;this.mp=this.mmx;FT.push(new Float(this.x+11,this.y-34,'NÍVEL '+this.lv+'!','#7dff9a'));burst(this.x+11,this.y+20,30,['#7dff9a','#ffe27a'],5,40,5,0)}}
 reset(){Object.assign(this,{x:3*T,y:32*T,w:22,h:40,vx:0,vy:0,face:1,onG:0,coy:0,jumps:0,dash:0,dcd:0,inv:0,atk:null,combo:0,comboT:0,wi:0,mi:2,gold:0,xp:0,lv:1,wl:0,ml:0,hl:0,ab:{sword:1},sp:{x:3*T,y:32*T},hp:100,mhp:100,mp:100,mmx:100,thrown:null,hurtT:0,cast:0,kb:0,kbx:0,dead:0,hint:0})}
 update(){
  const ax=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');this.an=MOUSE?Math.atan2(MY+cy-(this.y+20),MX+cx-(this.x+11)):(this.face>0?0:3.1416);if(MOUSE&&!this.dash)this.face=MX+cx>this.x+11?1:-1;
  for(const k of['inv','dcd','comboT','hurtT','cast','hint'])if(this[k]>0)this[k]--;
  if(this.mp<this.mmx)this.mp=Math.min(this.mmx,this.mp+.04);
  for(let i=0;i<3;i++)if(hit('Digit'+(i+1))&&this.ab[WK[i]])this.wi=i;
  if(hit('KeyQ'))this.wi=this.nx(WK,this.wi);
  if(hit('KeyR','KeyE','Tab'))this.mi=this.nx(MK,this.mi);
  if(hit('ShiftLeft','ShiftRight')&&this.dcd<=0&&!this.atk&&this.ab.dash){this.dash=10;this.dcd=50;this.inv=Math.max(this.inv,16);if(ax)this.face=ax;burst(this.x+11,this.y+22,10,['#9bd6ff','#fff'],3,20,5,0)}
  if(this.onG){this.coy=6;this.jumps=0}else if(this.coy>0)this.coy--;else if(this.jumps<1)this.jumps=1;
  const jd=down('Space','ArrowUp','KeyW');
  if(hit('Space','ArrowUp','KeyW')){
   if(this.coy>0){this.vy=-12.5;this.coy=0;this.jumps=1;burst(this.x+11,this.y+40,6,'#bbb',2,18,4,0)}
   else if(this.jumps<(this.ab.dj?2:1)){this.vy=-11;this.jumps=2;for(let i=0;i<14;i++){const a=i/14*6.28;PA.push(new Particle(this.x+11,this.y+40,Math.cos(a)*3,Math.sin(a)*1.2,22,'#bfe8ff',4,0))}}}
  if(!jd&&this.vy<-4&&!this.dash)this.vy*=.86;
  if(!this.atk&&this.cast<=0&&!this.dash){
   if(hit('KeyJ','m0'))this.attack();else if(hit('KeyK','m2'))this.skill();else if(hit('KeyL','KeyF','m1'))this.castMagic()}
  const sl=this.atk?(this.atk.w.axe?.25:.55):1;
  if(this.dash>0){this.dash--;this.vx=this.face*9;this.vy=0;if(this.dash%2)PA.push(new Particle(this.x+11,this.y+20,0,0,14,'rgba(150,210,255,.8)',14,0))}
  else{this.vx=ax*3.3*sl;this.vy=Math.min(14,this.vy+.62);if(ax&&!this.atk&&!MOUSE)this.face=ax}
  if(this.kb>0){this.kb--;this.vx+=this.kbx}
  if(this.atk){const a=this.atk;a.t++;if(!a.done&&a.t>=a.w.hitAt){a.done=1;this.strike(a)}if(a.t>=a.w.dur){this.atk=null;this.comboT=26}}
  moveBody(this);
  if(this.y>MH*T)this.hurt(999,0)}
 attack(){const w=WEAPONS[this.wi];if(this.thrown&&this.thrown.wi==this.wi){TIP='A arma ainda não voltou';TT=90;return}
  let dmg=w.dmg*this.dm,kb=w.kb,c=0;
  if(this.wi==0){c=this.comboT>0?(this.combo+1)%3:0;this.combo=c;if(c==2){dmg=22*this.dm;kb=11}}
  this.atk={w,t:0,dmg,kb,c,done:0}}
 strike(a){const w=a.w,px=this.x+11,py=this.y+20,dx=Math.cos(this.an),dy=Math.sin(this.an),L=w.reach+12,rd=w.axe?28:w.hh>20?24:12;const b={x:px+dx*L*.8-26,y:py+dy*L*.8-26,w:52,h:52};let n=0;
  for(const e of EN)if(!e.dead){const ex=e.x+e.w/2-px,ey=e.y+e.h/2-py,t=cl((ex*dx+ey*dy)/L,0,1);if(Math.hypot(ex-dx*L*t,ey-dy*L*t)<rd+Math.max(e.w,e.h)*.45){hurtE(e,a.dmg,dx*a.kb,w.axe?'axe':'phys');n++}}
  if(w.axe)LV.breakRect(b,'axe');
  if(n){this.mp=Math.min(this.mmx,this.mp+6);if(w.axe||a.c==2){shake(w.axe?7:5);HS=w.axe?4:3}}}
 skill(){if(this.thrown||this.wi==0)return;const f=this.face,x=this.x+11,y=this.y+18;
  this.thrown=new Proj(this.wi==1?{type:'spear',x,y,x0:x,y0:y,vx:Math.cos(this.an)*15,vy:Math.sin(this.an)*15,dmg:9*this.dm,w:50,h:10,wi:1}:{type:'axe',x,y,vx:Math.cos(this.an)*10,vy:Math.sin(this.an)*10-2,dmg:30*this.dm,w:34,h:34,wi:2});
  PR.push(this.thrown);this.atk={w:WEAPONS[this.wi],t:WEAPONS[this.wi].dur-6,dmg:0,kb:0,c:0,done:1}}
 castMagic(){if(!this.ab[MK[this.mi]]){TIP='Magia ainda não aprendida';TT=90;return}const m=MAGICS[this.mi];if(this.mp<m.cost||this.cast>0){if(this.mp<m.cost){TIP='Mana insuficiente';TT=90}return}
  this.mp-=m.cost;this.cast=18;const f=this.face,x=this.x+11+Math.cos(this.an)*16,y=this.y+20+Math.sin(this.an)*16;
  if(this.mi==0)PR.push(new Proj({type:'fire',x,y,vx:Math.cos(this.an)*10,vy:Math.sin(this.an)*10,dmg:28*this.dm,w:16,h:16}));
  else if(this.mi==1)for(const s of[-.16,0,.16])PR.push(new Proj({type:'ice',x,y,vx:9*Math.cos(this.an+s),vy:9*Math.sin(this.an+s),dmg:9*this.dm,w:16,h:10}));
  else{this.hp=Math.min(this.mhp,this.hp+40);FT.push(new Float(this.x+11,this.y-6,'+40 HP','#7dff9a'));
   for(let i=0;i<30;i++)PA.push(new Particle(this.x+rnd(-8,30),this.y+rnd(0,44),rnd(-.4,.4),rnd(-2.4,-.6),50,i%2?'#7dff9a':'#ffe27a',rnd(3,6),-.01))}}
 hurt(d,dir){if(this.inv>0||this.dash>0||this.dead)return;this.hp-=d;this.inv=60;this.hurtT=30;this.kb=8;this.kbx=dir*3;this.vy=-5;shake(8);HS=3;
  FT.push(new Float(this.x+11,this.y,Math.round(d),'#ff5555'));burst(this.x+11,this.y+20,12,'#d02030',3,30);
  if(this.hp<=0){this.hp=0;this.dead=1;burst(this.x+11,this.y+20,40,['#d02030','#fff'],5,50);setTimeout(()=>show('over'),700)}}
 draw(){if(this.dead)return;if(this.hurtT>0&&Math.floor(tm/3)%2)return;
  if(this.onG){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(this.x+11,this.y+40,14,4,0,0,6.28);g.fill()}g.save();g.translate(this.x+11,this.y);g.scale(this.face,1);
  const wk=this.onG&&Math.abs(this.vx)>.5?Math.sin(tm/3)*4:0;
  g.fillStyle='#b02a3a';g.beginPath();g.moveTo(-6,12);g.lineTo(-18-Math.abs(this.vx)*1.5,34+(this.vy>0?-4:2));g.lineTo(-6,32);g.fill();
  g.fillStyle='#363c5a';g.fillRect(-8,28,7,12+wk);g.fillRect(1,28,7,12-wk);
  g.fillStyle='#8aa0c8';g.fillRect(-9,12,18,18);g.fillStyle='rgba(255,255,255,.3)';g.fillRect(-9,12,5,18);g.fillStyle='#c0202e';g.fillRect(-2,15,4,8);g.fillStyle='#d4af37';g.fillRect(-9,25,18,3);
  g.fillStyle='#e8c9a0';g.fillRect(-7,0,14,13);g.fillStyle='#6b7a99';g.fillRect(-8,-2,16,6);g.fillStyle='#c0202e';g.fillRect(-10,-6,6,6);
  g.fillStyle='#222';g.fillRect(2,5,3,3);
  if(!this.thrown||this.thrown.wi!=this.wi||this.atk){g.save();g.translate(8,20);
   if(this.atk&&this.atk.dmg>0){const a=this.atk,p=a.t/a.w.dur,w=a.w;
    const la=Math.atan2(Math.sin(this.an),this.face*Math.cos(this.an))+1.5708;if(this.wi==0)drawWeapon(0,la-1.3+2.6*p);else if(this.wi==1)drawWeapon(1,la,Math.sin(p*3.14)*30);else drawWeapon(2,la-1.8+3.2*p*p);
    if(this.wi!=1&&p>.25&&p<.95){g.strokeStyle='rgba(255,255,255,'+(1-p)+')';g.lineWidth=a.c==2||this.wi==2?8:4;g.beginPath();g.arc(0,0,w.reach-4,la-2.87,la-2.87+p*2.6);g.stroke();g.lineWidth=1}}
   else drawWeapon(this.wi,this.wi==0?2.6:this.wi==1?.15:.4);
   g.restore()}
  if(this.cast>8){g.fillStyle=MAGICS[this.mi].col;g.globalAlpha=.7;g.beginPath();g.arc(16,20,8,0,6.28);g.fill();g.globalAlpha=1}
  g.restore()}}

/* ---------- Projéteis ---------- */
class Proj{
 constructor(o){Object.assign(this,{vx:0,vy:0,t:0,w:10,h:10,dmg:0,own:'p',hits:new Set(),dead:0,state:0,rot:0},o)}
 box(){return{x:this.x-this.w/2,y:this.y-this.h/2,w:this.w,h:this.h}}
 update(){this.t++;const t=this.type;
  if(t=='spear'||t=='axe')return this.throwUpd();
  this.x+=this.vx;this.y+=this.vy;
  if(t=='fire'||t=='efire')burst(this.x,this.y,1,t=='fire'?['#ff7a2a','#ffd35a']:['#b04aff','#ff6ad0'],1.2,18,6,-.02);
  if(t=='ice'&&this.t%2)burst(this.x,this.y,1,'#cdf4ff',.8,16,3,0);
  if(isS(LV.at(Math.floor(this.x/T),Math.floor(this.y/T)))||this.t>160)return this.end();
  if(this.own=='p'){for(const e of EN)if(!e.dead&&ovl(this.box(),e)){if(t=='ice'){hurtE(e,this.dmg,this.vx>0?2:-2,'ice');e.slow=200;burst(this.x,this.y,10,['#cdf4ff','#8ee8ff'],3,25);this.dead=1}else this.end();return}}
  else if(ovl(this.box(),PL)){PL.hurt(this.dmg,Math.sign(this.vx));this.end()}}
 end(){this.dead=1;const t=this.type;
  if(t=='fire'||t=='efire'){burst(this.x,this.y,26,t=='fire'?['#ff5a1a','#ffb040','#fff2b0']:['#b04aff','#ff6ad0'],5,35,7,.1);shake(4);
   if(t=='fire'){for(const e of EN)if(!e.dead&&Math.hypot(e.x+e.w/2-this.x,e.y+e.h/2-this.y)<70){hurtE(e,this.dmg,Math.sign(e.x-this.x)*4,'fire');e.burn=120}
    LV.breakRect({x:this.x-10,y:this.y-10,w:20,h:20},'fire');LV.breakRect({x:this.x-1,y:this.y-1,w:T,h:2},'fire');LV.breakRect({x:this.x-T,y:this.y-1,w:T,h:2},'fire')}
   else if(Math.hypot(PL.x+11-this.x,PL.y+20-this.y)<50)PL.hurt(this.dmg,Math.sign(this.vx))}
  else burst(this.x,this.y,6,'#cdf4ff',3,20)}
 back(){this.state=1;this.hits.clear()}
 throwUpd(){
  if(this.state==0){this.x+=this.vx;this.y+=this.vy;
   if(this.type=='axe'){this.vy+=.3;this.rot+=.5;LV.breakRect(this.box(),'axe')}
   const s=isS(LV.at(Math.floor(this.x/T),Math.floor(this.y/T)));
   if(s||(this.type=='spear'?Math.hypot(this.x-this.x0,this.y-this.y0)>380:this.t>38))this.back()}
  else{const dx=PL.x+11-this.x,dy=PL.y+20-this.y,d=Math.hypot(dx,dy)||1;this.vx=dx/d*15;this.vy=dy/d*15;this.x+=this.vx;this.y+=this.vy;this.rot+=.5;
   if(d<24){this.dead=1;PL.thrown=null;burst(PL.x+11,PL.y+20,10,['#ffe27a','#fff'],3,20)}}
  if(this.type=='spear'||this.type=='axe')for(const e of EN)if(!e.dead&&!this.hits.has(e)&&ovl(this.box(),e)){this.hits.add(e);hurtE(e,this.dmg,Math.sign(this.vx)*5,this.type=='axe'?'axe':'phys');PL.mp=Math.min(PL.mmx,PL.mp+5);if(this.type=='axe'){shake(6)}}}
 draw(){const t=this.type;g.save();g.translate(this.x,this.y);
  if(t=='fire'||t=='efire'){g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,0,0,0,22);gr.addColorStop(0,t=='fire'?'#fff4c0':'#ffd0ff');gr.addColorStop(.4,t=='fire'?'#ff7a2a':'#b04aff');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,22,0,6.28);g.fill()}
  else if(t=='ice'){g.rotate(Math.atan2(this.vy,this.vx));g.fillStyle='#d8f6ff';g.beginPath();g.moveTo(12,0);g.lineTo(0,-5);g.lineTo(-10,0);g.lineTo(0,5);g.fill()}
  else if(t=='arrow'){g.rotate(Math.atan2(this.vy,this.vx));g.fillStyle='#8a6a4a';g.fillRect(-10,-1,18,2);g.fillStyle='#ddd';g.fillRect(8,-3,5,6)}
  else if(t=='spear'){g.rotate(Math.atan2(this.vy,this.vx));g.fillStyle='#7a5a3a';g.fillRect(-26,-1.5,40,3);g.fillStyle='#e8f0ff';g.beginPath();g.moveTo(14,-5);g.lineTo(26,0);g.lineTo(14,5);g.fill();g.fillStyle='rgba(255,230,150,.4)';g.fillRect(-60,-1,36,2)}
  else{g.rotate(this.rot);drawWeapon(2,0,-4)}
  g.restore()}}

/* ---------- Inimigos ---------- */
function hurtE(e,dmg,kx,kind){if(e.dead)return;let d=dmg;
 if(e.armor){if(kind=='axe'){e.armor=0;burst(e.x+e.w/2,e.y+20,18,['#aaa','#666'],5,30,6);FT.push(new Float(e.x+e.w/2,e.y-14,'Armadura quebrada!','#ffd36b'))}else d*=.4}
 e.hp-=d;e.flash=6;e.kx=e.boss?kx*.15:kx*1.2;e.act=0;if(e.boss&&e.st==0)e.cd=Math.max(e.cd,20);
 FT.push(new Float(e.x+e.w/2+rnd(-8,8),e.y,Math.round(d),kind=='fire'?'#ff9a3a':kind=='ice'?'#9fe8ff':'#fff'));
 burst(e.x+e.w/2,e.y+e.h/2,6,e.col,3,20);
 if(e.hp<=0){e.dead=1;PL.gain(e.xp||10,e.gold||5,e.x+e.w/2,e.y);burst(e.x+e.w/2,e.y+e.h/2,e.boss?80:24,[e.col,'#fff','#ffcc55'],e.boss?8:5,45,7);shake(e.boss?14:5);
  if(e.boss){winT=150;for(let r=1;r<34;r++)if(LV.m[r][392]=='#')LV.m[r][392]='.'}}}
class Enemy{
 constructor(type,c,r){const D={sword:{w:24,h:40,hp:30,col:'#c9553a',sp:1.4,touch:5},archer:{w:22,h:38,hp:20,col:'#6aa84f',sp:.9,touch:4},golem:{w:44,h:58,hp:90,col:'#8a8a99',sp:.7,armor:1,touch:8},boss:{w:68,h:88,hp:420,col:'#9b3dff',sp:2,boss:1,touch:14}}[type];
  Object.assign(this,D,{type,x:c*T,y:r*T+T-D.h,maxhp:D.hp,xp:D.hp,gold:Math.round(D.hp/4),vx:0,vy:0,dir:-1,cd:60,flash:0,slow:0,kx:0,st:0,stt:0,dead:0,burn:0,act:0,on:0})}
 edge(){const c=Math.floor((this.x+(this.dir>0?this.w+6:-6))/T),r=Math.floor((this.y+this.h+4)/T);const t=LV.at(c,r);return!(isS(t)||t=='=')}
 update(){if(this.dead)return;
  if(this.flash>0)this.flash--;
  const sp=this.sp*(this.slow>0?.4:1);if(this.slow>0)this.slow--;
  if(this.burn>0){this.burn--;if(this.burn%30==0)hurtE(this,3,0,'fire');if(this.burn%6==0)burst(this.x+this.w/2,this.y,1,'#ff8a2a',1,20,4,-.05)}
  const dx=PL.x+11-(this.x+this.w/2),dy=PL.y+20-(this.y+this.h/2),ad=Math.abs(dx),sx=Math.sign(dx)||1;let mv=0;this.cd--;
  if(this.type=='sword'){
   if(this.act>0){this.act--;if(this.act==8){const b={x:sx>0?this.x+this.w:this.x-32,y:this.y,w:32,h:this.h};if(ovl(b,PL))PL.hurt(10,sx);burst(b.x+16,this.y+20,6,'#fff',3,10)}}
   else if(ad<300&&Math.abs(dy)<90){this.dir=sx;if(ad>38){if(!this.edge())mv=sp*this.dir}else if(this.cd<=0){this.act=22;this.cd=70}}
   else{mv=sp*.6*this.dir;if(this.wall||this.edge())this.dir*=-1}}
  else if(this.type=='archer'){this.dir=sx;
   if(ad<400&&Math.abs(dy)<150){if(ad<130&&!this.edge())mv=-sp*this.dir;
    if(this.cd<=0){PR.push(new Proj({type:'arrow',own:'e',x:this.x+this.w/2,y:this.y+14,vx:sx*6,vy:cl(dy/ad,-.5,.5)*6,dmg:8,w:12,h:5}));this.cd=100}}}
  else if(this.type=='golem'){
   if(this.act>0){this.act--;if(this.act==14){burst(this.x+this.w/2,this.y+this.h,16,'#999',4,20,5);shake(6);if(ad<100&&PL.onG)PL.hurt(16,sx)}}
   else if(ad<420&&Math.abs(dy)<100){this.dir=sx;if(ad>60){if(!this.edge())mv=sp*sx}else if(this.cd<=0){this.act=36;this.cd=110}}
   else{mv=sp*.5*this.dir;if(this.wall||this.edge())this.dir*=-1}}
  else{ // chefe
   if(!this.on){if(PL.x>394*T){this.on=1;boss=this;LV.R(392,1,1,33,'#');shake(8);banner=200}this.vy=Math.min(14,this.vy+.62);moveBody(this);return}
   const ph=this.hp<this.maxhp/2?2:1,rate=ph==2?.65:1;
   if(this.st==0){this.dir=sx;mv=sp*.5*this.dir;if(this.cd<=0){this.st=1+Math.floor(Math.random()*3);this.stt=0;this.cd=Math.round(60*rate)}}
   else if(this.st==1){this.stt++;if(this.stt==1)this.cdir=sx;if(this.stt<22){if(this.stt%4<2)this.flash=2}else if(this.stt<62)mv=this.cdir*(ph==2?7:5.5);else this.st=0}
   else if(this.st==2){this.stt++;if(this.stt==1){this.vy=-15;this.jx=sx}if(!this.onG||this.stt<6)mv=this.jx*Math.min(4.5,ad/18);if(this.stt>6&&this.onG){burst(this.x+34,this.y+88,30,['#bbb','#9b3dff'],6,30,6);shake(11);if(PL.onG&&ad<220)PL.hurt(16,sx);this.st=0}}
   else{this.stt++;this.dir=sx;if(this.stt==22||(ph==2&&this.stt==40))for(const i of[-1,0,1])PR.push(new Proj({type:'efire',own:'e',x:this.x+34,y:this.y+30,vx:sx*5.5,vy:i*1.8,dmg:10,w:18,h:18}));if(this.stt>62)this.st=0}}
  this.vx=mv+this.kx;this.kx*=.8;if(Math.abs(this.kx)<.2)this.kx=0;
  this.vy=Math.min(14,this.vy+.62);moveBody(this);
  if(ovl(this,PL))PL.hurt(this.touch,sx)}
 draw(){if(this.dead)return;const f=this.flash>0,c=f?'#fff':this.col,x=this.x,y=this.y,w=this.w,h=this.h,d=this.dir;g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+w/2,y+h,w*.6,4,0,0,6.28);g.fill();
  g.save();
  if(this.type=='sword'){g.fillStyle=f?c:'#3a2a2a';g.fillRect(x+3,y+28,8,12);g.fillRect(x+13,y+28,8,12);g.fillStyle=c;g.fillRect(x+2,y+10,20,20);g.fillStyle=f?c:'#555';g.fillRect(x+4,y,16,11);g.fillStyle='#ffd24a';g.fillRect(x+(d>0?13:5),y+4,4,3);
   g.save();g.translate(x+12+d*10,y+20);g.scale(d,1);drawWeapon(0,this.act>0?(1.8-(22-this.act)/22*2.4+.8):.6);g.restore()}
  else if(this.type=='archer'){g.fillStyle=f?c:'#2a3a2a';g.fillRect(x+4,y+26,6,12);g.fillRect(x+12,y+26,6,12);g.fillStyle=c;g.fillRect(x+3,y+10,16,17);g.fillStyle=f?c:'#3a5a2a';g.beginPath();g.moveTo(x+1,y+12);g.lineTo(x+11,y-2);g.lineTo(x+21,y+12);g.fill();g.fillStyle='#ffd24a';g.fillRect(x+(d>0?12:6),y+8,3,3);
   g.strokeStyle='#8a6a4a';g.lineWidth=3;g.beginPath();g.arc(x+11+d*12,y+20,12,d>0?-1.2:1.94,d>0?1.2:4.34);g.stroke();g.lineWidth=1}
  else if(this.type=='golem'){g.fillStyle=f?c:'#555566';g.fillRect(x+4,y+40,14,18);g.fillRect(x+26,y+40,14,18);g.fillStyle=c;g.fillRect(x,y+12,w,32);g.fillRect(x+8,y,28,16);g.fillStyle=f?c:'#6a6a7a';g.fillRect(x-8,y+14,10,30+(this.act>14?-14:0));g.fillRect(x+w-2,y+14,10,30+(this.act>14?-14:0));
   g.fillStyle='#ff5a1a';g.fillRect(x+12,y+6,6,5);g.fillRect(x+24,y+6,6,5);
   if(this.armor){g.strokeStyle='#d4d9e6';g.lineWidth=3;g.strokeRect(x+2,y+14,w-4,28);g.lineWidth=1}}
  else{const a=this.st==1&&this.stt<22;g.fillStyle=f?c:'#2a1040';g.fillRect(x+8,y+58,20,30);g.fillRect(x+40,y+58,20,30);g.fillStyle=c;g.fillRect(x,y+20,w,42);g.fillStyle=f?c:'#5a1fa0';g.fillRect(x+10,y,48,26);
   g.fillStyle='#ffd36b';g.beginPath();g.moveTo(x+12,y);g.lineTo(x+8,y-18);g.lineTo(x+22,y+2);g.moveTo(x+46,y+2);g.lineTo(x+60,y-18);g.lineTo(x+56,y);g.fill();
   g.fillStyle=a?'#fff':'#ff3a6a';g.fillRect(x+18,y+10,9,7);g.fillRect(x+41,y+10,9,7);g.fillStyle=f?c:'#7a30d0';g.fillRect(x-12,y+22,14,36);g.fillRect(x+w-2,y+22,14,36)}
  if(this.slow>0){g.fillStyle='rgba(120,210,255,.35)';g.fillRect(x,y,w,h)}
  if(this.hp<this.maxhp&&!this.boss){g.fillStyle='#300';g.fillRect(x,y-10,w,4);g.fillStyle='#e33';g.fillRect(x,y-10,w*cl(this.hp/this.maxhp,0,1),4)}
  g.restore()}}

/* ---------- Início / Fim ---------- */
function newGame(){LV=new Level();PL=new Player();cx=0;cy=MH*T-VH;PR=[];PA=[];FT=[];boss=null;winT=0;zone=0;banner=120;
 EN=[];const bad=[82,200,385,...ALT.map(a=>a[0]),...SHP.map(s=>s.c)];
 for(let c=22;c<380;c+=9)if(!bad.some(k=>Math.abs(c-k)<5)){const z=Math.floor(c/84),tp=['sword','archer','sword','golem','archer'][(c*7+(c>>2))%5];EN.push(new Enemy(z==0&&tp=='golem'?'sword':tp,c,TP[c]-1))}
 PLT.forEach(p=>{if((p[0]*p[1])%5==1&&p[0]>20&&p[0]<380)EN.push(new Enemy((p[0]+p[1])%2?'archer':'sword',p[0]+1,p[1]-1))});EN.push(new Enemy('boss',408,33));
 EN.forEach(e=>{const f=e.boss?1.2:1+.3*zoneAt(e.x);e.hp=e.maxhp=Math.round(e.hp*f);e.xp=Math.round(e.xp*f);e.gold=Math.round(e.gold*f)})}
const KEYS='<div class="k"><b>A / D ou setas</b><span>Mover</span><b>Espaço / W</b><span>Pulo e pulo duplo</span><b>Shift</b><span>Esquiva (invencível por instantes)</span><b>J ou clique esquerdo</b><span>Ataque básico (espada: combo de 3)</span><b>K ou clique direito</b><span>Arremessar lança ou machado</span><b>L ou F</b><span>Usar magia</span><b>1, 2, 3 ou Q</b><span>Espada, lança, machado</span><b>R, E ou Tab</b><span>Trocar magia: fogo, gelo, cura</span><b>S ou seta para baixo</b><span>Falar com lojas</span><b>P ou Esc</b><span>Pausar</span></div>';
function show(k){st=k;ov.style.display='flex';
 if(k=='title')ov.innerHTML='<h1>FerrisMana</h1><p>Abra a forja, cruze as cavernas e derrote o Guardião.</p>'+KEYS+'<p>Você começa só com a espada. Encontre os altares para ganhar habilidades, junte ouro e experiência e compre melhorias nas lojas.</p><button id="b">Jogar</button>';
 else if(k=='pause')ov.innerHTML='<h2>Pausado</h2>'+KEYS+'<button id="b">Continuar</button>';
 else if(k=='over')ov.innerHTML='<h2>Game Over</h2><p>A forja esfriou. Você mantém nível, ouro e habilidades.</p><button id="b">Continuar do último ponto</button><button id="b2">Novo jogo</button>';
 else ov.innerHTML='<h1>Vitória!</h1><p>O Guardião caiu e a forja volta a arder.</p><button id="b">Jogar de novo</button>';
 const b=document.getElementById('b');b.onclick=k=='pause'?resume:k=='over'?respawn:start;const b2=document.getElementById('b2');if(b2)b2.onclick=start;b.focus()}
function start(){newGame();ov.style.display='none';st='play';for(const k in P)P[k]=0}
function resume(){ov.style.display='none';st='play'}
function respawn(){PL.hp=PL.mhp;PL.dead=0;PL.x=PL.sp.x;PL.y=PL.sp.y;PL.vx=PL.vy=0;PL.inv=90;PL.atk=null;PL.thrown=null;PL.gold=Math.floor(PL.gold*.9);PR=[];resume()}
function learn(k){PL.ab[k]=1;const i=MK.indexOf(k),w=WK.indexOf(k);if(i>=0)PL.mi=i;if(w>=0)PL.wi=w;MS={t:260,a:'Nova habilidade: '+AI[k][0],b:AI[k][1]};PL.sp={x:PL.x,y:PL.y};shake(8);burst(PL.x+11,PL.y+20,50,['#ffe27a','#fff','#7dff9a'],6,60,6,0)}
const ITEMS={F:[['Afiar lâminas (+15% de dano)',()=>40+PL.wl*45,()=>PL.wl++,()=>PL.wl<6]],
 M:[['Cristal de mana (+20 MP máx.)',()=>50+PL.ml*50,()=>{PL.ml++;PL.mmx+=20},()=>PL.ml<5],['Poção de mana',()=>15,()=>PL.mp=PL.mmx,()=>PL.mp<PL.mmx]],
 H:[['Restaurar toda a vida',()=>20,()=>PL.hp=PL.mhp,()=>PL.hp<PL.mhp],['Coração (+20 HP máx.)',()=>60+PL.hl*60,()=>{PL.hl++;PL.mhp+=20;PL.hp+=20},()=>PL.hl<5]]};
function openShop(s){st='shop';PL.sp={x:s.c*T+8,y:32*T};ov.style.display='flex';const it=ITEMS[s.k];
 ov.innerHTML='<h2>'+NM[s.k]+'</h2><p>Ouro: '+PL.gold+' · Ponto de retorno salvo aqui</p>'+it.map((o,i)=>'<button data-i="'+i+'"'+(o[3]()&&PL.gold>=o[1]()?'':' disabled')+'>'+o[0]+' — '+(o[3]()?o[1]()+' ouro':'máximo')+'</button>').join('')+'<button id="b">Sair</button>';
 ov.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{const o=it[b.dataset.i];if(PL.gold>=o[1]()&&o[3]()){PL.gold-=o[1]();o[2]();openShop(s)}});
 document.getElementById('b').onclick=resume}
function poi(){NS=null;const px=PL.x+11;const lo=PL.y>1000;for(const s of SHP)if(lo&&Math.abs(px-(s.c*T+28))<50)NS=s;
 for(const a of ALT)if(lo&&!PL.ab[a[1]]&&Math.abs(px-(a[0]*T+16))<30)learn(a[1]);
 for(const o of CH)if(!o.t&&Math.abs(px-o.x-14)<26&&Math.abs(PL.y+40-o.y)<30){o.t=1;PL.gain(10,40+zone*30,o.x,o.y-20);burst(o.x+14,o.y-10,24,['#ffd24a','#fff'],4,40,5)}
 if(NS&&hit('KeyS','ArrowDown'))openShop(NS)}
function drawPOI(){const y=34*T;
 for(const a of ALT){const x=a[0]*T+16;g.fillStyle='#555';g.fillRect(x-16,y-12,32,12);g.fillStyle='#777';g.fillRect(x-10,y-22,20,10);
  if(!PL.ab[a[1]]){const oy=y-44+Math.sin(tm/20)*4;g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(x,oy,0,x,oy,36);gr.addColorStop(0,'#fff');gr.addColorStop(.4,AC[a[1]]);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(x,oy,36,0,6.28);g.fill();g.globalCompositeOperation='source-over'}}
 for(const o of CH)if(!o.t){g.fillStyle='#8a5a20';g.fillRect(o.x,o.y-16,28,16);g.fillStyle='#ffd24a';g.fillRect(o.x,o.y-16,28,5);g.fillRect(o.x+12,o.y-12,4,6);g.fillStyle='rgba(255,230,120,'+(.3+.2*Math.sin(tm/10))+')';g.fillRect(o.x+4,o.y-24,20,3)}
 for(const s of SHP){const x=s.c*T,c={F:'#c9553a',M:'#4a7aff',H:'#4ab86a'}[s.k];g.fillStyle='#4a3020';g.fillRect(x,y-64,6,64);g.fillRect(x+50,y-64,6,64);g.fillRect(x,y-26,56,8);
  g.fillStyle=c;g.beginPath();g.moveTo(x-8,y-62);g.lineTo(x+28,y-86);g.lineTo(x+64,y-62);g.fill();g.fillStyle='#fff';g.font='bold 16px Georgia';g.textAlign='center';g.fillText(s.k,x+28,y-68)}}

/* ---------- Loop ---------- */
function upd(){tm++;
 if(HS>0){HS--;return}
 PL.update();poi();EN.forEach(e=>e.update());PR.forEach(p=>p.update());PR=PR.filter(p=>!p.dead);EN=EN.filter(e=>!e.dead||e.boss&&0);
 PA.forEach(p=>p.update());PA=PA.filter(p=>p.l>0);FT.forEach(f=>f.update());FT=FT.filter(f=>f.l>0);
 if(tm%5==0){const z=zoneAt(cx+VW/2);PA.push(new Particle(cx+rnd(0,VW),cy+VH-20,rnd(-.3,.3),rnd(-1.6,-.6),90,['#ff8a2a','#7fd8ff','#d27bff'][z%3],3,-.005))}
 SH*=.88;if(SH<.3)SH=0;
 cx+=(cl(PL.x+11-VW/2,0,MW*T-VW)-cx)*.12;cy+=(cl(PL.y+20-VH*.55,0,MH*T-VH)-cy)*.1;
 const z=zoneAt(PL.x);if(z!=zone){zone=z;banner=150}if(banner>0)banner--;
 if(winT>0&&--winT==0)show('win');
 for(const k in P)P[k]=0}
let last=0,acc=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.1,(ts-last)/1000||0);last=ts;
 if(st=='play'){acc+=dt;while(acc>=1/60){upd();acc-=1/60}}else for(const k in P)P[k]=0;
 render()}
function bg(){const z=Math.min(zone,4),ty=z%3,pal=BGP[z];
 const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,pal[0]);gr.addColorStop(1,pal[1]);g.fillStyle=gr;g.fillRect(0,0,VW,VH);const rg=g.createRadialGradient(VW/2,VH*.7,10,VW/2,VH*.7,520);rg.addColorStop(0,pal[2]+'55');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,VW,VH);g.save();g.translate(0,(MH*T-VH-cy)*.3);
 [[.1,110,.35],[.2,90,.5],[.38,70,.8]].forEach(([s,per,a],li)=>{const o=cx*s,w0=Math.floor(o/per);
  for(let i=-1;i<VW/per+2;i++){const wi=w0+i,hh=((Math.abs(wi)*7919+li*31)%13)/13,x=(wi*per)-o;
   g.globalAlpha=a;g.fillStyle=li?pal[3]:pal[1];
   if(ty==0){g.beginPath();g.moveTo(x-per,VH-30);g.lineTo(x+per/2,VH-120-hh*(li?120:200));g.lineTo(x+per*2,VH-30);g.fill()}
   else if(ty==1){g.beginPath();g.moveTo(x,0);g.lineTo(x+per/2,40+hh*(li?110:170));g.lineTo(x+per,0);g.fill();g.fillStyle=pal[2];g.globalAlpha=a*.4;g.beginPath();g.moveTo(x+10,VH-30);g.lineTo(x+per/2,VH-90-hh*90);g.lineTo(x+per-10,VH-30);g.fill()}
   else{g.fillRect(x,40+hh*60,per*.45,VH);g.fillStyle=pal[2];g.globalAlpha=a*.15;g.fillRect(x+per*.4,40+hh*60,3,VH)}}
  g.globalAlpha=1});g.restore()}
function render(){
 g.setTransform(1,0,0,1,0,0);
 if(!LV){g.fillStyle='#000';g.fillRect(0,0,VW,VH);return}
 bg();g.save();g.translate(-Math.round(cx)+rnd(-SH,SH),-Math.round(cy)+rnd(-SH,SH));
 LV.draw();drawPOI();EN.forEach(e=>e.draw());PR.forEach(p=>p.draw());PL.draw();PA.forEach(p=>p.draw());{g.globalCompositeOperation='lighter';const lg=g.createRadialGradient(PL.x+11,PL.y+20,0,PL.x+11,PL.y+20,130);lg.addColorStop(0,'rgba(255,190,110,.22)');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(PL.x-120,PL.y-110,260,260)}g.globalCompositeOperation='source-over';FT.forEach(f=>f.draw());g.restore();
 const px=PL.x+11-cx,py=PL.y+20-cy,gr=g.createRadialGradient(px,py,60,px,py,520);gr.addColorStop(0,'rgba(0,0,12,0)');gr.addColorStop(1,'rgba(0,0,12,'+[.1,.6,.55,.62,.5][zone]+')');g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 hud();if(st=='play'){g.strokeStyle='#ffd36b';g.lineWidth=2;g.beginPath();g.arc(MX,MY,9,0,6.28);g.moveTo(MX-14,MY);g.lineTo(MX-5,MY);g.moveTo(MX+5,MY);g.lineTo(MX+14,MY);g.moveTo(MX,MY-14);g.lineTo(MX,MY-5);g.moveTo(MX,MY+5);g.lineTo(MX,MY+14);g.stroke();g.lineWidth=1}}
function hud(){
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(10,10,250,62);g.strokeStyle='#8a6a2a';g.strokeRect(10.5,10.5,249,61);
 g.fillStyle='#400';g.fillRect(16,16,200,14);g.fillStyle='#d83030';g.fillRect(16,16,200*PL.hp/PL.mhp,14);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(16,16,200*PL.hp/PL.mhp,4);
 g.fillStyle='#012';g.fillRect(16,38,200,12);g.fillStyle='#3a8aff';g.fillRect(16,38,200*PL.mp/PL.mmx,12);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(16,38,200*PL.mp/PL.mmx,4);
 g.fillStyle='#fff';g.font='11px Georgia';g.textAlign='left';g.fillText('HP '+Math.ceil(PL.hp),20,27);g.fillText('MP '+Math.floor(PL.mp),20,48);g.fillStyle='#2a2a10';g.fillRect(16,56,200,8);g.fillStyle='#ffd24a';g.fillRect(16,56,200*cl(PL.xp/PL.xn(),0,1),8);g.fillStyle='#fff';g.fillText('Nv '+PL.lv,222,65);g.textAlign='right';g.fillStyle='#ffd24a';g.font='bold 16px Georgia';g.fillText(PL.gold+' ouro',VW-14,28);g.textAlign='left';g.font='11px Georgia';
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(224,14,34,34);
 const m=MAGICS[PL.mi];g.fillStyle=PL.ab[MK[PL.mi]]?m.col:'#444';g.beginPath();g.arc(241,31,10,0,6.28);g.fill();g.fillStyle='#000';g.font='bold 12px Georgia';g.textAlign='center';g.fillText('FGC'[PL.mi],241,35);
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(10,76,120,26);g.fillStyle='#ffe9c4';g.font='13px Georgia';g.textAlign='left';
 g.save();g.translate(26,92);g.scale(.35,.35);g.rotate(0);drawWeapon(PL.wi,PL.wi==1?1.2:.9,PL.wi==1?10:0);g.restore();
 g.fillText(WEAPONS[PL.wi].n+(PL.thrown&&PL.thrown.wi==PL.wi?' (fora)':''),42,94);
 g.fillStyle='rgba(255,255,255,.6)';g.font='11px Georgia';g.textAlign='center';
 g.fillText('A/D mover · Espaço pular · Shift esquiva · J atacar · K arremessar · L magia · 1-3 arma · R magia · P pausa',VW/2,VH-8);
 if(TT>0){TT--;g.fillStyle='#ffd36b';g.font='14px Georgia';g.fillText(TIP,VW/2,VH-30)}
 if(NS&&st=='play'){g.fillStyle='#ffd36b';g.font='14px Georgia';g.textAlign='center';g.fillText('S: falar com o '+NM[NS.k],VW/2,VH-52)}
 if(MS.t>0){MS.t--;g.globalAlpha=Math.min(1,MS.t/30);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(VW/2-230,150,460,70);g.fillStyle='#ffd36b';g.font='bold 24px Georgia';g.textAlign='center';g.fillText(MS.a,VW/2,182);g.fillStyle='#fff';g.font='14px Georgia';g.fillText(MS.b,VW/2,206);g.globalAlpha=1}
 if(boss&&!boss.dead){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(VW/2-200,14,400,18);g.fillStyle='#5a1fa0';g.fillRect(VW/2-198,16,396*cl(boss.hp/boss.maxhp,0,1),14);g.fillStyle='#fff';g.font='12px Georgia';g.fillText('Guardião da Forja',VW/2,27)}
 if(banner>0&&st=='play'){g.globalAlpha=Math.min(1,banner/40);g.fillStyle='#ffe9c4';g.font='bold 30px Georgia';g.textAlign='center';g.strokeStyle='#000';g.lineWidth=4;const n=ZN[zone];g.strokeText(n,VW/2,110);g.fillText(n,VW/2,110);g.globalAlpha=1;g.lineWidth=1}}
show('title');requestAnimationFrame(loop);
