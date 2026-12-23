'use strict';
/* Etapa 5: 4 chefes principais + chefe final. Todos têm 3 ou mais fases, arena própria e uma mecânica própria.
   Dragão das Alturas (tempestade), Colosso das Montanhas (armadura), Verme das Profundezas (escavação e rochas),
   Guardião da Forja (escudo e lava) e Soberano das Almas (chefe final, 4 fases). */
const MINI_D={};
const CHEFE={
 drake:{nome:'Dragão das Alturas',sub:'Raios e tempestade',lim:[.66,.33],tel:25},
 colosso:{nome:'Colosso das Montanhas',sub:'Armadura de pedra: o machado a quebra',lim:[.66,.33],tel:28},
 worm:{nome:'Verme das Profundezas',sub:'Escava, cospe ácido e derruba o teto',lim:[.66,.33],tel:30},
 boss:{nome:'Guardião da Forja',sub:'Escudo flamejante e erupções de lava',lim:[.66,.33],tel:24},
 soberano:{nome:'Soberano das Almas',sub:'Chefe final',lim:[.75,.5,.25],tel:26}};
Object.assign(ETYPES.drake,{hp:1500,main:1,boss:1,mini:0,touch:16});Object.assign(ETYPES.worm,{hp:1900,main:1,boss:1,mini:0,touch:16});Object.assign(ETYPES.boss,{hp:2300,main:1,touch:18});
/* ---------- zonas de perigo (aviso vermelho, depois dano) ---------- */
function zona(x,y,w,h,tel,dur,dmg,cor){G.pr.push(new Proj({type:'zona',own:'e',x,y,zw:w,zh:h,tel,dur,dmg,cor:cor||'#ff5a3a',t:0,hit:0,hits:new Set()}))}
function rocha(x,y,vx,vy,dmg){G.pr.push(new Proj({type:'rocha',own:'e',x,y,vx,vy,dmg,w:26,h:26}))}
const _zu=Proj.prototype.update,_zd=Proj.prototype.draw;
Proj.prototype.update=function(){const P=G.pl;
 if(this.type=='zona'){this.t++;const bx={x:this.x-this.zw/2,y:this.y,w:this.zw,h:this.zh};
  if(this.t==this.tel){shake(5);burst(this.x,this.y+this.zh,12,[this.cor,'#fff'],5,20,5,0)}
  if(this.t>=this.tel&&this.t<this.tel+this.dur&&!this.hit&&!P.dead&&ovl(bx,P)){this.hit=1;P.hurt(this.dmg,Math.sign(P.x-this.x)||1)}
  if(this.t>this.tel+this.dur)this.dead=1;return}
 if(this.type=='rocha'){this.t++;this.vy+=.32;this.x+=this.vx;this.y+=this.vy;this.rot=(this.rot||0)+.12;
  if(!P.dead&&Math.hypot(P.x+11-this.x,P.y+20-this.y)<26){P.hurt(this.dmg,Math.sign(this.vx)||1);this.dead=1;burst(this.x,this.y,10,['#8a8a98','#fff'],4,20,4,.2);return}
  if(G.lv.solid(Math.floor(this.x/T),Math.floor(this.y/T))||this.t>240){this.dead=1;burst(this.x,this.y,14,['#8a8a98','#5a5a68'],5,24,5,.2);shake(3)}return}
 return _zu.call(this)};
Proj.prototype.draw=function(){
 if(this.type=='zona'){const a=this.t<this.tel?this.t/this.tel:1,ativo=this.t>=this.tel;g.save();
  if(!ativo){g.fillStyle='rgba(255,60,40,'+(.08+.22*a)+')';g.fillRect(this.x-this.zw/2,this.y,this.zw,this.zh);g.strokeStyle='rgba(255,90,60,'+(.4+.4*a)+')';g.lineWidth=2;g.strokeRect(this.x-this.zw/2+1,this.y+1,this.zw-2,this.zh-2)}
  else{const q=1-(this.t-this.tel)/this.dur;g.globalCompositeOperation='lighter';const gr=g.createLinearGradient(this.x-this.zw/2,0,this.x+this.zw/2,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.5,this.cor);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.4+.6*q;g.fillStyle=gr;g.fillRect(this.x-this.zw/2,this.y,this.zw,this.zh);g.fillStyle='#fff';g.globalAlpha=.7*q;g.fillRect(this.x-3,this.y,6,this.zh)}
  g.restore();return}
 if(this.type=='rocha'){g.save();g.translate(this.x,this.y);g.rotate(this.rot||0);g.fillStyle='#7a7a88';g.beginPath();g.moveTo(-13,-4);g.lineTo(-6,-13);g.lineTo(8,-12);g.lineTo(13,-2);g.lineTo(9,11);g.lineTo(-5,13);g.lineTo(-13,5);g.fill();g.fillStyle='#a0a0b0';g.fillRect(-6,-8,8,4);g.restore();return}
 return _zd.call(this)};
