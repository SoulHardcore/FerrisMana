'use strict';
/* Etapa 4: quatro classes (Sem Classe, Samurai, Cavaleiro, Arqueiro), variantes de arma, 3 habilidades ativas + 1 passiva por classe,
   NPC que ensina a carga do ataque, desbloqueio de classes salvo no navegador. */
const CLS_ORD=['sem','sam','esp','arc'];
const HAB={
 sem:{pas:['Aprendiz','+15% de ouro e experiência'],a:[['Troca e Golpe Combinado',0,'Troca de arma e solta o golpe combinado'],['Redemoinho de Armas',22,'Giro de 360° com três golpes'],['Ímpeto',25,'+30% de dano e sem recarga de dash/rolagem por 6s']]},
 sam:{pas:['Lâmina Afiada','15% de chance de golpe crítico (dano em dobro)'],a:[['Corte Perfurante',15,'Avanço veloz que atravessa os inimigos'],['Contra-ataque',10,'Posição que anula o próximo golpe e revida'],['Kunai Teleporte',8,'Arremessa um kunai; use de novo para teleportar até ele']]},
 esp:{pas:['Armadura Pesada','-15% de dano recebido'],a:[['Aparo Perfeito',10,'Anula o próximo golpe e atordoa quem está perto'],['Investida de Escudo',15,'Avança com o escudo empurrando inimigos'],['Golpe Sísmico',25,'Salta e esmaga o chão com uma onda de choque']]},
 arc:{pas:['Olho de Águia','+25% de dano das flechas'],a:[['Chuva de Flechas',22,'Uma saraivada cai à frente'],['Flecha Perfurante',12,'Disparo veloz que atravessa vários inimigos'],['Salto Atirando',10,'Salta para trás disparando três flechas']]}};
const HCD=[[120,200,600],[110,200,100],[150,150,200],[240,110,150]];
const CLASSE_ARMA={sam:'katana',esp:'sword',arc:'dagger'},ARMA_NOME={fist:'Punhos',sword:'Espada',katana:'Katana',dagger:'Adaga'};
const VSC={fist:{ds:.6,dr:-22,dd:.55},sword:{ds:1,dr:0,dd:1},katana:{ds:.78,dr:10,dd:1.05},dagger:{ds:.6,dr:-16,dd:.62}};
Object.assign(CLASSES,{
  sem:{n:'Sem Classe',ic:'✦',d:'Classe inicial. Pode usar todas as armas do jogo. Derrote o chefão final com a arma de uma classe para libertá-la.'},
 sam:{n:'Samurai',ic:'⛩',d:'Katana veloz e kunai. Golpes críticos e habilidades de corte, contra-ataque e teleporte.'}});
