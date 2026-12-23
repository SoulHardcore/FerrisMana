'use strict';
const G={st:'title',tm:0,cam:{x:0,y:0},sh:0,hs:0,zone:0,banner:0,tip:'',tipT:0,msg:{t:0},boss:null,souls:0,winT:0,near:null,lv:null,pl:null,en:[],pr:[],pa:[],ft:[]};
const shake=n=>{G.sh=Math.max(G.sh,n)};
const tip=s=>{G.tip=s;G.tipT=90};
class Particle{constructor(x,y,vx,vy,l,c,s,gr=.1){Object.assign(this,{x,y,vx,vy,l,m:l,c,s,gr})}
 update(){this.x+=this.vx;this.y+=this.vy;this.vy+=this.gr;this.l--}
 draw(){g.globalAlpha=Math.max(0,this.l/this.m);g.fillStyle=this.c;g.fillRect(this.x-this.s/2,this.y-this.s/2,this.s,this.s);g.globalAlpha=1}}
const burst=(x,y,n,col,sp=3,l=30,s=4,gr=.1)=>{for(let i=0;i<n;i++){const a=rnd(0,6.28),v=rnd(.3,1)*sp;G.pa.push(new Particle(x,y,Math.cos(a)*v,Math.sin(a)*v,l*rnd(.6,1),Array.isArray(col)?col[i%col.length]:col,rnd(2,s),gr))}};
class Float{constructor(x,y,t,c,l=50){Object.assign(this,{x,y,t,c,l})}
 update(){this.y-=.8;this.l--}
 draw(){g.globalAlpha=Math.min(1,this.l/20);g.fillStyle=this.c;g.strokeStyle='#000';g.lineWidth=3;g.font='bold 16px Georgia';g.textAlign='center';g.strokeText(this.t,this.x,this.y);g.fillText(this.t,this.x,this.y);g.globalAlpha=1;g.lineWidth=1}}

/* Física: colisão AABB por eixos, com subida automática de degraus de 1 bloco */
function moveBody(b){const L=G.lv,d=b.vx,og=b.onG;b.x+=b.vx;b.wall=0;
 if(b.onG&&d){const fc=Math.floor((d>0?b.x+b.w:b.x)/T),fr=Math.floor((b.y+b.h-1)/T);
  if(L.solid(fc,fr)&&!L.solid(fc,fr-1)&&!L.solid(fc,fr-2)&&!L.solid(fc,fr-3))b.y=fr*T-b.h}
 let c0=Math.floor(b.x/T),c1=Math.floor((b.x+b.w-.01)/T),r0=Math.floor(b.y/T),r1=Math.floor((b.y+b.h-.01)/T);
 const r1h=Math.floor((b.y+b.h-5)/T); /* tolerância de 5px nos pés: degraus e rampas não empurram o corpo para trás */
 for(let r=r0;r<=Math.max(r0,r1h);r++)for(let c=c0;c<=c1;c++)if(L.solid(c,r)){if(d>0)b.x=c*T-b.w;else if(d<0)b.x=(c+1)*T;b.wall=1}
 b.y+=b.vy;b.onG=0;
 c0=Math.floor(b.x/T);c1=Math.floor((b.x+b.w-.01)/T);r0=Math.floor(b.y/T);r1=Math.floor((b.y+b.h-.01)/T);
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)if(L.solid(c,r)){if(b.vy>0){b.y=r*T-b.h;b.onG=1}else if(b.vy<0)b.y=(r+1)*T;b.vy=0}
 /* rampas (tiles 7 e 8): o chão segue a diagonal; ao descer, o corpo gruda na rampa */
 if(b.vy>=0){const bx=b.x+b.w/2,cc=Math.floor(bx/T),lx=bx-cc*T;
  for(let k=0;k<2;k++){const r=Math.floor((b.y+b.h-1)/T)+k,t=L.at(cc,r);if(t==7||t==8){const sy=r*T+T-(t==7?lx:T-lx);if(b.y+b.h>=sy-(og?10:0)){b.y=sy-b.h;b.vy=0;b.onG=1;
    /* se o pé de trás ainda está sobre um bloco mais alto, o corpo fica em cima dele (sem afundar na parede) */
    for(let q=0;q<2;q++){const rb=Math.floor((b.y+b.h-.01)/T),ca=Math.floor(b.x/T),cb=Math.floor((b.x+b.w-.01)/T);if((L.solid(ca,rb)||L.solid(cb,rb))&&!(L.solid(ca,rb-1)&&L.solid(cb,rb-1)))b.y=rb*T-b.h}
    break}}}}}