/* ---------- arenas: paredes que se fecham durante a luta ---------- */
G.sel=null;
function sellar(l,c0,c1){const L=G.lv,F=FL[l],cel=[];for(const c of[c0,c0+1,c1,c1+1]){if(c<=0||c>=MW-1)continue;for(let r=F-20;r<F;r++)if(L.at(c,r)==0){L.m[r*MW+c]=1;cel.push(r*MW+c)}}G.sel={l,cel}}
function abrirArena(){if(!G.sel)return;for(const k of G.sel.cel)if(G.lv.m[k]==1)G.lv.m[k]=0;G.sel=null}
const ARENA={drake:[0,1194,1405],colosso:[1,1194,1281],worm:[3,1194,1405],boss:[4,1194,1405]};
/* ---------- utilidades de IA ---------- */
function gnd(e,mv){e.vx=mv+e.kx;e.kx*=.8;if(Math.abs(e.kx)<.2)e.kx=0;e.vy=Math.min(14,e.vy+.62);moveBody(e)}
function onda(e,dir,vy,dmg){G.pr.push(new Proj({type:'efire',own:'e',x:e.x+e.w/2+dir*30,y:e.y+e.h-12,vx:dir*6.5,vy:vy||0,dmg:dmg||12,w:22,h:22}))}
function leque(e,a,n,sp,dmg,ab){const cx=e.x+e.w/2,cy=e.y+e.h/2;for(let i=0;i<n;i++){const o=(i-(n-1)/2)*ab;e.shoot(cx,cy,a+o,sp,dmg)}}
function anel(e,n,sp,dmg,off){const cx=e.x+e.w/2,cy=e.y+e.h/2;for(let i=0;i<n;i++)e.shoot(cx,cy,off+i*6.283/n,sp,dmg)}
const A_={ /* ataques por chefe e fase: nome -> função(e,P,d,t) que devolve true ao terminar */
 drake:{
  fan:(e,P,d,t,f)=>{if(t==1)e.flash=0;if(t<25){e.flash=t%4<2?2:0}else if(t==26){leque(e,Math.atan2(d.dy,d.dx),f==3?7:3,5.2,10,.22);}return t>44},
  dive:(e,P,d,t)=>{if(t<26)e.flash=t%4<2?2:0;else{if(t==26){e.sx=d.dx/d.ad*10.5;e.sy=d.dy/d.ad*10.5}if(t<66){e.x+=e.sx;e.y+=e.sy}}return t>70},
  raios:(e,P,d,t,f)=>{if(t==1){const n=f==3?5:3;for(let i=0;i<n;i++)zona(P.x+11+(i-(n-1)/2)*(f==3?110:130),P.y-560,46,640,48,14,18,'#bfe8ff')}if(t<30)e.flash=t%4<2?2:0;return t>66},
  anel:(e,P,d,t)=>{if(t<22)e.flash=t%4<2?2:0;if(t==22)anel(e,14,3.6,10,0);if(t==40)anel(e,14,3.6,10,.22);return t>56},
  tempestade:(e,P,d,t)=>{if(t==1){e.wind=260;e.wdir=Math.random()<.5?-1:1;G.msg={t:140,a:'Tempestade!',b:'O vento empurra você'}}
   if(t%36==10)zona(P.x+11+rnd(-160,160),P.y-520,40,600,40,12,16,'#bfe8ff');return t>240}},
 colosso:{
  pisao:(e,P,d,t)=>{if(t<28){e.flash=t%4<2?2:0}else if(t==28){shake(12);burst(e.x+e.w/2,e.y+e.h,24,['#8a8a98','#fff'],6,32,6,.2);onda(e,1,0,14);onda(e,-1,0,14);if(d.ad<150&&P.onG)P.hurt(14,d.dx>0?1:-1)}return t>50},
  pedra:(e,P,d,t,f)=>{if(t<24)e.flash=t%4<2?2:0;if(t==24||(f>=2&&t==36)){const T0=46;rocha(e.x+e.w/2,e.y+10,d.dx/T0,d.dy/T0-.16*T0,14)}return t>58},
  pilares:(e,P,d,t,f)=>{if(t==1){for(let i=-1;i<=1;i++)zona(P.x+11+i*(f==3?90:120),P.y-520,50,600,46,14,20,'#c0c0d0')}if(t<30)e.flash=t%4<2?2:0;return t>64},
  salto:(e,P,d,t)=>{if(t==1){e.vy=-16;e.jx=Math.sign(d.dx)||1}if(t<26)e.flash=t%4<2?2:0;const sx=(!e.onG||t<8)?e.jx*Math.min(6,Math.abs(d.dx)/16):0;e.mvx=sx;if(t>10&&e.onG){shake(14);G.hs=Math.max(G.hs,3);burst(e.x+e.w/2,e.y+e.h,30,['#8a8a98','#fff'],7,36,6,.2);onda(e,1,0,16);onda(e,-1,0,16);if(d.ad<220&&P.onG)P.hurt(18,d.dx>0?1:-1);return true}return t>100},
  avalanche:(e,P,d,t)=>{if(t==1){const x0=Math.floor(e.x/T)*T;for(let i=0;i<9;i++)zona(P.x+11+(i-4)*100+rnd(-20,20),P.y-540,44,620,40+i*5,12,18,'#c0c0d0')}if(t<20)e.flash=t%4<2?2:0;return t>96},
  rolar:(e,P,d,t)=>{if(t<26)e.flash=t%4<2?2:0;else{if(t==26)e.cdir=Math.sign(d.dx)||1;e.mvx=e.cdir*8.5;if(t%6==0)burst(e.x+e.w/2,e.y+e.h,2,'#8a8a98',3,16,4,.1)}return t>86}},
 worm:{
  emerge:(e,P,d,t,f)=>{const px=P.x+11;if(t==1){e.ex=px;e.hid=1;e.y=e.fy;zona(px,e.fy-70,100,70,44,16,20,'#c0a070')}
   if(t<44){e.x+=cl((e.ex-e.w/2-e.x)*.2,-9,9);if(t%5==0)burst(e.x+e.w/2,e.fy,2,'#8a6a4a',3,18,5,.2)}
   else if(t<58){e.hid=0;e.y=e.fy-cl((t-44)*6,0,e.h);if(t==44){burst(e.x+e.w/2,e.fy,34,['#8a6a4a','#5a4030'],7,36,6,.3);shake(10)}}
   else if(t<58+(f==1?70:96)){e.y=e.fy-e.h;const k=t-58;if(k%38==14)leque(e,Math.atan2(d.dy,d.dx),f==1?3:5,5,11,.3);if(f>=2&&k==40){onda(e,1,0,12);onda(e,-1,0,12)}}
   else{e.y=e.fy-e.h+cl((t-58-(f==1?70:96))*5,0,e.h);if(e.y>=e.fy-2){e.hid=1;return true}}return false},
  rochas:(e,P,d,t,f)=>{e.hid=1;e.y=e.fy;if(t==1){G.msg={t:90,a:'O teto desaba!',b:'Fique em movimento'}}
   if(t%14==4&&t<150)zona(P.x+11+rnd(-260,260),e.fy-620,44,620,36,10,17,'#c0a070');if(t%40==20)zona(P.x+11,e.fy-620,50,620,32,10,17,'#c0a070');return t>180},
  veneno:(e,P,d,t,f)=>{e.hid=1;e.y=e.fy;if(t%24==8)zona(P.x+11+rnd(-40,40),e.fy-30,60,30,38,40,10,'#7aff6a');return t>140}},
 boss:{
  carga:(e,P,d,t,f)=>{if(t==1)e.cdir=Math.sign(d.dx)||1;if(t<22){e.flash=t%4<2?2:0}else if(t<62)e.mvx=e.cdir*(f>=3?8:f==2?7:5.6);return t>66},
  salto:(e,P,d,t)=>{if(t==1){e.vy=-15;e.jx=Math.sign(d.dx)||1}e.mvx=(!e.onG||t<6)?e.jx*Math.min(4.8,d.ad/18):0;if(t>6&&e.onG){burst(e.x+34,e.y+88,30,['#bbb','#9b3dff'],6,30,6);shake(11);if(P.onG&&d.ad<220)P.hurt(16,d.dx>0?1:-1);return true}if(t<20)e.flash=t%4<2?2:0;return t>100},
  tiros:(e,P,d,t,f)=>{if(t<22)e.flash=t%4<2?2:0;if(t==22||(f>=2&&t==40)||(f==3&&t==52))leque(e,Math.atan2(d.dy,d.dx),3,5.6,10,.4);return t>70},
  chama:(e,P,d,t)=>{if(t<24)e.flash=t%4<2?2:0;if(t==24){onda(e,1,0,13);onda(e,-1,0,13)}if(t==44){onda(e,1,0,13);onda(e,-1,0,13)}return t>64},
  lava:(e,P,d,t,f)=>{if(t==1){const n=f==3?5:3;for(let i=0;i<n;i++)zona(P.x+11+(i-(n-1)/2)*95,e.y+e.h-170,56,170,50+i*4,18,19,'#ff7a1a')}if(t<30)e.flash=t%4<2?2:0;return t>76}},
 soberano:{
  alma:(e,P,d,t,f)=>{if(t<26)e.flash=t%4<2?2:0;if(t==26||(f>=3&&t==44))leque(e,Math.atan2(d.dy,d.dx),f>=3?9:7,4.8,12,.2);return t>60},
  teleporta:(e,P,d,t)=>{if(t==1){e.hid=1;burst(e.x+28,e.y+46,30,['#c8a0ff','#fff'],6,30,5,0)}if(t==30){e.x=P.x+11+(Math.random()<.5?-1:1)*170-e.w/2;e.y=Math.max(e.y0-60,P.y-40);e.hid=0;burst(e.x+28,e.y+46,30,['#c8a0ff','#fff'],6,30,5,0);}
   if(t>30&&t<54)e.flash=t%4<2?2:0;if(t==54)anel(e,12,4,11,0);return t>74},
  laminas:(e,P,d,t,f)=>{if(t==1){const ys=[e.y0+78,e.y0+8,e.y0-70];for(const y of ys)zona(e.xc,y-8,2200,26,52,16,17,'#c8a0ff')}if(t<30)e.flash=t%4<2?2:0;return t>86},
  abismo:(e,P,d,t,f)=>{if(t==1){for(let i=-7;i<=7;i++)zona(e.xc+i*150,e.y0+60,70,110,40+Math.abs(i)*4,16,18,'#9a60ff')}if(t<30)e.flash=t%4<2?2:0;return t>100},
  meteoros:(e,P,d,t,f)=>{if(t%12==2&&t<120)zona(P.x+11+rnd(-300,300),e.y0-560,46,640,36,10,17,'#ffb0ff');if(t==60)anel(e,16,3.4,10,.2);return t>150}}};
