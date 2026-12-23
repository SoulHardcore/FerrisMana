'use strict';
const SLD0=34,
 COMBO3=[[{dur:14,hitAt:4,dr:0,d:1,k:1},{dur:13,hitAt:4,dr:4,d:1.15,k:1.2},{dur:20,hitAt:7,dr:14,d:2.2,k:3.6}],
 [{dur:10,hitAt:3,dr:0,d:1,k:1},{dur:10,hitAt:3,dr:6,d:1.15,k:1.2},{dur:18,hitAt:6,dr:26,d:2.4,k:4}],
 [{dur:34,hitAt:15,dr:0,d:1,k:1},{dur:30,hitAt:13,dr:4,d:1.1,k:1.1},{dur:40,hitAt:18,dr:12,d:1.7,k:1.6}]],
 /* ataques próprios de cada arma correndo, escorregando e no dash */
 MV={run:[{dur:20,hits:[6,11],d:1.5,off:38,rad:50,kbk:7,imp:.9,ik:8},{dur:22,hits:[5,8,11],d:1,off:58,rad:34,kbk:5,imp:1,ik:10},{dur:30,hits:[14],d:2.3,off:44,rad:64,kbk:11,imp:.5,ik:6}],
  slide:[{dur:24,hits:[4,10],d:1.3,off:36,yo:14,rad:40,kbk:7},{dur:24,hits:[5,10,15],d:1,off:60,yo:14,rad:30,kbk:5},{dur:28,hits:[10],d:2,off:40,yo:14,rad:52,kbk:10}],
  dash:[{dur:18,hits:[2,6,10],d:1.2,off:20,rad:56,kbk:8,dir:1},{dur:18,hits:[2,5,8,11],d:1.1,off:56,rad:34,kbk:6,dir:1},{dur:24,hits:[12],d:2.4,off:30,rad:72,kbk:12,dir:1}]};