CLASSES.esp.n='Cavaleiro';CLASSES.esp.d='Espada e escudo. Segure K para defender e aparar. Armadura pesada e habilidades de parry, investida e golpe sísmico.';
CLASSES.arc.n='Arqueiro';CLASSES.arc.d='Adaga (J) e arco (K: toque para flecha, segure para tiro pesado). Chuva de flechas, flecha perfurante e salto atirando.';
for(const k of CLS_ORD){const o=CLASSES[k];delete CLASSES[k];CLASSES[k]=o} /* ordem do menu */
/* ---------- desbloqueios (salvos) ---------- */
function unlocked(){try{const a=JSON.parse(localStorage.getItem('fm_unl')||'[]');return['sem',...a.filter(x=>CLASSES[x]&&x!='sem')]}catch(e){return['sem']}}
function unlockClass(c){if(!CLASSES[c]||unlocked().includes(c))return false;try{localStorage.setItem('fm_unl',JSON.stringify(unlocked().concat(c)))}catch(e){}return true}
function classeDoGolpe(P){return{sword:'esp',katana:'sam',dagger:'arc'}[P.v0||'sword']}
if(!unlocked().includes(G.cls))G.cls='sem';
const _sc=setClasse;
setClasse=function(c,force){if(!CLASSES[c]||(!force&&!unlocked().includes(c)))return;_sc(c);aplicaClasse(G.pl)};
function aplicaClasse(P){if(!P)return;P.cls=G.cls=P.cls||G.cls;const c=P.cls;P.hab=0;P.hcd=[0,0,0];if(c!='sem'){P.v0=CLASSE_ARMA[c];P.wi=0}else if(!P.v0||!P.ow)P.v0='fist';P.ow=P.ow||{sword:0,katana:0,dagger:0};P.kcd=0;P.apar=0;P.ctr=0;P.hz=0;P.sis=0;P.imp2=0}
Player.prototype.W=function(){return WEAPONS[this.wi]};
Player.prototype.vsc=function(){return this.wi==0?VSC[this.v0||'sword']:VSC.sword};
/* ---------- projéteis: kunai ---------- */
const _ku=Proj.prototype.update,_kd=Proj.prototype.draw;
Proj.prototype.update=function(){if(this.type!='kunai')return _ku.call(this);
 this.t++;if(this.stuck){if(--this.stuck<=0)this.dead=1;return}
 this.vy+=.05;this.x+=this.vx;this.y+=this.vy;this.ang=Math.atan2(this.vy,this.vx);
 if(this.t>70||G.lv.solid(Math.floor(this.x/T),Math.floor(this.y/T))){this.stuck=this.tele?150:6;this.vx=this.vy=0;burst(this.x,this.y,5,'#ccd',2,12,3,0);return}
 const bx={x:this.x-8,y:this.y-5,w:16,h:10};for(const e of G.en)if(!e.dead&&!e.hid&&!this.hits.has(e)&&ovl(bx,e)){this.hits.add(e);hurtEnemy(e,this.dmg,Math.sign(this.vx)*3,'phys');burst(this.x,this.y,4,'#fff',3,12,3,0);G.hs=Math.max(G.hs,1);this.dead=this.tele?0:1;if(!this.dead){this.stuck=150;this.vx=this.vy=0}return}};
Proj.prototype.draw=function(){if(this.type!='kunai')return _kd.call(this);g.save();g.translate(this.x,this.y);g.rotate(this.ang||0);
 g.fillStyle='#2a2a38';g.beginPath();g.moveTo(10,0);g.lineTo(-2,-3.5);g.lineTo(-2,3.5);g.fill();g.fillStyle='#8a6a4a';g.fillRect(-9,-1.5,7,3);g.strokeStyle='#c8c8d8';g.lineWidth=1.5;g.beginPath();g.arc(-11,0,3,0,6.28);g.stroke();
 if(this.tele&&this.stuck){g.globalCompositeOperation='lighter';g.fillStyle='rgba(150,200,255,'+(.3+.2*Math.sin(G.tm/3))+')';g.beginPath();g.arc(0,0,11,0,6.28);g.fill()}g.restore()};