const PLAN={ /* ataques sorteados em cada fase */
 drake:[['fan','dive'],['fan','dive','raios'],['anel','dive','raios','tempestade']],
 colosso:[['pisao','pedra'],['pisao','pedra','pilares','salto'],['pilares','salto','avalanche','rolar','pedra']],
 worm:[['emerge'],['emerge','veneno','emerge'],['emerge','rochas','veneno']],
 boss:[['carga','salto','tiros'],['carga','salto','tiros','chama'],['carga','salto','lava','chama','tiros']],
 soberano:[['alma','teleporta'],['alma','teleporta','laminas'],['alma','teleporta','abismo','laminas'],['meteoros','teleporta','abismo','laminas','alma']]};
function chefeAI(e,P){if(P.dead)return;const D=CHEFE[e.type],A=A_[e.type],voa=e.type=='drake'||e.type=='soberano',cx=e.x+e.w/2,cy=e.y+e.h/2,dx=P.x+11-cx,dy=P.y+20-cy,d={dx,dy,ad:Math.hypot(dx,dy)||1,cx,cy};
 if(e.type=='worm'&&e.fy==null){e.fy=e.y+e.h;e.y=e.fy;e.hid=1}
 if(e.type=='soberano'&&e.y0==null){e.y0=e.y;e.xc=e.x+e.w/2}
 if(!e.on){const gat=e.type=='soberano'?true:Math.abs(dx)<(voa?650:520)&&Math.abs(dy)<(voa?520:380);
  if(gat){e.on=1;e.ph=1;e.st=0;e.cd=70;G.boss=e;G.msg={t:240,a:D.nome,b:D.sub};G.banner=0;shake(10);const a=ARENA[e.type];if(a)sellar(a[0],a[1],a[2]);if(e.armor!==undefined&&e.type=='colosso')e.armor=1}
  else{if(!voa&&e.type!='worm')gnd(e,0);return}}
 const r=e.hp/e.maxhp,f=1+D.lim.filter(l=>r<=l).length;
 if(f>e.ph){e.ph=f;e.phT=80;e.st=0;e.cd=50;G.msg={t:160,a:D.nome+' – fase '+f,b:f==D.lim.length+1?'Fúria!':'Ele muda de postura'};shake(12);burst(cx,cy,40,[e.col,'#fff'],7,40,6,0);if(e.type=='colosso'||e.type=='boss'){e.armor=1;G.ft.push(new Float(cx,e.y-20,'Armadura!','#cfd6e8'))}if(e.type=='worm'){e.hid=1;e.y=e.fy}}
 if(e.phT>0){e.phT--;e.flash=e.phT%6<3?2:0;e.inv2=1;if(!voa&&e.type!='worm')gnd(e,0);if(voa&&e.type=='soberano'){e.hid=0}return}e.inv2=0;
 e.dir=dx>0?1:-1;e.mvx=0;
 if(e.wind>0){e.wind--;const w=e.wdir*1.7;if(livre(P.x+w,P.y,22,40))P.x+=w;if(e.wind%5==0)G.pa.push(new Particle(P.x+400*-e.wdir,P.y+rnd(-120,120),e.wdir*14,0,30,'rgba(255,255,255,.5)',3))}
 if(e.st==0){ /* movimento entre ataques */
  if(e.type=='drake'){e.x+=cl((P.x+11+Math.sin(G.tm/50)*240-cx)*.03,-4,4);e.y+=cl((Math.max(60,P.y-180)-cy)*.04,-4,4)}
  else if(e.type=='soberano'){e.x+=cl((e.xc+Math.sin(G.tm/70)*330-cx)*.03,-3,3);e.y+=cl((e.y0-30+Math.sin(G.tm/30)*14-e.y)*.05,-3,3)}
  else if(e.type=='worm'){e.hid=1;e.y=e.fy;e.x+=cl(dx*.05,-3.4,3.4);if(G.tm%4==0)burst(cx,e.fy,1,'#8a6a4a',2,20,5,.2)}
  else e.mvx=Math.sign(dx)*e.sp*(Math.abs(dx)>90?.6:0);
  e.cd--;if(e.cd<=0){const pl=PLAN[e.type][Math.min(f,PLAN[e.type].length)-1];e.at=pl[Math.floor(Math.random()*pl.length)];e.st=1;e.stt=0}}
 if(e.st==1){e.stt++;if(A[e.at](e,P,d,e.stt,f)){e.st=0;e.cd=Math.round((f>=3?34:f==2?50:68)*(e.type=='worm'?1.1:1));e.flash=0}}
 if(!voa&&e.type!='worm')gnd(e,e.mvx||0);
 if(e.type=='soberano'&&e.hid){}else if(!e.hid&&ovl(e,P)&&e.type!='worm')P.hurt(e.touch,Math.sign(dx)||1);else if(e.type=='worm'&&!e.hid&&ovl(e,P))P.hurt(e.touch,Math.sign(dx)||1)}