class Player{
 constructor(){Object.assign(this,{x:12*T,y:104*T-41,w:22,h:40,vx:0,vy:0,face:1,onG:0,coy:0,jumps:0,dash:0,dcd:0,inv:0,atk:null,combo:0,comboT:0,wi:0,mi:2,
  hp:100,mhp:100,mp:100,mmx:100,thrown:null,hurtT:0,cast:0,kb:0,kbx:0,dead:0,gold:0,xp:0,lv:1,wl:0,ml:0,hl:0,ab:{sword:1},sp:{x:12*T,y:104*T-41},an:0,roll:0,rcd:0,rwin:0,spin:0,up:0,rd:1,ld:-99,acd:0,aspin:0,aarc:0,slam:0,slh:null,da:0,imp:0,impX:0,impY:0,sld:0,sdir:1,buf:0})}
 xn(){return 30+this.lv*25}
 get dm(){return(1+.15*this.wl)*(1+.04*(this.lv-1))*(this.imp2>0?1.3:1)*(1+(this.mdm||0))}
 next(list,i){for(let k=1;k<=list.length;k++){const j=(i+k)%list.length;if(this.ab[list[j]])return j}return i}
 gain(xp,gd,x,y){this.xp+=xp;this.gold+=gd;G.ft.push(new Float(x,y-14,'+'+gd+' ouro · +'+xp+' xp','#ffe27a'));
  while(this.xp>=this.xn()){this.xp-=this.xn();this.lv++;this.mhp+=10;this.mmx+=5;this.hp=this.mhp;this.mp=this.mmx;
   G.ft.push(new Float(this.x+11,this.y-34,'NÍVEL '+this.lv+'!','#7dff9a'));burst(this.x+11,this.y+20,30,['#7dff9a','#ffe27a'],5,40,5,0)}}
 update(){if(this.dead)return;const I=Input,cam=G.cam,ax=I.down('right')-I.down('left');
  this.an=this.aimAngle();
  for(const k of['inv','dcd','comboT','hurtT','cast','rcd','rwin','acd','imp','buf'])if(this[k]>0)this[k]--;
  if(this.mp<this.mmx)this.mp=Math.min(this.mmx,this.mp+.04);
  if(I.hit('teleport')){this.x=this.sp.x;this.y=this.sp.y;this.vx=this.vy=0;this.inv=60;burst(this.x+11,this.y+20,30,['#9bd6ff','#fff'],5,35,5,0)}
  if(this.onG&&G.tm%90==0)this.sp={x:this.x,y:this.y};
  for(let i=0;i<3;i++)if(I.hit('w'+(i+1))&&this.ab[WK[i]])this.wi=i;
  if(I.hit('weapon'))this.wi=this.next(WK,this.wi);
  if(I.hit('mnext'))this.mi=this.next(['fire','ice','heal'],this.mi);
  if(I.hit('dash')&&this.ab.dash&&this.dcd<=0&&(!this.atk||this.atk.done)&&!this.dash&&this.slam<=0&&this.cast<=0){const da=this.an;this.atk=null;this.endSlide();this.da=da;this.face=Math.cos(da)>=0?1:-1;this.dash=11;this.dcd=DCD;this.roll=0;this.inv=Math.max(this.inv,16);burst(this.x+11,this.y+22,10,['#9bd6ff','#fff'],3,20,5,0);this.dashFx(da)}
  const dp=BIND.down.some(c=>I.p[c]);
  if(((dp&&G.tm-this.ld<16)||I.hit('roll'))&&this.coy>0&&this.roll<=0&&this.sld<=0&&this.rcd<=0&&(!this.atk||this.atk.done)&&!this.dash&&this.cast<=0){this.atk=null;
   if(I.down('run')&&ax&&this.onG)this.startSlide(ax);
   else{this.roll=18;this.rcd=34;this.rd=ax||this.face;this.face=this.rd;this.inv=Math.max(this.inv,18);burst(this.x+11,this.y+38,8,'#bbb',2,16,4,0)}}
  if(dp)this.ld=G.tm;
  if(this.onG){this.coy=6;this.jumps=0}else if(this.coy>0)this.coy--;else if(this.jumps<1)this.jumps=1;
  const jd=I.down('jump');
  if(I.hit('jump')){
   if(this.coy>0){this.vy=-12.5;this.coy=0;this.jumps=1;burst(this.x+11,this.y+40,6,'#bbb',2,18,4,0)}
   else if(this.ab.dj&&this.jumps<2){this.vy=-11;this.jumps=2;for(let i=0;i<14;i++){const a=i/14*6.28;G.pa.push(new Particle(this.x+11,this.y+40,Math.cos(a)*3,Math.sin(a)*1.2,22,'#bfe8ff',4,0))}}}
  if(!jd&&this.vy<-4&&!this.dash)this.vy*=.86;
  if(I.hit('attack'))this.buf=11;
  if(!this.atk&&this.cast<=0&&this.slam<=0){
   if(this.buf>0){this.buf=0;this.attack()}
   else if(!this.dash&&this.sld<=0){if(I.hit('skill'))this.skill();
    else if(I.hit('magic'))this.castMagic(this.mi);else if(I.hit('heal')){if(this.hp>=this.mhp)tip('Vida cheia');else this.castMagic(2)}}}
  const sl=this.atk?(this.atk.mv?.95:this.atk.w.axe?.25:.55):1;
  if(this.dash>0){this.dash--;this.vx=Math.cos(this.da)*12;this.vy=Math.sin(this.da)*12;if(this.dash==0){this.vx*=.35;this.vy*=.35}if(this.dash%2)G.pa.push(new Particle(this.x+11,this.y+20,0,0,14,'rgba(150,210,255,.8)',14,0))}
  else if(this.slam>0){this.vx=ax*1.5;this.vy=Math.min(20,this.vy+1.4);this.inv=Math.max(this.inv,3)}
  else if(this.sld>0){this.sld--;const q=this.sld/SLD0;this.vx=this.sdir*(3.6+5.4*q);this.vy=Math.min(14,this.vy+.62);if(G.tm%3==0)burst(this.x+11,this.y+36,2,'#bbb',2,14,3,0);
   if(this.sld==0&&!this.endSlide())this.sld=1}
  else if(this.roll>0){this.roll--;this.vx=this.rd*6.6;this.vy=Math.min(14,this.vy+.62);if(this.roll==0)this.rwin=20;if(this.roll%5==0)burst(this.x+11,this.y+38,3,'#bbb',2,14,3,0)}
  else{const rn=I.down('run')?1.65:1;this.vx=ax*3.3*sl*rn;this.vy=Math.min(14,this.vy+.62);if(rn>1&&ax&&this.onG&&G.tm%6==0)burst(this.x+11,this.y+38,2,'#bbb',2,14,3,0);if(ax&&!this.atk)this.face=ax}
  if(this.kb>0){this.kb--;this.vx+=this.kbx}
  if(this.atk){const a=this.atk;a.t++;if(a.mv)this.mvTick(a);else if(!a.done&&a.t>=a.w.hitAt){a.done=1;this.strike(a);if(a.c==2&&this.wi<2){this.kb=5;this.kbx=this.face*1.5}}if(a.t>=a.w.dur){this.atk=null;this.comboT=26}}
  if(this.spin>0){this.spin--;if(this.spin==11||this.spin==4)this.sweep(this.x+11,this.y+20,66,1.3,9)}
  if(this.up>0){this.up--;if(this.up==10)this.sweep(this.x+11+this.face*22,this.y-4,60,1.9,8)}
  if(this.aspin>0){this.aspin--;this.vy=Math.min(this.vy,2.5);if(this.aspin%5==0)this.sweep(this.x+11,this.y+20,80,.55,8)}
  if(this.aarc>0){this.aarc--;if(this.aarc==12)this.sweep(this.x+11+this.face*38,this.y+14,80,1.5,9);if(this.aarc==9)this.sweep(this.x+11+this.face*46,this.y+30,72,1.2,9)}
  if(this.slam>0&&this.slh)this.sweep(this.x+11,this.y+34,46,.9,5,this.slh);
  moveBody(this);
  if(this.slam>0&&this.onG){this.slam=0;this.slh=null;const px=this.x+11,py=this.y+40;this.sweep(px,py-10,130,2.4,13);shake(13);G.hs=5;G.lv.breakRect({x:px-90,y:py-50,w:180,h:70},'axe');burst(px,py,40,['#ffd36b','#fff','#8a6a4a'],7,40,6,.1);this.imp=14;this.impX=px;this.impY=py;this.inv=Math.max(this.inv,20)}
  if(this.y>MH*T)this.hurt(999,0)}
 dashFx(da){const x=this.x+11,y=this.y+20,c=Math.cos(da),s=Math.sin(da),w=this.wi,d=WEAPONS[w].dmg*this.dm;
  if(w==0)G.pr.push(new Proj({type:'swave',x:x+c*20,y:y+s*20,vx:c*13,vy:s*13,ang:da,dmg:d*1.6,life:30,pts:[[-8,-30,18],[2,-16,18],[8,0,20],[2,16,18],[-8,30,18]]}));
  else if(w==1)G.pr.push(new Proj({type:'spwave',x:x+c*40,y:y+s*40,vx:c*16,vy:s*16,ang:da,dmg:d*1.8,life:26,pts:[[-50,0,12],[-20,0,12],[10,0,14],[40,0,16],[62,0,16]]}));
  else G.pr.push(new Proj({type:'axwave',x:x+c*40,y:y+s*40,vx:c*7,vy:s*7,ang:da,dmg:d*2.4,life:44,pts:[[0,0,54],[0,-34,34],[0,34,34]]}))}
 sweep(cx,cy,rad,m,kb,set){const d=WEAPONS[this.wi].dmg*m*this.dm;let n=0;for(const e of G.en)if(!e.dead&&!e.hid&&!(set&&set.has(e))){const ex=e.x+e.w/2-cx,ey=e.y+e.h/2-cy;if(Math.hypot(ex,ey)<rad+Math.max(e.w,e.h)*.45){if(set)set.add(e);hurtEnemy(e,d,Math.sign(ex||this.face)*kb,this.wi==2?'axe':'phys');n++}}if(n){shake(5);G.hs=Math.max(G.hs,2);this.mp=Math.min(this.mmx,this.mp+5)}}
 attack(){if(this.roll>0&&!this.spin){this.spin=16;this.roll=Math.max(this.roll,16);G.ft.push(new Float(this.x+11,this.y-10,'Giro Cortante!','#ffffff'));return}
  if(this.rwin>0&&this.roll<=0){this.rwin=0;this.up=14;this.vy=-10;G.ft.push(new Float(this.x+11,this.y-10,'Corte Ascendente!','#ffd36b'));return}
  if(this.sld>0)return this.atkMv('slide');
  if(this.dash>0)return this.atkMv('dash');
  if(this.onG&&Input.down('run')&&Math.abs(this.vx)>3.5&&this.rcd<=30)return this.atkMv('run');
  if(!this.onG&&!this.dash&&this.acd<=0&&this.slam<=0){this.acd=26;
   if(this.wi==0){this.aspin=20;G.ft.push(new Float(this.x+11,this.y-10,'Giro Horizontal!','#ffffff'));return}
   if(this.wi==1){this.aarc=18;G.ft.push(new Float(this.x+11,this.y-10,'Arco da Lança!','#bfe8ff'));return}
   this.slam=1;this.vy=16;this.slh=new Set();G.ft.push(new Float(this.x+11,this.y-10,'Golpe Descendente!','#ffd36b'));return}
  const w=WEAPONS[this.wi];if(this.thrown&&this.thrown.wi==this.wi){tip('A arma ainda não voltou');return}
  const c=this.comboT>0?(this.combo+1)%3:0,v=COMBO3[this.wi][c];this.combo=c;
  this.atk={w:Object.assign(Object.create(Weapon.prototype),w,{dur:v.dur,hitAt:v.hitAt,reach:w.reach+v.dr}),t:0,dmg:w.dmg*this.dm*v.d,kb:w.kb*v.k,c,done:0}}
 atkMv(m){const w=WEAPONS[this.wi],d=MV[m][this.wi];this.acd=Math.max(this.acd,10);
  this.atk={w:Object.assign(Object.create(Weapon.prototype),w,{dur:d.dur,hitAt:999}),t:0,dmg:0.01,kb:0,c:2,done:0,mv:d,m};if(m=='run')this.rcd=Math.max(this.rcd,30)}
 mvTick(a){const d=a.mv,f=this.face;if(a.t==1&&d.imp){this.kb=d.ik||6;this.kbx=f*d.imp}
  if(d.hits.includes(a.t)){const an=d.dir?this.da:(f>0?0:Math.PI),cx=this.x+11+Math.cos(an)*d.off,cy=this.y+20+Math.sin(an)*d.off+(d.yo||0);this.sweep(cx,cy,d.rad,d.d,d.kbk,new Set());
   if(a.m=='run')burst(this.x+11,this.y+38,3,'#bbb',2,14,3,0)}
  if(a.t>=d.hits[d.hits.length-1])a.done=1}
 aimAngle(){const I=Input,ax=I.down('right')-I.down('left');let ay=I.down('down')-I.down('up');if(this.onG&&ay>0)ay=0;
  if(!ax&&!ay)return this.face>0?0:Math.PI;const a=Math.atan2(ay,ax);if(ax&&!this.dash&&!this.atk)this.face=ax;return a}
 startSlide(ax){this.sld=SLD0;this.sdir=ax;this.face=ax;this.rcd=44;this.inv=Math.max(this.inv,10);this.y+=20;this.h=20;burst(this.x+11,this.y+18,10,'#bbb',3,18,4,0)}
 endSlide(){if(this.h==40)return true;const L=G.lv;for(let c=Math.floor(this.x/T);c<=Math.floor((this.x+this.w-.01)/T);c++)for(let r=Math.floor((this.y-20)/T);r<Math.floor(this.y/T)+(this.y%T?0:0);r++)if(L.solid(c,r))return false;
  this.y-=20;this.h=40;this.sld=0;return true}
 strike(a){const w=a.w,px=this.x+11,py=this.y+20,dx=Math.cos(this.an),dy=Math.sin(this.an),L=w.reach+12;let n=0;
  for(const e of G.en)if(!e.dead&&!e.hid){const ex=e.x+e.w/2-px,ey=e.y+e.h/2-py,t=cl((ex*dx+ey*dy)/L,0,1);
   if(Math.hypot(ex-dx*L*t,ey-dy*L*t)<w.rd+Math.max(e.w,e.h)*.45){hurtEnemy(e,a.dmg,dx*a.kb,w.axe?'axe':'phys');n++}}
  if(w.axe)G.lv.breakRect({x:px+dx*L*.8-26,y:py+dy*L*.8-26,w:52,h:52},'axe');
  if(n){this.mp=Math.min(this.mmx,this.mp+6);shake(w.axe?7:a.c==2?5:2);G.hs=Math.max(G.hs,w.axe?4:a.c==2?3:2);burst(px+dx*L,py+dy*L,a.c==2?10:5,['#fff','#ffe9a8'],4,16,3,0)}}
 skill(){if(this.thrown||this.wi==0)return;const x=this.x+11,y=this.y+18,ca=Math.cos(this.an),sa=Math.sin(this.an);
  this.thrown=new Proj(this.wi==1?{type:'spear',x,y,x0:x,y0:y,vx:ca*15,vy:sa*15,dmg:9*this.dm,w:50,h:10,wi:1}:{type:'axe',x,y,vx:ca*10,vy:sa*10-2,dmg:30*this.dm,w:34,h:34,wi:2});
  G.pr.push(this.thrown);this.atk={w:WEAPONS[this.wi],t:WEAPONS[this.wi].dur-6,dmg:0,kb:0,c:0,done:1}}
 castMagic(i){const m=MAGICS[i];if(!this.ab[m.k]){tip('Magia ainda não aprendida');return}
  if(this.mp<m.cost){tip('Mana insuficiente');return}
  this.mp-=m.cost;this.cast=18;const ca=Math.cos(this.an),sa=Math.sin(this.an),x=this.x+11+ca*16,y=this.y+20+sa*16;
  if(i==0)G.pr.push(new Proj({type:'fire',x,y,vx:ca*10,vy:sa*10,dmg:28*this.dm,w:16,h:16}));
  else if(i==1)for(const s of[-.16,0,.16])G.pr.push(new Proj({type:'ice',x,y,vx:9*Math.cos(this.an+s),vy:9*Math.sin(this.an+s),dmg:9*this.dm,w:16,h:10}));
  else{this.hp=Math.min(this.mhp,this.hp+40);G.ft.push(new Float(this.x+11,this.y-6,'+40 HP','#7dff9a'));
   for(let k=0;k<30;k++)G.pa.push(new Particle(this.x+rnd(-8,30),this.y+rnd(0,44),rnd(-.4,.4),rnd(-2.4,-.6),50,k%2?'#7dff9a':'#ffe27a',rnd(3,6),-.01))}}
 hurt(d,dir){if(this.inv>0||this.dash>0||this.dead)return;this.hp-=d;this.inv=60;this.hurtT=30;this.kb=8;this.kbx=dir*3;this.vy=-5;shake(8);G.hs=3;
  G.ft.push(new Float(this.x+11,this.y,Math.round(d),'#ff5555'));burst(this.x+11,this.y+20,12,'#d02030',3,30);
  if(this.hp<=0){this.hp=0;this.dead=1;burst(this.x+11,this.y+20,40,['#d02030','#fff'],5,50);tip('Você caiu. Voltando ao último ponto salvo...');G.tipT=150;setTimeout(respawn,1200)}}
 draw(){if(this.dead||(this.hurtT>0&&Math.floor(G.tm/3)%2))return;
  if(this.onG){g.fillStyle='rgba(0,0,0,.35)';g.beginPath();g.ellipse(this.x+11,this.y+40,14,4,0,0,6.28);g.fill()}
  g.save();g.translate(this.x+11,this.y);g.scale(this.face,1);if(this.aspin>0)g.scale(Math.cos(G.tm*.9),1);if(this.roll>0){g.translate(0,22);g.rotate(G.tm*.6);g.translate(0,-22)}if(this.sld>0){g.translate(0,-18);g.translate(0,28);g.rotate(-1.2);g.translate(0,-28)}
  const mv=this.onG&&Math.abs(this.vx)>.5,wk=mv?Math.sin(G.tm/3)*5:0,br=this.onG&&!mv?Math.sin(G.tm/22)*.8:0,air=!this.onG,
   cp=Math.abs(this.vx)*2.2+(air?cl(this.vy,-8,10)*.8:0),fl=Math.sin(G.tm/6)*2,pl=Math.sin(G.tm/7);
  /* capa */
  g.fillStyle='#7a1624';g.beginPath();g.moveTo(-5,10+br);g.quadraticCurveTo(-15-cp,22,-18-cp-fl,39);g.lineTo(-8-cp*.3,34);g.lineTo(-4,31);g.fill();
  g.fillStyle='#b02a3a';g.beginPath();g.moveTo(-5,10+br);g.quadraticCurveTo(-12-cp,20,-14-cp-fl,34);g.lineTo(-6,29);g.fill();
  /* pernas e botas */
  const l1=air?-3:Math.max(0,wk),l2=air?2:Math.max(0,-wk);
  g.fillStyle='#2c3250';g.fillRect(-7,27,6,10-l1);g.fillRect(1,27,6,10-l2);
  g.fillStyle='#4a3a2a';g.fillRect(-8,35-l1,8,5);g.fillRect(0,35-l2,9,5);g.fillStyle='#7a6648';g.fillRect(-8,35-l1,8,1.5);g.fillRect(0,35-l2,9,1.5);
  /* torso: placas, emblema, cinto */
  g.fillStyle='#4f6088';g.fillRect(-9,12+br,18,17);g.fillStyle='#8aa0c8';g.fillRect(-9,12+br,12,17);g.fillStyle='rgba(255,255,255,.4)';g.fillRect(-9,12+br,3,17);
  g.fillStyle='#ffd36b';g.beginPath();g.moveTo(0,15+br);g.lineTo(4,19+br);g.lineTo(0,23+br);g.lineTo(-4,19+br);g.fill();
  g.fillStyle='#7bd8ff';g.beginPath();g.arc(0,19+br,1.8,0,6.28);g.fill();
  g.fillStyle='#5a3a22';g.fillRect(-9,26+br,18,3);g.fillStyle='#ffd36b';g.fillRect(-2,25.5+br,4,4);g.fillStyle='#3d4a70';g.fillRect(-8,29+br,16,3);
  /* elmo: cúpula, viseira brilhante e penacho */
  g.fillStyle='#8c9bb8';g.beginPath();g.arc(0,5+br,8,Math.PI,0);g.lineTo(8,12+br);g.lineTo(-8,12+br);g.fill();
  g.fillStyle='#b4c2de';g.fillRect(-8,3+br,3,9);g.fillStyle='#6a7a99';g.fillRect(5,3+br,3,9);
  g.fillStyle='#10131f';g.fillRect(-1,5+br,9,3);g.fillStyle='#7bd8ff';g.fillRect(3,5.5+br,4,2);
  g.fillStyle='#d4af37';g.fillRect(-8,-.5+br,16,1.5);
  g.fillStyle='#c0202e';g.beginPath();g.moveTo(-2,-3+br);g.quadraticCurveTo(-8-cp*.4,-11+pl*2,-15-cp*.6,-3+br+pl*3);g.quadraticCurveTo(-8,-1,-2,1+br);g.fill();
  /* ombreira e braço da frente */
  g.fillStyle='#7a8cb0';g.fillRect(4,14+br,6,8);g.fillStyle='#c9d4ea';g.beginPath();g.arc(8,21,3.3,0,6.28);g.fill();
  g.fillStyle='#aab8d8';g.beginPath();g.ellipse(7,14+br,6,4,0,0,6.28);g.fill();g.fillStyle='#ffd36b';g.fillRect(2,13.5+br,10,1.2);
  if(!this.thrown||this.thrown.wi!=this.wi||this.atk){g.save();g.translate(8,20);
   if(this.atk&&this.atk.dmg>0){const a=this.atk,p=a.t/a.w.dur,w=a.w,la=Math.atan2(Math.sin(this.an),this.face*Math.cos(this.an))+1.5708;
    if(this.wi==0)drawWeapon(0,la-1.3+2.6*p);else if(this.wi==1)drawWeapon(1,la,Math.sin(p*3.14)*30);else drawWeapon(2,la-1.8+3.2*p*p);
    if(this.wi!=1&&p>.25&&p<.95){g.strokeStyle='rgba(255,255,255,'+(1-p)+')';g.lineWidth=a.c==2||this.wi==2?8:4;g.beginPath();g.arc(0,0,w.reach-4,la-2.87,la-2.87+p*2.6);g.stroke();g.lineWidth=1}}
   else drawWeapon(this.wi,this.wi==0?2.6:this.wi==1?.15:.4);
   g.restore()}
  if(this.cast>8){g.fillStyle=MAGICS[this.mi].col;g.globalAlpha=.7;g.beginPath();g.arc(16,20,8,0,6.28);g.fill();g.globalAlpha=1}
  g.restore();
  if(this.spin>0){g.strokeStyle='rgba(255,255,255,.8)';g.lineWidth=5;g.beginPath();g.arc(this.x+11,this.y+20,46,G.tm*.5,G.tm*.5+2.4);g.stroke();g.beginPath();g.arc(this.x+11,this.y+20,46,G.tm*.5+3.14,G.tm*.5+5.5);g.stroke();g.lineWidth=1}
  if(this.up>0){g.strokeStyle='rgba(255,230,150,'+this.up/14+')';g.lineWidth=6;g.beginPath();g.arc(this.x+11+this.face*14,this.y+14,46,this.face>0?-2.3:-.84,this.face>0?-.84:-2.3,this.face<0);g.stroke();g.lineWidth=1}
  if(this.aspin>0){g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(220,240,255,.85)';g.lineWidth=5;for(let i=0;i<2;i++){g.beginPath();g.ellipse(this.x+11,this.y+22,66,17,0,G.tm*.7+i*3.14,G.tm*.7+i*3.14+2.6);g.stroke()}g.restore()}
  if(this.aarc>0){const q=1-this.aarc/18,hd=-2.2+3.2*q;g.save();g.translate(this.x+11+this.face*10,this.y+20);g.scale(this.face,1);g.globalCompositeOperation='lighter';g.lineCap='round';g.strokeStyle='rgba(190,235,255,.9)';g.lineWidth=9;g.beginPath();g.arc(0,0,84,hd-1.5,hd);g.stroke();g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(0,0,84,hd-1.5,hd);g.stroke();g.rotate(hd);g.fillStyle='#e8f0ff';g.fillRect(52,-2,52,4);g.beginPath();g.moveTo(104,-7);g.lineTo(124,0);g.lineTo(104,7);g.fill();g.restore()}
  if(this.slam>0){g.save();g.translate(this.x+11,this.y+4);g.rotate(1.5708);drawAxeFx(.8,.9);g.restore();for(let i=1;i<4;i++){g.fillStyle='rgba(255,220,150,'+(.35-i*.08)+')';g.fillRect(this.x+4,this.y-i*18,14,10)}}
  if(this.imp>0){g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,220,150,'+this.imp/14+')';g.lineWidth=7;g.beginPath();g.ellipse(this.impX,this.impY,(14-this.imp)*13,(14-this.imp)*3.5,0,0,6.28);g.stroke();g.restore()}}}