/* ---------- habilidades ---------- */
const livre=(x,y,w,h)=>{const L=G.lv;for(let c=Math.floor(x/T);c<=Math.floor((x+w-.01)/T);c++)for(let r=Math.floor(y/T);r<=Math.floor((y+h-.01)/T);r++)if(L.solid(c,r))return false;return true};
Player.prototype.habInfo=function(){return HAB[this.cls||'sem'].a[this.hab||0]};
Player.prototype.useHab=function(){if(this.dead||G.st!='play'||this.cast>0||this.slam>0)return;const c=this.cls||'sem',i=this.hab||0,inf=HAB[c].a[i];this.hcd=this.hcd||[0,0,0];
 if(this.hcd[i]>0&&!this.nocd){tip(inf[0]+' em recarga: '+Math.ceil(this.hcd[i]/60)+'s');return}
 if(this.mp<inf[1]&&!this.nomana){tip('Mana insuficiente');return}
 if(c=='sem'&&i==0){if(this.xcd>0&&!this.nocd){tip('Especial em recarga: '+Math.ceil(this.xcd/60)+'s');return}
  const own=this.noswap?[0]:[0,1,2].filter(w=>w==0||this.ab[WK[w]]);if(own.length>1){this.wi=own[(own.indexOf(this.wi)+1)%own.length]}
  this.comboSpecial();this.hcd[0]=HCD[0][0];return}
 const f=this.face,px=this.x+11,py=this.y+20,fcd=()=>{if(!this.nocd)this.hcd[i]=Math.round(HCD[CLS_ORD.indexOf(c)][i]*(1-.18*Math.min(3,this.rl||0)/1.5))};let ok=true;
 if(c=='sem'&&i==1){this.mp-=inf[1];this.rd2=0;this.hz=13;this.hzm=1;this.hzSet=new Set();this.hzSpin=1;this.inv=Math.max(this.inv,26);this.vx=0;burst(px,py,24,['#fff','#ffd36b'],6,30,5,0);shake(5)}
 else if(c=='sem'&&i==2){this.mp-=inf[1];this.imp2=360;G.ft.push(new Float(px,this.y-14,'Ímpeto!','#ffd36b'));burst(px,py,30,['#ffd36b','#ff8a3a'],5,36,5,0)}
 else if(c=='sam'&&i==0){this.mp-=inf[1];this.dash=10;this.da=f>0?0:Math.PI;this.hz=10;this.hzm=2.6;this.hzSet=new Set();this.inv=Math.max(this.inv,16);this.atk=null;this.endSlide()}
 else if(c=='sam'&&i==1){this.mp-=inf[1];this.ctr=40;this.atk=null;G.ft.push(new Float(px,this.y-14,'Posição de contra-ataque','#cfe0ff'))}
 else if(c=='sam'&&i==2){
  if(this.kn&&!this.kn.dead&&this.kn.stuck){const k=this.kn;let tx=k.x-11,ty=k.y-20,okp=false;for(let d=0;d<64&&!okp;d+=8){for(const dx of[0,-f*10,f*10]){if(livre(tx+dx,ty-d,22,40)){tx+=dx;ty-=d;okp=true;break}}}
   if(okp){burst(px,py,18,['#9bd6ff','#fff'],5,26,4,0);this.x=tx;this.y=ty;this.vx=this.vy=0;this.inv=Math.max(this.inv,20);k.dead=1;this.kn=null;burst(tx+11,ty+20,18,['#9bd6ff','#fff'],5,26,4,0);this.sweep(tx+11,ty+20,70,1.6,6,new Set());shake(4);this.mp-=inf[1]*.0}else ok=false;
   if(!ok)tip('Sem espaço para teleportar');}
  else{this.mp-=inf[1];const a=this.an,p=new Proj({type:'kunai',tele:1,x:px+Math.cos(a)*14,y:py+Math.sin(a)*14,vx:Math.cos(a)*17,vy:Math.sin(a)*17,dmg:6*this.dm,hits:new Set()});G.pr.push(p);this.kn=p;ok=false;this.hcd[i]=14;return}}
 else if(c=='esp'&&i==0){this.mp-=inf[1];this.apar=45;this.atk=null;G.ft.push(new Float(px,this.y-14,'Aparo!','#fff6c0'))}
 else if(c=='esp'&&i==1){this.mp-=inf[1];this.dash=12;this.da=f>0?0:Math.PI;this.hz=12;this.hzm=1.7;this.hzSet=new Set();this.hzKb=14;this.hzStun=40;this.inv=Math.max(this.inv,18);this.atk=null;this.endSlide()}
 else if(c=='esp'&&i==2){this.mp-=inf[1];this.vy=-12.5;this.sis=1;this.sisT=0;this.atk=null;burst(px,this.y+38,16,['#cfd6e8','#fff'],4,26,5,0)}
 else if(c=='arc'&&i==0){this.mp-=inf[1];const b=3.6*this.dm*1.25;for(let k=0;k<16;k++)G.pr.push(new Proj({type:'parrow',x:px+f*(50+k*20)+rnd(-6,6),y:py-300-rnd(0,90),vx:f*1.2,vy:11+rnd(0,2),ang:1.5,dmg:b,life:60,pr:0,hits:new Set(),rain:1}));burst(px+f*30,py-10,10,'#e8d8b0',3,18,3,0)}
 else if(c=='arc'&&i==1){this.mp-=inf[1];const a=this.an,s=28;this.face=Math.cos(a)>=0?1:-1;G.pr.push(new Proj({type:'parrow',pesado:1,x:px+Math.cos(a)*16,y:py+Math.sin(a)*16,vx:Math.cos(a)*s,vy:Math.sin(a)*s,ang:a,dmg:7*this.dm*1.25*4.2,life:60,pr:7,hits:new Set()}));shake(4);burst(px+Math.cos(a)*20,py+Math.sin(a)*20,12,['#fff','#ffe27a'],5,22,4,0)}
 else if(c=='arc'&&i==2){this.mp-=inf[1];this.vy=-9;this.kb=12;this.kbx=-f*2.6;this.inv=Math.max(this.inv,14);this.atk=null;for(const s of[-.18,0,.18])G.pr.push(new Proj({type:'parrow',x:px+f*16,y:py,vx:f*Math.cos(s)*17,vy:Math.sin(s)*17+2,ang:s,dmg:5*this.dm*1.25,life:70,pr:0,hits:new Set()}));burst(px,py+16,14,['#e8d8b0','#fff'],4,22,4,0)}
 if(ok)fcd()};
