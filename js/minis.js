'use strict';
/* Etapa 6: 16 mini chefes espalhados pelo mundo. Cada um tem visual próprio, pelo menos 3 ataques (mais um quarto
   quando enfurece), uma fase de fúria abaixo de 50% de vida e uma recompensa permanente. */
const MINIS=[
 {id:'m_corvo',n:'Corvo Tempestuoso',l:0,at:150,fam:'ave',w:76,h:54,hp:700,voa:1,col:'#3a3a5a',c2:'#9bd6ff',atk:['tiros','mergulho','tornado','anel'],rw:['hp','+15 de vida máxima']},
 {id:'m_raia',n:'Raia das Nuvens',l:0,at:520,fam:'raia',w:118,h:46,hp:780,voa:1,col:'#6a8ad0',c2:'#e8f4ff',atk:['laser','anel','persegue','tornado'],rw:['dano','+10% de dano']},
 {id:'m_sentinela',n:'Sentinela Dourada',l:0,at:880,fam:'sentinela',w:50,h:86,hp:850,voa:1,col:'#d4af37',c2:'#fff6c0',atk:['tiros','teleporta','zonas','mergulho'],rw:['rec','Habilidades e dash recarregam mais rápido']},
 {id:'m_yeti',n:'Ogro da Neve',l:1,at:200,fam:'yeti',w:86,h:100,hp:900,col:'#dfe8f5',c2:'#8aa0c0',atk:['carga','salto','rochas','onda'],rw:['arm','-4% de dano recebido']},
 {id:'m_aranha',n:'Aranha de Gelo',l:1,at:560,fam:'aranha',w:84,h:52,hp:760,col:'#4a6a9a',c2:'#bfe8ff',atk:['tiros','salto','veneno','espinhos'],rw:['mana','+20 de mana máxima']},
 {id:'m_eremita',n:'Eremita de Pedra',l:1,at:900,fam:'orbe',w:60,h:60,hp:800,voa:1,col:'#7a7a88',c2:'#ffd36b',atk:['teleporta','anel','laser','persegue'],rw:['dano','+10% de dano']},
 {id:'m_arvore',n:'Ent Ancestral',l:2,at:150,fam:'arvore',w:86,h:116,hp:950,col:'#5a3a20',c2:'#2f7a3a',atk:['espinhos','rochas','onda','redemoinho'],rw:['hp','+15 de vida máxima']},
 {id:'m_negro',n:'Cavaleiro Negro',l:2,at:480,fam:'cavaleiro',w:58,h:88,hp:880,col:'#2a2a38',c2:'#c0c0d0',atk:['carga','salto','tiros','redemoinho'],rw:['vamp','Cura 3 de vida a cada inimigo derrotado']},
 {id:'m_bruxa',n:'Bruxa do Pântano',l:2,at:820,fam:'bruxa',w:58,h:84,hp:780,voa:1,col:'#3a6a3a',c2:'#b0ff6a',atk:['veneno','persegue','teleporta','anel'],rw:['rmana','Recupera mana lentamente']},
 {id:'m_javali',n:'Javali Rei',l:2,at:1100,fam:'javali',w:100,h:66,hp:920,col:'#6a4a30',c2:'#ffd36b',atk:['carga','onda','salto','redemoinho'],rw:['ouro','+10% de ouro']},
 {id:'m_cristal',n:'Golem de Cristal',l:3,at:200,fam:'cristal',w:74,h:90,hp:960,col:'#5ac8e8',c2:'#e8ffff',atk:['zonas','anel','onda','espinhos'],rw:['mana','+20 de mana máxima']},
 {id:'m_morcego',n:'Morcego Rei',l:3,at:620,fam:'morcego',w:96,h:62,hp:820,voa:1,col:'#4a2a5a',c2:'#ff6a9a',atk:['mergulho','tiros','tornado','anel'],rw:['rec','Habilidades e dash recarregam mais rápido']},
 {id:'m_polvo',n:'Polvo Abissal',l:3,at:960,fam:'polvo',w:86,h:84,hp:980,col:'#6a2a8a',c2:'#ff9aff',atk:['espinhos','veneno','persegue','redemoinho'],rw:['hp','+15 de vida máxima']},
 {id:'m_demonio',n:'Senhor das Chamas',l:4,at:200,fam:'demonio',w:68,h:94,hp:1050,col:'#a02a1a',c2:'#ffb02a',atk:['onda','anel','tiros','zonas'],rw:['dano','+10% de dano']},
 {id:'m_cerbero',n:'Cérbero',l:4,at:600,fam:'cao',w:106,h:66,hp:1000,col:'#3a2418',c2:'#ff5a2a',atk:['carga','tiros','salto','onda'],rw:['arm','-4% de dano recebido']},
 {id:'m_ceifador',n:'Ceifador de Cinzas',l:4,at:960,fam:'ceifador',w:60,h:100,hp:900,voa:1,col:'#1a1a22',c2:'#9affd0',atk:['teleporta','laser','persegue','tornado'],rw:['rvida','Regenera vida lentamente']}];