/* chefes invulneráveis na troca de fase */
const _hz=hurtEnemy;hurtEnemy=function(e,dmg,kx,kind){if(e.inv2||(e.type=='soberano'&&e.hid))return;return _hz(e,dmg,kx,kind)};
/* ---------- desenho do Colosso e do Soberano ---------- */
const _cd2=Enemy.prototype.draw;
Enemy.prototype.draw=function(){
 if(this.dead)return _cd2.call(this);
 if(this.type=='colosso'){const x=this.x,y=this.y,w=this.w,h=this.h,f=this.flash>0,t=G.tm,d=this.dir||1;g.save();g.translate(x+w/2,y+h);g.scale(d,1);
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,0,w*.5,6,0,0,6.28);g.fill();
  const c1=f?'#fff':'#7a7a88',c2=f?'#fff':'#5a5a68',c3=f?'#fff':'#9a9aaa';
  g.fillStyle=c2;g.fillRect(-34,-52,24,52);g.fillRect(10,-52,24,52);g.fillStyle=c1;g.beginPath();g.moveTo(-44,-50);g.lineTo(-38,-100);g.lineTo(38,-100);g.lineTo(44,-50);g.lineTo(30,-40);g.lineTo(-30,-40);g.fill();
  g.fillStyle=c3;g.fillRect(-30,-96,18,8);g.fillRect(8,-80,22,7);g.fillStyle=c2;g.fillRect(-64,-96,26,56+Math.sin(t/20)*3);g.fillRect(38,-96,26,56-Math.sin(t/20)*3);g.fillStyle=c1;g.fillRect(-68,-48,34,34);g.fillRect(34,-48,34,34);
  g.fillStyle=c1;g.beginPath();g.moveTo(-24,-100);g.lineTo(-18,-118);g.lineTo(18,-118);g.lineTo(24,-100);g.fill();
  g.fillStyle=f?'#f00':'#ff8a2a';g.fillRect(-12,-110,8,6);g.fillRect(6,-110,8,6);
  if(this.armor){g.strokeStyle='rgba(200,215,255,.7)';g.lineWidth=3;g.strokeRect(-46,-102,92,62)}
  g.restore();return}
 if(this.type=='soberano'){if(this.hid)return;const x=this.x+this.w/2,y=this.y,f=this.flash>0,t=G.tm,ph=this.ph||1;g.save();g.translate(x,y+this.h/2+Math.sin(t/14)*5);
  g.globalCompositeOperation='lighter';const gr=g.createRadialGradient(0,0,8,0,0,90);gr.addColorStop(0,'rgba(200,160,255,.45)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(0,0,90,0,6.28);g.fill();g.globalCompositeOperation='source-over';
  g.fillStyle=f?'#fff':'#2a1a4a';g.beginPath();g.moveTo(-26,46);g.lineTo(-18,-20);g.lineTo(18,-20);g.lineTo(26,46);g.lineTo(10,38);g.lineTo(0,50);g.lineTo(-10,38);g.fill();
  g.fillStyle=f?'#fff':'#4a2a7a';g.fillRect(-30,-24,60,10);g.fillStyle=f?'#fff':'#e8d8ff';g.beginPath();g.arc(0,-34,15,0,6.28);g.fill();g.fillStyle='#2a1a4a';g.fillRect(-9,-38,6,6);g.fillRect(3,-38,6,6);
  g.fillStyle=['#ffd36b','#ff8a3a','#ff3a3a','#ff00ff'][ph-1];g.fillRect(-8,-37,4,4);g.fillRect(4,-37,4,4);
  g.fillStyle=f?'#fff':'#c8a0ff';g.beginPath();g.moveTo(-14,-50);g.lineTo(-10,-64);g.lineTo(-4,-50);g.lineTo(0,-68);g.lineTo(4,-50);g.lineTo(10,-64);g.lineTo(14,-50);g.fill();
  for(let i=0;i<ph+2;i++){const a=t/30+i*6.283/(ph+2);g.fillStyle='rgba(200,230,255,.8)';g.beginPath();g.arc(Math.cos(a)*48,Math.sin(a)*22+6,4,0,6.28);g.fill()}
  g.restore();return}
 return _cd2.call(this)};