class Weapon{constructor(n,o){this.n=n;Object.assign(this,o)}}
class Magic{constructor(n,cost,col,k){Object.assign(this,{n,cost,col,k})}}
const WEAPONS=[new Weapon('Espada',{dur:14,hitAt:4,reach:46,rd:24,dmg:10,kb:3}),new Weapon('Lança',{dur:10,hitAt:3,reach:82,rd:12,dmg:6,kb:2}),new Weapon('Machado',{dur:34,hitAt:15,reach:42,rd:28,dmg:28,kb:6,axe:1})];
const MAGICS=[new Magic('Fogo',20,'#ff7a2a','fire'),new Magic('Gelo',15,'#8ee8ff','ice'),new Magic('Cura',30,'#7dff9a','heal')];
const WK=['sword','spear','axe'];
function drawWeapon(wi,ang,ext=0){g.save();g.rotate(ang);g.translate(0,-ext);
 if(wi==0){g.fillStyle='#5a3a20';g.fillRect(-2,0,4,9);g.fillStyle='#d4af37';g.fillRect(-7,-2,14,3);g.fillStyle='#dfe8f5';g.beginPath();g.moveTo(-3,-2);g.lineTo(0,-36);g.lineTo(3,-2);g.fill()}
 else if(wi==1){g.fillStyle='#7a5a3a';g.fillRect(-1.5,-44,3,62);g.fillStyle='#dfe8f5';g.beginPath();g.moveTo(-5,-44);g.lineTo(0,-62);g.lineTo(5,-44);g.fill()}
 else{g.fillStyle='#7a5a3a';g.fillRect(-2,-34,4,46);g.fillStyle='#b8c4d4';g.beginPath();g.moveTo(2,-36);g.lineTo(20,-42);g.lineTo(20,-16);g.lineTo(2,-22);g.fill();g.fillStyle='#fff';g.fillRect(18,-40,2,22)}
 g.restore()}