for(const m of MINIS){ETYPES[m.id]={w:m.w,h:m.h,hp:m.hp,col:m.col,sp:m.voa?2.6:2.2,mini:1,touch:14};MINI_D[m.id]={nome:m.n,sub:'Mini chefe',lim:[.5],m}}
const REW={hp:P=>{P.mhp+=15;P.hp+=15},mana:P=>{P.mmx+=20;P.mp+=20},dano:P=>{P.mdm=(P.mdm||0)+.1},rec:P=>{P.rl=(P.rl||0)+.5},arm:P=>{P.mdr=(P.mdr||0)+.04},vamp:P=>{P.vamp=(P.vamp||0)+3},rmana:P=>{P.rmana=(P.rmana||0)+.04},rvida:P=>{P.rvida=(P.rvida||0)+.012},ouro:P=>{P.fl=(P.fl||0)+1}};
/* ---------- posição no mundo: trecho plano e livre ---------- */
function posMini(L,m){const gt=L.gt[m.l],plano=c=>{for(let q=c-5;q<=c+5;q++)if(gt[q]!=gt[c])return false;return true};
 for(let d=0;d<500;d++)for(const s of[1,-1]){const c=m.at+s*d;if(c<80||c>1185)continue;
  if(sh(m.l,c)||sh(m.l,c-6)||sh(m.l,c+6)||[...ALT,...SHOPS].some(k=>k.l==m.l&&Math.abs(c-k.c)<12)||(m.l==2&&CASTLES.some(x=>c>x-14&&c<x+CW+14))||!plano(c))continue;
  if(L.chests.some(o=>Math.abs(o.x/T-c)<8&&Math.abs(o.y/T-gt[c])<6))continue;let lv=true;for(let q=c-3;q<=c+3&&lv;q++)for(let r=gt[c]-7;r<gt[c];r++)if(L.at(q,r)!=0){lv=false;break}if(!lv)continue;return c}return m.at}