/* ---------- integração: HUD do chefe, almas, portão e arena final ---------- */
const _bh=hud;
hud=function(){if(G.fin){g.fillStyle='rgba(50,0,80,.28)';g.fillRect(0,0,VW,VH)}_bh();const b=G.boss;if(b&&!b.dead&&(CHEFE[b.type]||MINI_D[b.type])){const D=CHEFE[b.type]||MINI_D[b.type],n=D.lim.length+1;
  g.fillStyle='#0e0b16';g.fillRect(VW/2-214,12,428,44);pill(VW/2-212,12,424,34,9,'rgba(10,8,18,.92)','#8a6a2a');barra(VW/2-204,28,408,12,b.hp/b.maxhp,'#c070ff','#5a1fa0');
  for(const l of D.lim){g.fillStyle='#fff';g.fillRect(VW/2-204+408*l,27,2,14)}
  texto(D.nome+'  ·  fase '+(b.ph||1)+'/'+n,VW/2,24,'center',12)}
 if(G.fin&&G.pl){const P=G.pl,k=P.wi==0?P.v0||'sword':'outra',c=G.cls=='sem'?({sword:'esp',katana:'sam',dagger:'arc'})[k]:null;
  const tx=G.cls!='sem'?'Joguem com a Sem Classe para libertar novas classes':c?(unlocked().includes(c)?'Classe já liberada: ':'Golpe final com '+(ARMA_NOME[k]||'')+' libera: ')+CLASSES[c].n:'Use espada, katana ou adaga no golpe final para libertar uma classe';
  pill(VW/2-230,60,460,22,8,'rgba(10,8,18,.85)','#8a6a2a');texto(tx,VW/2,76,'center',12,c&&!unlocked().includes(c)?'#ffe27a':'#d8c8e8')}};