/* Projéteis: fogo, gelo, flechas, fogo inimigo e armas arremessadas */
class Proj{
 constructor(o){Object.assign(this,{vx:0,vy:0,t:0,w:10,h:10,dmg:0,own:'p',hits:new Set(),dead:0,state:0,rot:0},o)}
 box(){return{x:this.x-this.w/2,y:this.y-this.h/2,w:this.w,h:this.h}}
 update(){this.t++;const t=this.type,P=G.pl;
  if(t=='spear'||t=='axe')return this.throwUpd();
  if(t=='bomb')this.vy+=.28;this.x+=this.vx;this.y+=this.vy;
  if(t=='fire'||t=='efire')burst(this.x,this.y,1,t=='fire'?['#ff7a2a','#ffd35a']:['#b04aff','#ff6ad0'],1.2,18,6,-.02);
  if(G.lv.solid(Math.floor(this.x/T),Math.floor(this.y/T))||this.t>160)return this.end();
  if(this.own=='p'){for(const e of G.en)if(!e.dead&&!e.hid&&ovl(this.box(),e)){
    if(t=='ice'){hurtEnemy(e,this.dmg,this.vx>0?2:-2,'ice');e.slow=200;burst(this.x,this.y,10,['#cdf4ff','#8ee8ff'],3,25);this.dead=1}else this.end();return}}
  else if(ovl(this.box(),P)){P.hurt(this.dmg,Math.sign(this.vx));this.end()}}
 end(){this.dead=1;const t=this.type;
  if(t=='fire'||t=='efire'){burst(this.x,this.y,26,t=='fire'?['#ff5a1a','#ffb040','#fff2b0']:['#b04aff','#ff6ad0'],5,35,7,.1);shake(4);
   if(t=='fire'){for(const e of G.en)if(!e.dead&&Math.hypot(e.x+e.w/2-this.x,e.y+e.h/2-this.y)<70){hurtEnemy(e,this.dmg,Math.sign(e.x-this.x)*4,'fire');e.burn=120}
    for(const b of[{x:this.x-10,y:this.y-10,w:20,h:20},{x:this.x-T,y:this.y-1,w:T*2,h:2}])G.lv.breakRect(b,'fire')}
   else if(Math.hypot(G.pl.x+11-this.x,G.pl.y+20-this.y)<50)G.pl.hurt(this.dmg,Math.sign(this.vx))}
  else if(t=='bomb'){burst(this.x,this.y,24,['#ff5a1a','#ffcc55','#fff2b0'],5,30,6,.1);shake(5);if(Math.hypot(G.pl.x+11-this.x,G.pl.y+20-this.y)<64)G.pl.hurt(this.dmg,Math.sign(this.vx))}
  else burst(this.x,this.y,6,'#cdf4ff',3,20)}
 throwUpd(){const P=G.pl;
  if(this.state==0){this.x+=this.vx;this.y+=this.vy;
   if(this.type=='axe'){this.vy+=.3;this.rot+=.5;G.lv.breakRect(this.box(),'axe')}
   const wall=G.lv.solid(Math.floor(this.x/T),Math.floor(this.y/T));
   if(wall||(this.type=='spear'?Math.hypot(this.x-this.x0,this.y-this.y0)>380:this.t>38)){this.state=1;this.hits.clear()}}
  else{const dx=P.x+11-this.x,dy=P.y+20-this.y,d=Math.hypot(dx,dy)||1;this.vx=dx/d*15;this.vy=dy/d*15;this.x+=this.vx;this.y+=this.vy;this.rot+=.5;
   if(d<24){this.dead=1;P.thrown=null;burst(P.x+11,P.y+20,10,['#ffe27a','#fff'],3,20)}}
  for(const e of G.en)if(!e.dead&&!e.hid&&!this.hits.has(e)&&ovl(this.box(),e)){this.hits.add(e);hurtEnemy(e,this.dmg,Math.sign(this.vx)*5,this.type=='axe'?'axe':'phys');P.mp=Math.min(P.mmx,P.mp+5);if(this.type=='axe')shake(6)}}
 draw(){const t=this.type;g.save();g.translate(this.x,this.y);
  if(t=='fire'||t=='efire'){g.globalCompositeOperation='lighter';const r=g.createRadialGradient(0,0,0,0,0,22);r.addColorStop(0,t=='fire'?'#fff4c0':'#ffd0ff');r.addColorStop(.4,t=='fire'?'#ff7a2a':'#b04aff');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,22,0,6.28);g.fill()}
  else if(t=='ice'){g.rotate(Math.atan2(this.vy,this.vx));g.fillStyle='#d8f6ff';g.beginPath();g.moveTo(12,0);g.lineTo(0,-5);g.lineTo(-10,0);g.lineTo(0,5);g.fill()}
  else if(t=='bomb'){g.fillStyle='#222';g.beginPath();g.arc(0,0,7,0,6.28);g.fill();g.fillStyle=G.tm%6<3?'#ffcc55':'#ff6a2a';g.fillRect(-1,-12,3,6)}
  else if(t=='arrow'){g.rotate(Math.atan2(this.vy,this.vx));g.fillStyle='#8a6a4a';g.fillRect(-10,-1,18,2);g.fillStyle='#ddd';g.fillRect(8,-3,5,6)}
  else if(t=='spear'){g.rotate(Math.atan2(this.vy,this.vx));g.fillStyle='#7a5a3a';g.fillRect(-26,-1.5,40,3);g.fillStyle='#e8f0ff';g.beginPath();g.moveTo(14,-5);g.lineTo(26,0);g.lineTo(14,5);g.fill()}
  else{g.rotate(this.rot);drawWeapon(2,0,-4)}
  g.restore()}}

/* Inimigos e chefes */
const ETYPES={sword:{w:24,h:40,hp:30,col:'#c9553a',sp:1.4,touch:5},archer:{w:22,h:38,hp:20,col:'#6aa84f',sp:.9,touch:4},golem:{w:44,h:58,hp:90,col:'#8a8a99',sp:.7,armor:1,touch:8},
 boss:{w:68,h:88,hp:420,col:'#9b3dff',sp:2,boss:1,touch:14},drake:{w:84,h:50,hp:520,col:'#d04a2a',sp:2.4,touch:14,mini:1},worm:{w:72,h:72,hp:700,col:'#8a6a4a',sp:3,touch:14,mini:1,hid:1},
 bat:{w:24,h:22,hp:16,col:'#7a4aa0',sp:1,touch:6},mage:{w:22,h:40,hp:26,col:'#6a3ab0',sp:.8,touch:5},boar:{w:46,h:34,hp:70,col:'#8a5a3a',sp:1.2,touch:10},imp:{w:24,h:34,hp:32,col:'#e0402a',sp:1.1,touch:5}};