const _ngm=newGame;
newGame=function(){_ngm();const L=G.lv;for(const m of MINIS){const c=posMini(L,m),e=new Enemy(m.id,c,L.gt[m.l][c]-1);e.l=m.l;e.m=m;if(m.voa){e.y-=70}G.en.push(e)}};
/* ---------- ataques ---------- */
const gy=P=>P.y+40;
const AM={
 tiros:(e,P,d,t,f)=>{if(t<24)e.flash=t%4<2?2:0;if(t==24)leque(e,Math.atan2(d.dy,d.dx),f==2?5:3,5.2,9,.3);return t>46},
 mergulho:(e,P,d,t)=>{if(t<24)e.flash=t%4<2?2:0;else{if(t==24){e.sx=d.dx/d.ad*9.5;e.sy=d.dy/d.ad*9.5}if(t<60){e.x+=e.sx;e.y+=e.sy}}return t>64},
 carga:(e,P,d,t,f)=>{if(t==1)e.cdir=Math.sign(d.dx)||1;if(t<24)e.flash=t%4<2?2:0;else if(t<62)e.mvx=e.cdir*(f==2?7.4:6);return t>66},
 salto:(e,P,d,t)=>{if(t==1){e.vy=-14.5;e.jx=Math.sign(d.dx)||1}if(t<18)e.flash=t%4<2?2:0;e.mvx=(!e.onG||t<6)?e.jx*Math.min(4.6,d.ad/18):0;if(t>8&&e.onG){burst(e.x+e.w/2,e.y+e.h,24,[e.col,'#fff'],6,28,5,.2);shake(9);if(d.ad<190&&P.onG)P.hurt(14,d.dx>0?1:-1);return true}return t>90},
 onda:(e,P,d,t,f)=>{if(t<24)e.flash=t%4<2?2:0;if(t==24||(f==2&&t==42)){shake(6);onda(e,1,0,11);onda(e,-1,0,11)}return t>56},
 rochas:(e,P,d,t,f)=>{if(t<24)e.flash=t%4<2?2:0;if(t==24||(f==2&&t==38)){const T0=44;rocha(e.x+e.w/2,e.y+8,d.dx/T0,d.dy/T0-.16*T0,12)}return t>58},
 anel:(e,P,d,t,f)=>{if(t<22)e.flash=t%4<2?2:0;if(t==22)anel(e,f==2?14:10,3.6,9,0);if(f==2&&t==38)anel(e,14,3.6,9,.22);return t>52},
 zonas:(e,P,d,t,f)=>{if(t==1){const n=f==2?5:3;for(let i=0;i<n;i++)zona(P.x+11+(i-(n-1)/2)*90,P.y-480,46,560,42,12,15,'#ffb02a')}if(t<24)e.flash=t%4<2?2:0;return t>62},
 tornado:(e,P,d,t,f)=>{if(t<20)e.flash=t%4<2?2:0;if(t%16==4&&t<96)zona(P.x+11+rnd(-220,220),P.y-480,40,560,34,10,13,'#bfe8ff');return t>110},
 espinhos:(e,P,d,t)=>{if(t==1){const s=Math.sign(d.dx)||1,g0=gy(P);for(let i=0;i<7;i++)zona(e.x+e.w/2+s*(60+i*62),g0-76,46,76,26+i*5,14,13,'#c0e0ff')}if(t<20)e.flash=t%4<2?2:0;return t>74},
 veneno:(e,P,d,t)=>{if(t<16)e.flash=t%4<2?2:0;if(t%22==6&&t<110)zona(P.x+11+rnd(-50,50),gy(P)-30,76,30,34,50,8,'#7aff6a');return t>124},
 persegue:(e,P,d,t,f)=>{if(t<24)e.flash=t%4<2?2:0;if(t==24||(f==2&&t==34))G.pr.push(new Proj({type:'orbe',own:'e',x:e.x+e.w/2,y:e.y+e.h/2,vx:0,vy:-2,dmg:11,w:18,h:18,t:0}));return t>50},
 teleporta:(e,P,d,t)=>{if(t==1){e.hid=1;burst(e.x+e.w/2,e.y+e.h/2,20,[e.col,'#fff'],5,24,4,0)}
  if(t==26){const nx=P.x+11+(Math.random()<.5?-1:1)*160-e.w/2;if(livre(nx,e.y,e.w,e.h))e.x=nx;e.hid=0;burst(e.x+e.w/2,e.y+e.h/2,20,[e.col,'#fff'],5,24,4,0)}if(t>26&&t<48)e.flash=t%4<2?2:0;if(t==48)anel(e,8,3.6,9,0);return t>62},
 laser:(e,P,d,t)=>{if(t==1)zona(P.x+11,P.y+6,1700,24,50,16,13,'#ff4a8a');if(t<26)e.flash=t%4<2?2:0;return t>82},
 redemoinho:(e,P,d,t,f)=>{if(t==1){const g0=e.y+e.h;for(let i=-3;i<=3;i++)if(i)zona(e.x+e.w/2+i*70,g0-70,54,70,28+Math.abs(i)*5,14,14,'#ffb02a')}if(t<22)e.flash=t%4<2?2:0;return t>66}};
const _mpo=Proj.prototype.update,_mpd=Proj.prototype.draw;
Proj.prototype.update=function(){if(this.type!='orbe')return _mpo.call(this);const P=G.pl;this.t++;
 if(this.t>20){const a=Math.atan2(P.y+20-this.y,P.x+11-this.x),sp=2.7;this.vx+=(Math.cos(a)*sp-this.vx)*.06;this.vy+=(Math.sin(a)*sp-this.vy)*.06}
 this.x+=this.vx;this.y+=this.vy;if(this.t%3==0)G.pa.push(new Particle(this.x,this.y,0,0,14,'rgba(255,120,220,.7)',5));
 if(!P.dead&&Math.hypot(P.x+11-this.x,P.y+20-this.y)<20){P.hurt(this.dmg,Math.sign(this.vx)||1);this.dead=1;burst(this.x,this.y,10,['#ff78dc','#fff'],4,18,4,0)}
 for(const q of G.pr)if(q.own!='e'&&q.type!='orbe'&&Math.hypot(q.x-this.x,q.y-this.y)<16&&(q.type=='fire'||q.type=='ice'||q.type=='parrow'||q.type=='kunai')){this.dead=1;burst(this.x,this.y,8,['#ff78dc','#fff'],4,16,3,0);break}
 if(this.t>240)this.dead=1};