/* efeitos contínuos das habilidades */
const _hu=Player.prototype.update;
Player.prototype.update=function(){const I=Input;
 if(!this.cls)aplicaClasse(this);if(this.hcd)for(let k=0;k<3;k++)if(this.hcd[k]>0)this.hcd[k]--;if(this.kcd>0)this.kcd--;
 WEAPONS[0].n=ARMA_NOME[this.v0||'sword'];
 if(this.cls!='sem'&&this.wi!=0&&!this.dead)this.wi=0;
 if(!this.dead&&G.st=='play'){
  if(I.hit('habnext')){this.hab=((this.hab||0)+1)%3;tip('Habilidade: '+this.habInfo()[0])}
  if(I.hit('classe'))this.useHab();
  if(this.cls=='sem'&&I.hit('w1')&&this.wi==0){const o=['fist'].concat(this.ow.sword?['sword']:[],this.ow.katana?['katana']:[],this.ow.dagger?['dagger']:[]);this.v0=o[(o.indexOf(this.v0)+1)%o.length];tip('Arma: '+ARMA_NOME[this.v0]);this.atk=null}
  if(this.cls=='sam'&&this.wi==0&&I.hit('skill')&&this.kcd<=0&&!this.atk&&this.cast<=0){const a=this.an,px=this.x+11,py=this.y+20;this.face=Math.cos(a)>=0?1:-1;this.kcd=16;G.pr.push(new Proj({type:'kunai',x:px+Math.cos(a)*14,y:py+Math.sin(a)*14,vx:Math.cos(a)*16,vy:Math.sin(a)*16,dmg:4.5*this.dm,hits:new Set()}))}
  if(this.imp2>0){this.imp2--;this.dcd=0;this.rcd=0;if(this.imp2==0){G.ft.push(new Float(this.x+11,this.y-14,'Ímpeto acabou','#ffd36b'))}}
  if(this.ctr>0)this.ctr--;if(this.apar>0)this.apar--;
  if(this.sis){this.sisT++;if(this.sisT>8&&this.onG){this.sis=0;const px=this.x+11,py=this.y+40;this.sweep(px,py-10,150,3,12,new Set());for(const e of G.en)if(!e.dead&&!e.hid&&Math.abs(e.x+e.w/2-px)<170&&Math.abs(e.y+e.h-py)<60){e.stun=Math.max(e.stun||0,e.boss||e.mini?25:60);e.act=0}
   shake(13);G.hs=Math.max(G.hs,5);for(let k=0;k<3;k++)burst(px+(k-1)*50,py,18,['#cfd6e8','#8a6a4a','#fff'],6,36,6,.1);G.lv.breakRect({x:px-80,y:py-40,w:160,h:60},'axe')}}}
 const r=_hu.call(this);
 if(this.hz>0&&!this.dead){this.hz--;const px=this.x+11,py=this.y+20,m=this.hzm||1;
  if(this.hzSpin){if(this.hz%5==0)this.sweep(px,py,105,1.7,7,new Set());if(this.hz%3==0)burst(px+rnd(-40,40),py+rnd(-30,30),4,['#fff','#ffd36b'],4,18,3,0);this.vx=0;if(this.hz==0)this.hzSpin=0}
  else{const q=this.sweep(px+this.face*22,py,46,m,this.hzKb||8,this.hzSet);if(q){G.hs=Math.max(G.hs,2);if(this.hzStun)for(const e of G.en)if(!e.dead&&Math.abs(e.x+e.w/2-px-this.face*30)<60&&Math.abs(e.y-this.y)<60)e.stun=Math.max(e.stun||0,e.boss||e.mini?20:this.hzStun)}
   G.pa.push(new Particle(px,py,0,0,14,this.cls=='sam'?'rgba(230,240,255,.8)':'rgba(200,210,240,.7)',9))}
  if(this.hz==0){this.hzm=1;this.hzKb=0;this.hzStun=0}}
 return r};