function hurtEnemy(e,dmg,kx,kind){if(e.dead||e.hid)return;let d=dmg;
 if(e.armor){if(kind=='axe'){e.armor=0;burst(e.x+e.w/2,e.y+20,18,['#aaa','#666'],5,30,6);G.ft.push(new Float(e.x+e.w/2,e.y-14,'Armadura quebrada!','#ffd36b'))}else d*=.4}
 e.hp-=d;e.flash=6;e.kx=e.boss?kx*.15:kx*1.2;e.act=0;
 G.ft.push(new Float(e.x+e.w/2+rnd(-8,8),e.y,Math.round(d),kind=='fire'?'#ff9a3a':kind=='ice'?'#9fe8ff':'#fff'));
 burst(e.x+e.w/2,e.y+e.h/2,6,e.col,3,20);
 if(e.hp<=0){e.dead=1;G.pl.gain(e.xp,e.gold,e.x+e.w/2,e.y);burst(e.x+e.w/2,e.y+e.h/2,e.boss?80:24,[e.col,'#fff','#ffcc55'],e.boss?8:5,45,7);shake(e.boss||e.mini?14:5);
  if(e.main){G.souls++;G.boss=null;G.msg={t:260,a:'Alma coletada ('+G.souls+'/4)',b:G.souls>=4?'Volte ao início: o portão se abrirá':'Derrote os outros chefes'}}}}