Proj.prototype.draw=function(){if(this.type!='orbe')return _mpd.call(this);g.save();g.globalCompositeOperation='lighter';const r=9+Math.sin(G.tm/3)*2,gr=g.createRadialGradient(this.x,this.y,1,this.x,this.y,r*2);gr.addColorStop(0,'#fff');gr.addColorStop(.4,'#ff78dc');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.beginPath();g.arc(this.x,this.y,r*2,0,6.28);g.fill();g.restore()};
function miniAI(e,P){if(P.dead)return;const D=MINI_D[e.type],m=D.m,voa=!!m.voa,cx=e.x+e.w/2,cy=e.y+e.h/2,dx=P.x+11-cx,dy=P.y+20-cy,d={dx,dy,ad:Math.hypot(dx,dy)||1,cx,cy};
 if(!e.on){if(Math.abs(dx)<(voa?560:470)&&Math.abs(dy)<(voa?420:300)){e.on=1;e.ph=1;e.st=0;e.cd=60;G.boss=e;G.msg={t:200,a:m.n,b:'Mini chefe'};shake(6)}else{if(!voa)gnd(e,0);return}}
 const f=e.hp<e.maxhp*.5?2:1;if(f>e.ph){e.ph=2;e.phT=50;e.st=0;e.cd=30;G.msg={t:120,a:m.n,b:'Enfurecido!'};shake(9);burst(cx,cy,30,[e.col,'#fff'],6,32,5,0)}
 if(e.phT>0){e.phT--;e.flash=e.phT%6<3?2:0;e.inv2=1;if(!voa)gnd(e,0);return}e.inv2=0;e.dir=dx>0?1:-1;e.mvx=0;
 if(e.st==0){if(voa){e.x+=cl((P.x+11+Math.sin(G.tm/45)*210-cx)*.03,-3.4,3.4);e.y+=cl((P.y-130+Math.sin(G.tm/22)*16-cy)*.04,-3,3)}else e.mvx=Math.abs(dx)>110?Math.sign(dx)*e.sp*.7:0;
  e.cd--;if(e.cd<=0){const pl=f==2?m.atk:m.atk.slice(0,3),ok=pl.filter(a=>!(a=='salto'||a=='carga'||a=='mergulho')||(voa?a=='mergulho':a!='mergulho'));e.at=ok[Math.floor(Math.random()*ok.length)];e.st=1;e.stt=0}}
 if(e.st==1){e.stt++;if(AM[e.at](e,P,d,e.stt,f)){e.st=0;e.cd=f==2?38:62;e.flash=0}}
 if(!voa)gnd(e,e.mvx||0);
 if(!e.hid&&ovl(e,P))P.hurt(e.touch,Math.sign(dx)||1)}
/* ---------- recompensas ---------- */
const _hm=hurtEnemy;
hurtEnemy=function(e,dmg,kx,kind){const was=e.dead,P=G.pl;_hm(e,dmg,kx,kind);
 if(!was&&e.dead&&P){if(P.vamp&&!e.boss)P.hp=Math.min(P.mhp,P.hp+P.vamp);
  if(MINI_D[e.type]){const m=MINI_D[e.type].m;REW[m.rw[0]](P);P.mr=(P.mr||0)+1;if(G.boss===e)G.boss=null;P.gain(Math.round(e.xp*.5),Math.round(e.gold*.5),e.x,e.y);G.msg={t:300,a:m.n+' derrotado!',b:'Recompensa: '+m.rw[1]+' ('+P.mr+'/16)'};burst(e.x+e.w/2,e.y+e.h/2,50,[e.col,m.c2,'#fff'],7,44,6,0)}}};