/* defesas: contra-ataque, aparo perfeito e armadura pesada */
const _hh=Player.prototype.hurt;
Player.prototype.hurt=function(d,dir){
 if(!this.dead&&d<900&&!(this.inv>0||this.dash>0)){
  if(this.ctr>0){this.ctr=0;this.inv=Math.max(this.inv,30);const px=this.x+11,py=this.y+20;this.sweep(px,py,110,3.4,12,new Set());shake(8);G.hs=Math.max(G.hs,4);burst(px,py,26,['#fff','#cfe0ff'],6,28,5,0);G.ft.push(new Float(px,this.y-12,'Contra-ataque!','#cfe0ff'));return}
  if(this.apar>0){this.apar=0;this.inv=Math.max(this.inv,34);const px=this.x+11,py=this.y+20;this.sweep(px,py,100,1.2,9,new Set());for(const e of G.en)if(!e.dead&&!e.hid&&Math.hypot(e.x+e.w/2-px,e.y+e.h/2-py)<130){e.stun=Math.max(e.stun||0,e.boss||e.mini?30:90);e.act=0}shake(7);G.hs=Math.max(G.hs,4);burst(px+this.face*16,py,24,['#fff6c0','#fff'],6,30,5,0);G.ft.push(new Float(px,this.y-12,'Aparo Perfeito!','#fff6c0'));return}
  if(this.cls=='esp'&&!this.nopas)d=Math.max(1,Math.round(d*.85))}
 return _hh.call(this,d,dir)};
/* passivas: crítico do samurai, bônus do aprendiz, rastreio de abates e do golpe final */
const _he=hurtEnemy;
hurtEnemy=function(e,dmg,kx,kind){const P=G.pl;let d=dmg;if(P&&P.cls=='sam'&&Math.random()<.15){d*=2;G.ft.push(new Float(e.x+e.w/2,e.y-18,'Crítico!','#ffe27a'))}
 const was=e.dead;if(P)e.lastV=P.wi==0?(P.v0||'sword'):'outra';_he(e,d,kx,kind);if(!was&&e.dead&&P&&e.type=='drake'&&!P.ab.air){P.ab.air=1;G.msg={t:420,a:'Ataques no ar aprendidos!',b:'O Dragão das Alturas deixou sua técnica: ataque durante o pulo para girar (espada), arco (lança) ou esmagar (machado).'};G.ft.push(new Float(P.x+11,P.y-20,'Ataques no ar!','#9be8ff',120))}
 if(!was&&e.dead&&P&&P.q&&!e.boss&&!e.mini)P.q.k++};