const _ent=Enemy.prototype.update;
Enemy.prototype.update=function(){if(CHEFE[this.type]&&!this.dead){if(this.flash>0)this.flash--;return chefeAI(this,G.pl)}if(MINI_D[this.type]&&!this.dead){if(this.flash>0)this.flash--;return miniAI(this,G.pl)}return _ent.call(this)};
/* a morte dos chefes principais dá uma alma; o final encerra o jogo */
const _hd=hurtEnemy;
hurtEnemy=function(e,dmg,kx,kind){const was=e.dead;_hd(e,dmg,kx,kind);if(!was&&e.dead&&(e.main||e.final)){abrirArena();G.boss=null;if(e.final)vitoriaFinal(e)}};
function entrarFinal(){const P=G.pl;if(G.fin)return;const L=G.lv,F=FL[2];G.fin=1;
 P.x=1340*T;P.y=F*T-41;P.vx=P.vy=0;P.sp={x:P.x,y:P.y};G.cam.x=1325*T;
 const e=new Enemy('soberano',1380,F-4);e.hp=e.maxhp=ETYPES.soberano.hp;e.x=1375*T;e.y=(F-8)*T;e.hid=0;G.en=G.en.filter(x=>x.type!='soberano');G.en.push(e);e.on=0;
 G.msg={t:200,a:'A arena final',b:'Derrote o Soberano das Almas'};shake(10)}