const _mu=Player.prototype.update;
Player.prototype.update=function(){const r=_mu.call(this);if(!this.dead&&G.st=='play'){if(this.rmana)this.mp=Math.min(this.mmx,this.mp+this.rmana);if(this.rvida&&this.hp<this.mhp)this.hp=Math.min(this.mhp,this.hp+this.rvida)}return r};
const _mh=Player.prototype.hurt;
Player.prototype.hurt=function(d,dir){if(this.mdr&&d<900)d=Math.max(1,Math.round(d*(1-this.mdr)));return _mh.call(this,d,dir)};
/* ---------- desenho: uma silhueta própria para cada mini chefe ---------- */
const _md2=Enemy.prototype.draw;
Enemy.prototype.draw=function(){if(!MINI_D[this.type]||this.dead||this.hid)return _md2.call(this);
 const m=MINI_D[this.type].m,W=this.w,H=this.h,f=this.flash>0,C=f?'#fff':m.col,C2=f?'#fff':m.c2,t=G.tm,s=Math.sin(t/8);
 g.save();g.translate(this.x+W/2,this.y+H/2);g.scale(this.dir||1,1);
 const E=(x,y,rx,ry,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,6.28);g.fill()},Q=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()},R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)},eye=(x,y,c)=>{R(f?'#f00':c||'#ffe27a',x,y,5,4)},L=(x,y,x2,y2,c,w)=>{g.strokeStyle=c;g.lineWidth=w||3;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke()};
 const fm=m.fam;
 if(fm=='ave'){const a=Math.sin(t/4)*.7;Q(C2,-6,0,-30,-26*(1-a),-W/2,-8-a*20,-14,4);Q(C2,6,0,30,-26*(1-a)+8,W/2-6,-10-a*20,14,4);E(0,0,W*.3,H*.3,C);Q(C,-W*.3,0,-W*.52,6,-W*.3,10);Q('#ffb02a',W*.28,-3,W*.5,2,W*.28,6);eye(W*.14,-8);R(C2,-4,H*.2,3,10);R(C2,4,H*.2,3,10)}
 else if(fm=='raia'){Q(C,-W/2,0,0,-H/2+s*3,W/2,0,0,H/2+s*3);Q(C2,-W/3,0,0,-H/5,W/3,0,0,H/5);L(-W/2,0,-W/2-26,8+s*4,C,3);eye(W*.16,-6);eye(W*.16,6,C2);for(let i=-2;i<=2;i++)R(C2,i*W*.14-1,H*.3,2,8+s*2)}
 else if(fm=='sentinela'){Q('#ffb02a',-10,H*.28,0,H/2+6+Math.sin(t/3)*4,10,H*.28);R(C,-W*.32,-8,W*.64,H*.4);R(C2,-W*.2,-4,W*.4,6);E(0,-H*.32,W*.26,W*.26,C);R('#1a1a22',-W*.16,-H*.34,W*.32,5);Q('#c02a3a',-3,-H*.5+4,0,-H*.5-14,3,-H*.5+4);L(W*.34,H*.3,W*.4,-H*.48,'#e8e8f0',3);Q('#e8e8f0',W*.4-4,-H*.48,W*.4,-H*.5-14,W*.4+4,-H*.48);E(-W*.4,0,W*.14,H*.22,C2)}
 else if(fm=='yeti'){E(0,H*.05,W*.42,H*.4,C);E(0,-H*.38,W*.24,H*.16,C);const a=s*.25;L(-W*.36,-4,-W*.5,H*.3+a*20,C,12);L(W*.36,-4,W*.5,H*.3-a*20,C,12);R(C2,-W*.3,H*.38,W*.2,H*.12);R(C2,W*.1,H*.38,W*.2,H*.12);eye(-8,-H*.4,'#6ad0ff');eye(5,-H*.4,'#6ad0ff');for(let i=0;i<5;i++)Q(C2,-W*.36+i*W*.18,-H*.1,-W*.3+i*W*.18,-H*.2,-W*.26+i*W*.18,-H*.1)}
 else if(fm=='aranha'){E(0,0,W*.32,H*.34,C);E(W*.26,-2,W*.16,H*.2,C);for(let i=0;i<4;i++){const k=Math.sin(t/5+i)*5,x=-W*.2+i*W*.14;L(x,2,x-W*.12,H*.36+k,C2,3);L(x-W*.12,H*.36+k,x-W*.2,H*.5,C2,3);L(x+8,2,x+W*.14,H*.36-k,C2,3);L(x+W*.14,H*.36-k,x+W*.24,H*.5,C2,3)}for(let i=0;i<4;i++)eye(W*.22+(i%2)*6,-8+(i>>1)*6,'#ff4a4a');E(-W*.1,-2,5,4,C2)}
 else if(fm=='orbe'){const r=W*.34;E(0,0,r,r,C);E(0,0,r*.6,r*.6,'#2a2a38');g.strokeStyle=C2;g.lineWidth=3;g.beginPath();g.ellipse(0,0,W*.5,H*.16,t/30,0,6.28);g.stroke();for(let i=0;i<3;i++){const a=t/20+i*2.1;R(C2,Math.cos(a)*W*.5-3,Math.sin(a)*H*.5-3,6,6)}E(3,0,8,8,f?'#f00':C2);E(3,0,3,5,'#1a1a22')}
 else if(fm=='arvore'){R(C,-W*.16,-H*.1,W*.32,H*.6);R(C,-W*.3,H*.42,W*.6,H*.08);const a=s*.2;L(-W*.14,-H*.05,-W*.5,-H*.2+a*20,C,9);L(W*.14,-H*.05,W*.5,-H*.2-a*20,C,9);E(0,-H*.32,W*.46,H*.2,C2);E(-W*.26,-H*.24,W*.22,H*.12,f?'#fff':'#3a9a4a');E(W*.26,-H*.24,W*.22,H*.12,f?'#fff':'#3a9a4a');R('#1a0e08',-12,-H*.04,8,12);R('#1a0e08',4,-H*.04,8,12);eye(-11,-H*.02,'#ffb02a');eye(5,-H*.02,'#ffb02a');R('#1a0e08',-8,H*.14,16,6)}
 else if(fm=='cavaleiro'){const k=Math.sin(t/6)*4;R(C,-W*.3,H*.18+k,W*.2,H*.3);R(C,W*.1,H*.18-k,W*.2,H*.3);R(C,-W*.34,-H*.2,W*.68,H*.42);R(C2,-W*.1,-H*.12,W*.2,5);E(0,-H*.34,W*.24,H*.14,C);R('#ff4a4a',-W*.14,-H*.36,W*.28,4);Q('#8a1a2a',-4,-H*.46,0,-H*.54,4,-H*.46);Q(C2,W*.2,-H*.2,W*.52,-H*.12,W*.5,H*.14,W*.3,H*.26);L(-W*.3,0,-W*.6,-H*.3,'#c0c0d0',4)}
 else if(fm=='bruxa'){Q(C,-W*.34,H*.46,0,-H*.1,W*.34,H*.46);E(0,-H*.16,W*.18,H*.1,'#9ad28a');Q('#1a1a22',-W*.42,-H*.2,0,-H*.5,W*.42,-H*.2);R('#1a1a22',-W*.46,-H*.22,W*.92,5);eye(-8,-H*.18,'#ff4a4a');eye(3,-H*.18,'#ff4a4a');L(W*.34,H*.3,W*.4,-H*.3,'#7a5a3a',3);E(W*.4,-H*.34,7,7,f?'#fff':C2);for(let i=0;i<3;i++)E(-W*.2+i*W*.2,H*.5+Math.sin(t/5+i)*3,4,3,C2)}
 else if(fm=='javali'){const k=Math.sin(t/4)*4;E(0,0,W*.4,H*.34,C);E(W*.36,-2,W*.18,H*.24,C);for(const x of[-.28,-.1,.12,.28])R(C,W*x-4,H*.18,8,H*.3+(x>0?k:-k));Q('#f8f0d0',W*.5,2,W*.62,-12,W*.52,-4);Q('#f8f0d0',W*.5,6,W*.64,14,W*.52,8);eye(W*.34,-10,'#ff4a4a');Q(C2,-6,-H*.36,0,-H*.52,6,-H*.36);Q(C2,8,-H*.36,14,-H*.52,20,-H*.36);Q(C2,-20,-H*.36,-14,-H*.52,-8,-H*.36);for(let i=0;i<6;i++)Q('#3a2418',-W*.3+i*W*.1,-H*.3,-W*.27+i*W*.1,-H*.42,-W*.24+i*W*.1,-H*.3)}
 else if(fm=='cristal'){const q=Math.sin(t/16)*2;Q(C,-W*.3,H*.5,-W*.5,-H*.1,-W*.2,-H*.3,0,H*.4);Q(C2,-W*.1,H*.5,-W*.2,-H*.4,0,-H*.52,W*.2,-H*.3,W*.3,H*.5);Q(C,W*.2,H*.5,W*.5,0,W*.3,-H*.4+q,W*.1,H*.2);Q('#fff',-4,-H*.3,0,-H*.46,4,-H*.3);g.globalCompositeOperation='lighter';E(0,-H*.05,W*.3,H*.3,'rgba(150,230,255,.18)');g.globalCompositeOperation='source-over';eye(-8,-H*.14,'#1a1a3a');eye(5,-H*.14,'#1a1a3a')}
 else if(fm=='morcego'){const a=Math.sin(t/3.5)*.6;Q(C,-8,-4,-W*.5,-H*.4+a*30,-W*.3,H*.1,-8,8);Q(C,8,-4,W*.5,-H*.4+a*30,W*.3,H*.1,8,8);E(0,0,W*.14,H*.28,C2);Q(C2,-8,-H*.2,-10,-H*.45,-2,-H*.24);Q(C2,8,-H*.2,10,-H*.45,2,-H*.24);eye(-6,-6,'#fff');eye(2,-6,'#fff');Q('#fff',-3,6,-1,12,1,6);Q('#fff',3,6,5,12,7,6)}
 else if(fm=='polvo'){E(0,-H*.14,W*.36,H*.3,C);for(let i=0;i<6;i++){const x=-W*.3+i*W*.12;g.strokeStyle=C2;g.lineWidth=7;g.beginPath();g.moveTo(x,H*.08);g.quadraticCurveTo(x+Math.sin(t/7+i)*12,H*.3,x+Math.sin(t/6+i*2)*16,H*.5);g.stroke()}E(-10,-H*.16,6,8,'#fff');E(10,-H*.16,6,8,'#fff');E(-10,-H*.14,3,5,f?'#f00':'#1a1a22');E(10,-H*.14,3,5,f?'#f00':'#1a1a22')}
 else if(fm=='demonio'){const k=Math.sin(t/6)*3;R(C,-W*.26,H*.2+k,W*.2,H*.3);R(C,W*.06,H*.2-k,W*.2,H*.3);R(C,-W*.34,-H*.2,W*.68,H*.42);E(0,-H*.32,W*.22,H*.14,C);Q(C2,-W*.2,-H*.4,-W*.34,-H*.62,-W*.1,-H*.44);Q(C2,W*.2,-H*.4,W*.34,-H*.62,W*.1,-H*.44);for(let i=0;i<4;i++)Q('#ffb02a',-12+i*8,-H*.44,-8+i*8,-H*.56-Math.sin(t/3+i)*6,-4+i*8,-H*.44);eye(-8,-H*.34,'#fff');eye(3,-H*.34,'#fff');L(W*.4,H*.3,W*.44,-H*.5,'#5a3a2a',3);Q(C2,W*.44-8,-H*.5,W*.44,-H*.62,W*.44+8,-H*.5);Q(C,-W*.3,-H*.1,-W*.6,-H*.4,-W*.3,H*.1)}
 else if(fm=='cao'){const k=Math.sin(t/4)*5;E(0,0,W*.38,H*.3,C);for(const x of[-.3,-.12,.12,.3])R(C,W*x-4,H*.1,8,H*.38+(x>0?k:-k));for(let i=-1;i<=1;i++){E(W*.38+i*8,-H*.06+i*14-4,W*.14,H*.14,C);Q(C2,W*.5+i*8,-H*.12+i*14,W*.6+i*8,-H*.06+i*14,W*.5+i*8,-H*.02+i*14);eye(W*.4+i*8,-H*.12+i*14,'#ff4a4a')}for(let i=0;i<5;i++)Q('#ff7a2a',-W*.3+i*W*.12,-H*.28,-W*.26+i*W*.12,-H*.44-Math.sin(t/3+i)*5,-W*.2+i*W*.12,-H*.28);L(-W*.38,0,-W*.52,-H*.2,C,5)}
 else if(fm=='ceifador'){Q(C,-W*.36,H*.5,-W*.2,-H*.34,0,-H*.5,W*.2,-H*.34,W*.36,H*.5,W*.1,H*.4,0,H*.52,-W*.1,H*.4);E(0,-H*.3,W*.17,H*.12,'#e8e8e0');R('#1a1a22',-8,-H*.34,5,7);R('#1a1a22',3,-H*.34,5,7);eye(-7,-H*.33,C2);eye(4,-H*.33,C2);L(W*.4,H*.48,W*.4,-H*.46,'#5a4a3a',3);g.strokeStyle='#c0c0d0';g.lineWidth=4;g.beginPath();g.arc(W*.1,-H*.46,W*.3,0,Math.PI,true);g.stroke()}
 g.restore();if(this.hp<this.maxhp&&!this.on){}};