const _gg=Player.prototype.gain;
Player.prototype.gain=function(xp,gd,x,y){if(this.cls=='sem'){xp=Math.round(xp*1.15);gd=Math.round(gd*1.15)}return _gg.call(this,xp,gd,x,y)};
/* ---------- armas por classe: números dos combos e desenho ---------- */
{const _at=Player.prototype.attack;Player.prototype.attack=function(){const r=_at.call(this);const a=this.atk;if(a&&!a.mv&&!a.vs&&this.wi==0&&this.v0&&this.v0!='sword'){const S=this.vsc(),w=a.w;a.vs=1;a.w=Object.assign(Object.create(Weapon.prototype),w,{dur:Math.max(5,Math.round(w.dur*S.ds)),hitAt:Math.max(2,Math.round(w.hitAt*S.ds)),reach:w.reach+S.dr});a.dmg*=S.dd}return r}}
let WV='sword';const _dw2=drawWeapon;
drawWeapon=function(i,a,x){if(i==0&&!ARCO&&WV!='sword'){g.save();g.rotate(a);g.translate(0,-x);
  if(WV=='fist'){g.fillStyle='#e0a878';g.beginPath();g.arc(0,-4,5.5,0,6.28);g.fill();g.fillStyle='#b8805a';g.fillRect(-4,-1,8,3);g.fillStyle='#fff3';g.fillRect(-3,-8,3,2)}
  else   if(WV=='katana'){g.fillStyle='#2a2a3a';g.fillRect(-2,0,4,11);g.fillStyle='#c0a040';g.fillRect(-5,-2,10,3);g.fillStyle='#eef4ff';g.beginPath();g.moveTo(-2,-2);g.quadraticCurveTo(-4,-26,3,-46);g.lineTo(3,-44);g.quadraticCurveTo(2,-24,2.5,-2);g.fill();g.fillStyle='#fff';g.fillRect(-.5,-30,1,24)}
  else{g.fillStyle='#4a3020';g.fillRect(-1.5,0,3,7);g.fillStyle='#a08a50';g.fillRect(-5,-2,10,2.5);g.fillStyle='#e4ecf8';g.beginPath();g.moveTo(-2.5,-2);g.lineTo(0,-20);g.lineTo(2.5,-2);g.fill()}
  g.restore();return}return _dw2(i,a,x)};
{const _pd=Player.prototype.draw;Player.prototype.draw=function(){WV=this.v0||'sword';_pd.call(this);WV='sword';if(this.dead)return;const px=this.x+11,py=this.y+20;
 if(this.apar>0){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,246,192,'+(.25+.2*Math.sin(G.tm/2))+')';g.beginPath();g.arc(px,py,34,0,6.28);g.fill();g.restore()}
 if(this.ctr>0){g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(200,225,255,'+(.4+.3*Math.sin(G.tm/2))+')';g.lineWidth=3;g.beginPath();g.arc(px,py,30+(this.ctr%8),0,6.28);g.stroke();g.restore()}
 if(this.imp2>0){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,180,60,.18)';g.beginPath();g.arc(px,py,30,0,6.28);g.fill();g.restore()}}}
/* ---------- novo jogo ---------- */
const _ng4=newGame;
newGame=function(){_ng4();const P=G.pl;P.cls=G.cls;P.ow={sword:0,katana:0,dagger:0};P.v0=null;P.q={s:0,k:0};aplicaClasse(P);P.ab.none=1;if(G.cls!='sem')P.ab.charge=0};
if(G.pl){G.pl.q={s:0,k:0};aplicaClasse(G.pl)}
/* ---------- loja: katana e adaga para a Sem Classe, itens por classe ---------- */
{const _fi=LOJA.F.itens;LOJA.F.itens=P=>{let l=_fi(P).filter(i=>i.id!='escudo'||P.cls=='esp').filter(i=>i.id!='corda'||P.cls=='arc');
 if(P.cls=='sem'){P.ow=P.ow||{};for(const[k,n,pr,ic]of[['sword','Espada','Lâmina equilibrada. Troque de arma apertando 1.',180],['katana','Katana','Lâmina curva e veloz. Troque de arma apertando 1.',520],['dagger','Adaga','Muito rápida e curta. Troque de arma apertando 1.',420]])l.push({id:'w_'+k,ic:'⚔',nome:n,desc:pr,nivel:P.ow[k]?1:0,max:1,custo:ic,aplica:()=>P.ow[k]=1})}
 return l};
 const _cp=comprar;comprar=function(s,id){return _cp(s,id)}}
/* ---------- NPC: Mestre Aldric ensina a carga do ataque ---------- */
const NPCS=[{c:27,l:2,r:FL[2],k:'N',n:'Mestre Aldric'},{c:34,l:2,r:FL[2],k:'K',n:'Mestra Kaori'}];
const CUSTO_ROLAR=100;
function kaoriFala(){const P=G.pl;
 if(P.ab.roll)G.msg={t:240,a:'Mestra Kaori',b:'Aperte ↓ duas vezes para rolar. Correndo (Shift) e rolando você escorrega. A rolagem deixa você invulnerável por um instante.'};
 else if(P.gold>=CUSTO_ROLAR){P.gold-=CUSTO_ROLAR;P.ab.roll=1;G.msg={t:420,a:'Rolar aprendido!',b:'Aperte ↓↓ para rolar e desviar. Correndo com Shift e rolando você escorrega.'};burst(P.x+11,P.y+20,40,['#ffd36b','#fff'],6,40,6,0)}
 else G.msg={t:220,a:'Mestra Kaori',b:'Ensino a rolar por '+CUSTO_ROLAR+' de ouro. Volte quando tiver o suficiente.'}}
function npcPerto(){const P=G.pl;for(const n of NPCS)if(Math.abs(P.y+40-n.r*T)<70&&Math.abs(P.x+11-(n.c*T+16))<64)return n;return null}
const QUEST_ABATES=8;
function npcFala(){const n0=npcPerto();if(n0&&n0.k=='K')return kaoriFala();const P=G.pl,q=P.q=P.q||{s:0,k:0};
 if(q.s==0){q.s=1;q.k=0;G.msg={t:320,a:'Mestre Aldric',b:'Quer dominar a Carga do Ataque? Derrote '+QUEST_ABATES+' inimigos e volte aqui.'}}
 else if(q.s==1){if(q.k>=QUEST_ABATES){q.s=2;P.ab.charge=1;G.msg={t:420,a:'Carga do Ataque aprendida!',b:'Segure J: a arma carrega (espada 3s, lança 2s, machado 5s) e solta o especial. Combine com Fogo ou Gelo.'};burst(P.x+11,P.y+20,40,['#ffd36b','#fff'],6,40,6,0);P.gain(60,120,P.x,P.y)}else G.msg={t:200,a:'Mestre Aldric',b:'Ainda faltam '+(QUEST_ABATES-q.k)+' inimigos.'}}
 else G.msg={t:200,a:'Mestre Aldric',b:'Segure J para carregar. Quanto mais forte a arma, mais demora.'}}
const _dp6=drawPOI;
drawPOI=function(){_dp6();const P=G.pl;for(const n of NPCS){if(n.l!=2)continue;const x=n.c*T+16,y=n.r*T;if(x<G.cam.x-60||x>G.cam.x+VW+60)continue;const t=G.tm;
  g.save();g.translate(x,y);g.scale(1.3,1.3);g.fillStyle='rgba(0,0,0,.3)';g.beginPath();g.ellipse(0,0,14,4,0,0,6.28);g.fill();
  g.fillStyle=n.k=='K'?'#a02a3a':'#5a3a8a';g.beginPath();g.moveTo(-11,0);g.lineTo(-8,-30);g.lineTo(8,-30);g.lineTo(11,0);g.fill();g.fillStyle=n.k=='K'?'#c0485a':'#7a56b0';g.fillRect(-8,-30,16,5);
  g.fillStyle='#e8c9a0';g.fillRect(-5,-42,10,11);g.fillStyle='#e8e8f0';g.beginPath();g.moveTo(-6,-32);g.lineTo(0,-24);g.lineTo(6,-32);g.fill();g.fillRect(-6,-44,12,4);
  g.fillStyle='#2a1a3a';g.fillRect(-3,-39,2,2);g.fillRect(2,-39,2,2);if(n.k!='K'){g.fillStyle='#7a5a3a';g.fillRect(12,-38,3,38);g.fillStyle=P.ab.charge?'#9be8ff':'#ffd36b';g.beginPath();g.arc(13.5,-41,4+Math.sin(t/10),0,6.28);g.fill()}
  const q=P.q||{s:0,k:0};if(n.k=='K'){if(!P.ab.roll){g.fillStyle='#ffd36b';g.font='bold 18px Georgia';g.textAlign='center';g.fillText('!',0,-52-Math.sin(t/8)*3)}}else if(q.s==0||(q.s==1&&q.k>=QUEST_ABATES)){g.fillStyle='#ffd36b';g.font='bold 18px Georgia';g.textAlign='center';g.fillText(q.s==0?'!':'?',0,-52-Math.sin(t/8)*3)}
  g.font='bold 11px Georgia';g.fillStyle='#fff';g.textAlign='center';g.fillText(n.n,0,-62);g.restore()}
 const n=npcPerto();if(n&&G.st=='play'){g.fillStyle='#ffd36b';g.font='14px Georgia';g.textAlign='center';g.fillText(BIND.interact.map(keyName).join(' / ')+': falar com '+n.n,G.cam.x+VW/2,G.cam.y+VH-52)}};
const _hu2=Player.prototype.update;
Player.prototype.update=function(){if(!this.dead&&G.st=='play'&&!G.near&&Input.hit('interact')){const n=npcPerto();if(n)npcFala()}return _hu2.call(this)};
/* ---------- menu de classe com bloqueios ---------- */
menuClasse=function(){let h=ov.innerHTML;const i=h.indexOf('<button id="b">Jogar</button>');if(i<0)return;
 h=h.replace('Ache o Pulo Duplo no Inferno para subir às montanhas e nuvens.','Siga os altares na ordem: Cura, Pulo Duplo, Lança, Fogo, Esquiva, Gelo e Machado.');
 {const a=h.indexOf('<div class="k">'),z=h.indexOf('</div>',a);if(a>=0&&z>a)h=h.slice(0,a)+'<details class="kd"><summary>Ver controles</summary>'+h.slice(a,z+6)+'</details>'+h.slice(z+6)}
 const j=h.indexOf('<button id="b">Jogar</button>'),u=unlocked();
 const cards='<div class="cls"><h3>Escolha sua classe</h3><div class="cls-l">'+CLS_ORD.map((k,n)=>{const H=HAB[k],lk=!u.includes(k);
  return '<button class="cls-c'+(G.cls==k?' on':'')+'" data-c="'+k+'"'+(lk?' disabled':'')+'><b>'+(n+1)+'. '+(lk?'🔒 ':CLASSES[k].ic+' ')+CLASSES[k].n+'</b><span>'+(lk?'Bloqueada: com a Sem Classe, derrote o chefão final usando '+{sam:'a katana',esp:'a espada',arc:'a adaga'}[k]+'.':CLASSES[k].d)+'</span><span class="cls-h">'+H.a.map(a=>'• '+a[0]).join('<br>')+'<br>★ '+H.pas[0]+': '+H.pas[1]+'</span></button>'}).join('')+'</div></div>';
 ov.innerHTML=h.slice(0,j)+cards+h.slice(j);
 const b=document.getElementById('b');b.onclick=start;const kc=document.getElementById('kc');if(kc)kc.onclick=()=>showKeys('title');b.focus();
 ov.querySelectorAll('button[data-c]').forEach(e=>e.onclick=()=>{setClasse(e.dataset.c);show('title')})};
addEventListener('keydown',e=>{if(G.st=='title'&&/^Digit[1-4]$/.test(e.code)){setClasse(CLS_ORD[+e.code[5]-1]);show('title')}},true);
if(document.head&&document.createElement){const st=document.createElement('style');st.textContent='.cls-h{font-size:11px;color:#ffd9a0;opacity:.9;line-height:1.35}.cls-c:disabled{opacity:.45;cursor:not-allowed}.cls-c{flex:1 1 150px!important;max-width:190px!important}';document.head.appendChild(st)}
/* ---------- HUD: habilidade selecionada e passiva ---------- */
const _hud3=hud;
hud=function(){_hud3();const P=G.pl;if(!P||!P.cls)return;const inf=P.habInfo(),i=P.hab||0,cd=(P.hcd||[0,0,0])[i],tot=HCD[CLS_ORD.indexOf(P.cls)][i];
 pill(10,164,150,30,7,'rgba(10,8,18,.8)','#5a4a2a');texto(BIND.classe.map(keyName).join('/')+' · '+inf[0],85,177,'center',10,cd>0?'#9a9aaa':'#ffe9c4');barra(14,184,142,5,cd>0?1-cd/tot:1,cd>0?'#5a9ac8':'#9be8ff',cd>0?'#2a5a88':'#4ab0e0');
 texto('★ '+HAB[P.cls].pas[0]+'  ·  '+BIND.habnext.map(keyName).join('/')+' troca habilidade',10,206,'left',9,'#d8c8a0')};
if(G.st=='title')show('title');