function sairFinal(){G.fin=0;G.en=G.en.filter(e=>e.type!='soberano')}
function vitoriaFinal(e){let msg='';const P=G.pl,c=G.cls=='sem'?classeDoGolpe({v0:e.lastV}):null;
 if(c&&e.lastV!='outra'&&unlockClass(c))msg='Nova classe liberada: '+CLASSES[c].n+'!';
 else if(G.cls=='sem'&&(!c||e.lastV=='outra'))msg='Para libertar uma classe, vença o Soberano com a espada, a katana ou a adaga.';
 G.msg={t:400,a:'O Soberano das Almas caiu!',b:msg||'Você zerou o jogo!'};G.winT=170;G.fim=msg}
/* reinício das lutas quando o jogador cai */
const _cu3=Player.prototype.update;
Player.prototype.update=function(){const r=_cu3.call(this);
 if(this.dead){for(const e of G.en)if((CHEFE[e.type]||MINI_D[e.type])&&e.on&&!e.dead){e.on=0;e.hp=e.maxhp;e.ph=1;e.st=0;e.phT=0;e.hid=e.type=='worm'?1:0;e.wind=0;if(e.type=='soberano')e.x=e.xc-e.w/2;if(e.armor!==undefined&&e.type!='soberano')e.armor=1;if(G.boss===e)G.boss=null}
  abrirArena();if(G.fin){sairFinal()}G.pr=G.pr.filter(p=>p.type!='zona'&&p.type!='rocha')}
 else if(G.fin&&G.souls>=4&&this.x<1300*T&&!G.winT)sairFinal();
 return r};