class Enemy{
 constructor(type,c,r){const D=ETYPES[type];Object.assign(this,D,{type,x:c*T,y:r*T+T-D.h,maxhp:D.hp,xp:D.hp,gold:Math.round(D.hp/4),vx:0,vy:0,dir:-1,cd:60,flash:0,slow:0,kx:0,st:0,stt:0,dead:0,burn:0,act:0,on:0})}
 edge(){const t=G.lv.at(Math.floor((this.x+(this.dir>0?this.w+6:-6))/T),Math.floor((this.y+this.h+4)/T));return t==0}
 shoot(x,y,a,sp,dmg=10){G.pr.push(new Proj({type:'efire',own:'e',x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,dmg,w:18,h:18}))}
 miniAI(P){const dr=this.type=='drake';
  if(this.fy==null&&!dr){this.fy=this.y+this.h;this.y=this.fy}
  const cx=this.x+this.w/2,cy=this.y+this.h/2,dx=P.x+11-cx,dy=P.y+20-cy,ad=Math.hypot(dx,dy)||1;this.cd--;
  if(!this.on){if(Math.abs(dx)<(dr?650:380)&&Math.abs(dy)<(dr?520:240)){this.on=1;G.boss=this;G.msg={t:200,a:dr?'Dragão das Alturas':'Verme das Profundezas',b:'Chefão!'};shake(8)}else return}
  if(dr){
   if(this.st==0){this.x+=cl((P.x+11+Math.sin(G.tm/50)*240-cx)*.03,-4,4);this.y+=cl((Math.max(60,P.y-180)-cy)*.04,-4,4);
    if(this.cd<=0){if(Math.random()<.45){this.st=1;this.stt=0;this.cd=110}else{for(const s of[-.25,0,.25])this.shoot(cx,cy,Math.atan2(dy,dx)+s,5);this.cd=70}}}
   else{this.stt++;if(this.stt<25)this.flash=this.stt%4<2?2:0;else{if(this.stt==25){this.sx=dx/ad*10;this.sy=dy/ad*10}if(this.stt<65){this.x+=this.sx;this.y+=this.sy}else this.st=0}}}
  else{
   if(this.st==0){this.hid=1;this.y=this.fy;this.x+=cl(dx*.05,-3.2,3.2);if(G.tm%4==0)burst(cx,this.fy,1,'#8a6a4a',2,20,5,.2);if(this.cd<=0&&Math.abs(dx)<50){this.st=1;this.stt=0}}
   else if(this.st==1){this.stt++;this.hid=0;this.y=this.fy-cl(this.stt*5,0,this.h);if(this.stt==1){burst(cx,this.fy,30,['#8a6a4a','#5a4030'],6,35,6,.3);shake(8);if(Math.abs(dx)<60&&P.onG)P.hurt(14,Math.sign(dx))}if(this.stt>14){this.st=2;this.stt=0}}
   else if(this.st==2){this.stt++;if(this.stt%45==20)for(const s of[-.4,0,.4])this.shoot(cx,this.y+14,Math.atan2(dy,dx)+s,5);if(this.stt>150){this.st=3;this.stt=0}}
   else{this.stt++;this.y=this.fy-this.h+cl(this.stt*5,0,this.h);if(this.stt>14){this.st=0;this.cd=100;this.hid=1}}}
  if(!this.hid&&ovl(this,P))P.hurt(this.touch,Math.sign(dx)||1)}
 batAI(P){const cx=this.x+this.w/2,cy=this.y+this.h/2,dx=P.x+11-cx,dy=P.y+20-cy,ad=Math.hypot(dx,dy)||1;this.cd--;
  if(this.slow>0)this.slow--;const k=this.slow>0?.4:1;
  if(ad>560){this.y+=Math.sin(G.tm/20+this.x)*.4;return}
  if(this.st==0){this.x+=cl(dx*.02,-2,2)*k;this.y+=cl((dy-110)*.03+Math.sin(G.tm/9+this.x),-2.5,2.5)*k;this.dir=dx>0?1:-1;if(this.cd<=0&&Math.abs(dx)<280){this.st=1;this.stt=0;this.sx=dx/ad*7.5;this.sy=dy/ad*7.5}}
  else{this.stt++;if(this.stt<14)this.flash=this.stt%4<2?1:0;else if(this.stt<46){this.x+=this.sx*k;this.y+=this.sy*k}else{this.st=0;this.cd=70}}
  if(ovl(this,P))P.hurt(this.touch,Math.sign(dx)||1)}
 update(){if(this.dead)return;const P=G.pl;if(this.flash>0)this.flash--;
  if(this.mini)return this.miniAI(P);if(this.type=='bat')return this.batAI(P);
  const sp=this.sp*(this.slow>0?.4:1);if(this.slow>0)this.slow--;
  if(this.burn>0){this.burn--;if(this.burn%30==0)hurtEnemy(this,3,0,'fire')}
  const dx=P.x+11-(this.x+this.w/2),dy=P.y+20-(this.y+this.h/2),ad=Math.abs(dx),sx=Math.sign(dx)||1,t=this.type;let mv=0;this.cd--;
  if(t=='sword'){
   if(this.act>0){this.act--;if(this.act==8){const b={x:sx>0?this.x+this.w:this.x-32,y:this.y,w:32,h:this.h};if(ovl(b,P))P.hurt(10,sx);burst(b.x+16,this.y+20,6,'#fff',3,10)}}
   else if(ad<300&&Math.abs(dy)<90){this.dir=sx;if(ad>38){if(!this.edge())mv=sp*this.dir}else if(this.cd<=0){this.act=22;this.cd=70}}
   else{mv=sp*.6*this.dir;if(this.wall||this.edge())this.dir*=-1}}
  else if(t=='archer'){this.dir=sx;
   if(ad<400&&Math.abs(dy)<150){if(ad<130&&!this.edge())mv=-sp*sx;
    if(this.cd<=0){G.pr.push(new Proj({type:'arrow',own:'e',x:this.x+this.w/2,y:this.y+14,vx:sx*6,vy:cl(dy/ad,-.5,.5)*6,dmg:8,w:12,h:5}));this.cd=100}}}
  else if(t=='golem'){
   if(this.act>0){this.act--;if(this.act==14){burst(this.x+this.w/2,this.y+this.h,16,'#999',4,20,5);shake(6);if(ad<100&&P.onG)P.hurt(16,sx)}}
   else if(ad<420&&Math.abs(dy)<100){this.dir=sx;if(ad>60){if(!this.edge())mv=sp*sx}else if(this.cd<=0){this.act=36;this.cd=110}}
   else{mv=sp*.5*this.dir;if(this.wall||this.edge())this.dir*=-1}}
  else if(t=='mage'){this.dir=sx;
   if(this.act>0){this.act--;if(this.act==0){const a=Math.atan2(dy,dx);for(const s of[-.3,0,.3])this.shoot(this.x+11,this.y+14,a+s,4.2,9)}}
   else if(ad<460&&Math.abs(dy)<200){if(ad<140&&this.cd<=0){const nx=this.x-sx*220;if(!G.lv.solid(Math.floor(nx/T),Math.floor((this.y+this.h/2)/T))&&G.lv.solid(Math.floor(nx/T),Math.floor((this.y+this.h+4)/T))){burst(this.x+11,this.y+20,16,['#b04aff','#fff'],4,25,5,0);this.x=nx;burst(this.x+11,this.y+20,16,['#b04aff','#fff'],4,25,5,0);this.cd=80}}
    else if(this.cd<=0){this.act=26;this.cd=120}}}
  else if(t=='boar'){
   if(this.st==0){this.dir=sx;if(ad<420&&Math.abs(dy)<90){mv=sp*.4*sx;if(this.cd<=0){this.st=1;this.stt=0;this.cdir=sx}}else{mv=sp*.5*this.dir;if(this.wall||this.edge())this.dir*=-1}}
   else if(this.st==1){this.stt++;this.dir=this.cdir;if(this.stt%6<3)this.flash=2;if(this.stt>30){this.st=2;this.stt=0}}
   else if(this.st==2){this.stt++;mv=this.cdir*7;if(this.wall||this.edge()||this.stt>46){if(this.wall){shake(6);burst(this.x+23,this.y+20,12,['#bbb','#fff'],4,20,5)}this.st=3;this.stt=0;this.cd=90}}
   else{this.stt++;if(this.stt>50)this.st=0}}
  else if(t=='imp'){this.dir=sx;if(ad<520&&Math.abs(dy)<260){if(ad<150)mv=-sp*sx;else if(ad>340)mv=sp*sx*.6;if(this.cd<=0){const T0=45;G.pr.push(new Proj({type:'bomb',own:'e',x:this.x+12,y:this.y+8,vx:dx/T0,vy:dy/T0-.14*T0,dmg:12,w:14,h:14}));this.cd=110}}}
  else{ /* Guardião da Forja */
   if(!this.on){if(Math.abs(P.x-this.x)<640&&Math.abs(P.y-this.y)<400){this.on=1;G.boss=this;shake(8);G.banner=200}this.vy=Math.min(14,this.vy+.62);moveBody(this);return}
   const ph=this.hp<this.maxhp/2?2:1,rate=ph==2?.65:1;
   if(this.st==0){this.dir=sx;mv=sp*.5*sx;if(this.cd<=0){this.st=1+Math.floor(Math.random()*3);this.stt=0;this.cd=Math.round(60*rate)}}
   else if(this.st==1){this.stt++;if(this.stt==1)this.cdir=sx;if(this.stt<22){if(this.stt%4<2)this.flash=2}else if(this.stt<62)mv=this.cdir*(ph==2?7:5.5);else this.st=0}
   else if(this.st==2){this.stt++;if(this.stt==1){this.vy=-15;this.jx=sx}if(!this.onG||this.stt<6)mv=this.jx*Math.min(4.5,ad/18);
    if(this.stt>6&&this.onG){burst(this.x+34,this.y+88,30,['#bbb','#9b3dff'],6,30,6);shake(11);if(P.onG&&ad<220)P.hurt(16,sx);this.st=0}}
   else{this.stt++;this.dir=sx;if(this.stt==22||(ph==2&&this.stt==40))for(const i of[-1,0,1])G.pr.push(new Proj({type:'efire',own:'e',x:this.x+34,y:this.y+30,vx:sx*5.5,vy:i*1.8,dmg:10,w:18,h:18}));if(this.stt>62)this.st=0}}
  this.vx=mv+this.kx;this.kx*=.8;if(Math.abs(this.kx)<.2)this.kx=0;
  this.vy=Math.min(14,this.vy+.62);moveBody(this);
  if(ovl(this,P))P.hurt(this.touch,sx)}
 draw(){if(this.dead)return;const f=this.flash>0,c=f?'#fff':this.col,x=this.x,y=this.y,w=this.w,h=this.h,d=this.dir,t=this.type;
  g.save();
  if(this.mini){const dr=t=='drake';
   if(dr){const fl=Math.sin(G.tm/6)*16;g.translate(x+w/2,y+h/2);g.scale(G.pl.x>x?1:-1,1);g.fillStyle=f?c:'#7a1e12';g.beginPath();g.moveTo(-8,-4);g.lineTo(-64,-46-fl);g.lineTo(-30,0);g.lineTo(-72,18+fl);g.lineTo(-6,10);g.fill();g.beginPath();g.moveTo(-34,0);g.lineTo(-80,8);g.lineTo(-34,10);g.fill();
    g.fillStyle=c;g.beginPath();g.ellipse(0,0,38,19,0,0,6.28);g.fill();g.beginPath();g.ellipse(38,-8,17,12,0,0,6.28);g.fill();g.fillStyle=f?c:'#a82a1a';g.beginPath();g.moveTo(6,-8);g.lineTo(52,-54+fl);g.lineTo(34,-4);g.fill();g.fillStyle='#ffd36b';g.fillRect(42,-13,6,5)}
   else if(this.hid){g.fillStyle='#4a3424';g.beginPath();g.ellipse(x+w/2,this.fy,36,9,0,Math.PI,0);g.fill()}
   else{g.beginPath();g.rect(x,y,w,this.fy-y);g.clip();g.fillStyle=c;g.fillRect(x,y,w,h);g.fillStyle=f?c:'#6a4a30';for(let i=0;i<4;i++)g.fillRect(x,y+i*18+6,w,4);g.fillStyle='#ffd36b';g.fillRect(x+16,y+14,8,8);g.fillRect(x+w-24,y+14,8,8);g.fillStyle='#300';g.fillRect(x+14,y+34,w-28,14)}
   g.restore();return}
  g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(x+w/2,y+h,t=='bat'?.1:w*.6,4,0,0,6.28);g.fill();
  if(t=='sword'){g.fillStyle=f?c:'#3a2a2a';g.fillRect(x+3,y+28,8,12);g.fillRect(x+13,y+28,8,12);g.fillStyle=c;g.fillRect(x+2,y+10,20,20);g.fillStyle=f?c:'#555';g.fillRect(x+4,y,16,11);g.fillStyle='#ffd24a';g.fillRect(x+(d>0?13:5),y+4,4,3);
   g.save();g.translate(x+12+d*10,y+20);g.scale(d,1);drawWeapon(0,this.act>0?(2.6-(22-this.act)/22*2.4):.6);g.restore()}
  else if(t=='archer'){g.fillStyle=f?c:'#2a3a2a';g.fillRect(x+4,y+26,6,12);g.fillRect(x+12,y+26,6,12);g.fillStyle=c;g.fillRect(x+3,y+10,16,17);g.fillStyle=f?c:'#3a5a2a';g.beginPath();g.moveTo(x+1,y+12);g.lineTo(x+11,y-2);g.lineTo(x+21,y+12);g.fill();g.fillStyle='#ffd24a';g.fillRect(x+(d>0?12:6),y+8,3,3);
   g.strokeStyle='#8a6a4a';g.lineWidth=3;g.beginPath();g.arc(x+11+d*12,y+20,12,d>0?-1.2:1.94,d>0?1.2:4.34);g.stroke();g.lineWidth=1}
  else if(t=='golem'){g.fillStyle=f?c:'#555566';g.fillRect(x+4,y+40,14,18);g.fillRect(x+26,y+40,14,18);g.fillStyle=c;g.fillRect(x,y+12,w,32);g.fillRect(x+8,y,28,16);g.fillStyle=f?c:'#6a6a7a';g.fillRect(x-8,y+14,10,30);g.fillRect(x+w-2,y+14,10,30);g.fillStyle='#ff5a1a';g.fillRect(x+12,y+6,6,5);g.fillRect(x+24,y+6,6,5);
   if(this.armor){g.strokeStyle='#d4d9e6';g.lineWidth=3;g.strokeRect(x+2,y+14,w-4,28);g.lineWidth=1}}
  else if(t=='bat'){const fl=Math.sin(G.tm/2.5+x)*10;g.fillStyle=f?c:'#3a2a50';g.beginPath();g.moveTo(x+w/2,y+6);g.lineTo(x-14,y-6+fl);g.lineTo(x+2,y+10);g.lineTo(x-6,y+16);g.lineTo(x+w/2,y+14);g.lineTo(x+w+6,y+16);g.lineTo(x+w-2,y+10);g.lineTo(x+w+14,y-6+fl);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(x+w/2,y+11,8,9,0,0,6.28);g.fill();g.fillStyle='#ff4a4a';g.fillRect(x+w/2-5,y+8,3,3);g.fillRect(x+w/2+2,y+8,3,3)}
  else if(t=='mage'){g.fillStyle=f?c:'#2a1450';g.beginPath();g.moveTo(x+11,y+2);g.lineTo(x+22,y+40);g.lineTo(x,y+40);g.fill();g.fillStyle=c;g.beginPath();g.moveTo(x+11,y-6);g.lineTo(x+20,y+14);g.lineTo(x+2,y+14);g.fill();g.fillStyle='#ffd36b';g.fillRect(x+(d>0?11:6),y+8,4,3);g.strokeStyle='#8a6a4a';g.lineWidth=3;g.beginPath();g.moveTo(x+11+d*14,y+40);g.lineTo(x+11+d*14,y+6);g.stroke();g.lineWidth=1;g.fillStyle=this.act>0?'#fff':'#d27bff';g.beginPath();g.arc(x+11+d*14,y+4,this.act>0?7:4,0,6.28);g.fill()}
  else if(t=='boar'){g.fillStyle=f?c:'#3a2418';g.fillRect(x+6,y+24,7,10);g.fillRect(x+w-13,y+24,7,10);g.fillStyle=c;g.beginPath();g.ellipse(x+w/2,y+18,w/2,15,0,0,6.28);g.fill();g.fillStyle=f?c:'#5a3a22';g.fillRect(x+(d>0?w-14:4),y+4,10,8);g.fillStyle='#f4ead0';g.beginPath();g.moveTo(x+(d>0?w-2:2),y+22);g.lineTo(x+(d>0?w+8:-8),y+14);g.lineTo(x+(d>0?w-8:8),y+26);g.fill();g.fillStyle=this.st==1?'#fff':'#ff4a3a';g.fillRect(x+(d>0?w-12:8),y+13,4,4)}
  else if(t=='imp'){g.fillStyle=f?c:'#5a1810';g.fillRect(x+5,y+26,5,8);g.fillRect(x+14,y+26,5,8);g.fillStyle=c;g.fillRect(x+3,y+12,18,16);g.beginPath();g.arc(x+12,y+8,9,0,6.28);g.fill();g.beginPath();g.moveTo(x+4,y+2);g.lineTo(x+2,y-8);g.lineTo(x+9,y);g.moveTo(x+20,y+2);g.lineTo(x+22,y-8);g.lineTo(x+15,y);g.fill();g.fillStyle='#ffe27a';g.fillRect(x+(d>0?13:6),y+6,4,4);g.strokeStyle=c;g.lineWidth=3;g.beginPath();g.moveTo(x+(d>0?3:21),y+24);g.quadraticCurveTo(x+(d>0?-8:32),y+22,x+(d>0?-4:28),y+32);g.stroke();g.lineWidth=1}
  else{const a=this.st==1&&this.stt<22;g.fillStyle=f?c:'#2a1040';g.fillRect(x+8,y+58,20,30);g.fillRect(x+40,y+58,20,30);g.fillStyle=c;g.fillRect(x,y+20,w,42);g.fillStyle=f?c:'#5a1fa0';g.fillRect(x+10,y,48,26);
   g.fillStyle='#ffd36b';g.beginPath();g.moveTo(x+12,y);g.lineTo(x+8,y-18);g.lineTo(x+22,y+2);g.moveTo(x+46,y+2);g.lineTo(x+60,y-18);g.lineTo(x+56,y);g.fill();
   g.fillStyle=a?'#fff':'#ff3a6a';g.fillRect(x+18,y+10,9,7);g.fillRect(x+41,y+10,9,7);g.fillStyle=f?c:'#7a30d0';g.fillRect(x-12,y+22,14,36);g.fillRect(x+w-2,y+22,14,36)}
  if(this.slow>0){g.fillStyle='rgba(120,210,255,.35)';g.fillRect(x,y,w,h)}
  if(this.hp<this.maxhp&&!this.boss){g.fillStyle='#300';g.fillRect(x,y-10,w,4);g.fillStyle='#e33';g.fillRect(x,y-10,w*cl(this.hp/this.maxhp,0,1),4)}
  g.restore()}}
/* chefes novos (ver chefes.js): definidos aqui porque o mundo é criado logo na carga */
ETYPES.colosso={w:100,h:118,hp:2600,col:'#8a8a98',sp:1.8,boss:1,main:1,touch:18,armor:1};
ETYPES.soberano={w:56,h:92,hp:4200,col:'#c8a0ff',sp:2.4,boss:1,final:1,touch:20};
