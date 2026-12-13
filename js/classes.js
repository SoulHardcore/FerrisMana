/* Classes iniciais (Espada e Escudo / Arqueiro), ordem dos altares e menu de seleção. */
'use strict';
const CLASSES={
 esp:{n:'Espada e Escudo',ic:'⚔',d:'Ataque rápido com a espada. Segure o botão direito (K) para erguer o escudo: bloqueia golpes de frente e apara no momento certo. Mantém carga, especiais e combos da espada.'},
 arc:{n:'Arqueiro',ic:'➶',d:'O ataque (J) dispara flechas rápidas. Segure o botão direito (K) para carregar o tiro pesado: mais dano, atravessa inimigos e causa impacto reforçado.'}};
G.cls='esp';try{const s=localStorage.getItem('fm_cls');if(CLASSES[s])G.cls=s}catch(e){}
function setClasse(c){if(!CLASSES[c])return;G.cls=c;try{localStorage.setItem('fm_cls',c)}catch(e){}if(G.pl)G.pl.cls=c}
/* rótulos corretos dos botões do mouse (m1 = meio, m2 = direito) */
const _kn=keyName;
keyName=function(c){return c=='m1'?'Mouse meio':c=='m2'?'Mouse dir.':_kn(c)};
/* ---------- ordem dos altares: cada altar só abre depois do anterior ---------- */
function selado(k){const i=ORDEM.indexOf(k);return i>0&&!G.pl.ab[ORDEM[i-1]]}
const _learn=learn;
learn=function(k){if(selado(k)){tip('Altar selado: obtenha '+ABIL[ORDEM[ORDEM.indexOf(k)-1]][0]+' primeiro');return}_learn(k)};
const _dp3=drawPOI;
drawPOI=function(){const P=G.pl,ocultos=[];for(const a of ALT)if(!P.ab[a.k]&&selado(a.k)){P.ab[a.k]=1;ocultos.push(a)}
 _dp3();for(const a of ocultos){P.ab[a.k]=0;const x=a.c*T+16,y=a.r*T-44;g.fillStyle='rgba(30,30,44,.92)';g.beginPath();g.arc(x,y,17,0,6.28);g.fill();g.strokeStyle='#6a6a80';g.lineWidth=2;g.stroke();
  g.fillStyle='#8a8aa0';g.fillRect(x-6,y-2,12,9);g.strokeStyle='#8a8aa0';g.beginPath();g.arc(x,y-3,4.5,Math.PI,0);g.stroke();g.lineWidth=1}};
/* ---------- estado e movimento das classes ---------- */
const SHD={w:{axe:0,dur:1e9,hitAt:1e9,reach:0,rd:0,dmg:0,kb:0},t:0,dmg:0,kb:0,c:0,done:1},BOWF=80,BLOQ=[.7,.8,.9,.95];
let ARCO=false,ARCOANG=0,ARCOPULL=0;
const _xu=Player.prototype.update,_xa=Player.prototype.attack,_xh=Player.prototype.hurt,_xct=Player.prototype.combatTick,_xd=Player.prototype.draw,_dw=drawWeapon;
Player.prototype.update=function(){const cls=this.cls||'esp',arma0=this.wi==0&&!this.dead&&!this.dash&&this.slam<=0&&this.roll<=0&&G.st=='play';
 if(arma0){if(cls=='arc')this.arcoTick();else this.escudoTick()}
 else if(this.shield||this.kchg){this.shield=0;this.kchg=0;if(this.atk===SHD)this.atk=null}
 return _xu.call(this)};
Player.prototype.escudoTick=function(){const I=Input,k=I.down('skill'),j=I.down('attack');
 if(this.shield&&BIND.attack.some(c=>I.p[c])){this.shield=0;if(this.atk===SHD)this.atk=null;return}
 if(k&&!j&&(this.shield||(this.onG&&!this.atk&&this.cast<=0))){if(!this.shield){this.shield=1;this.shT=0;SHD.t=0;this.atk=SHD}this.shT++;for(const c of BIND.skill)I.p[c]=0}
 else if(this.shield){this.shield=0;if(this.atk===SHD)this.atk=null}};
Player.prototype.arcoTick=function(){const I=Input,k=I.down('skill');if(this.bcd>0)this.bcd--;for(const c of BIND.skill)I.p[c]=0;
 if(k&&this.bcd<=0&&(this.kchg>0||(!this.atk&&this.cast<=0))){if(this.kchg==0){this.atk=SHD;SHD.t=0}const ant=this.kchg;this.kchg=Math.min(BOWF,this.kchg+1);
  if(this.kchg==BOWF&&ant<BOWF){G.ft.push(new Float(this.x+11,this.y-14,'Tiro carregado!','#ffe27a'));burst(this.x+11,this.y+20,16,['#ffe27a','#fff'],4,26,5,0)}}
 else if(this.kchg>0&&!k){const q=this.kchg;this.kchg=0;if(this.atk===SHD)this.atk=null;if(q>=15)this.atirar(true,q);else{this.atirar(false);this.bcd=10}}};
Player.prototype.atirar=function(pesado,q){const a=this.an,c=Math.cos(a),s=Math.sin(a),b=7*this.dm*(1+.1*(this.cb||0)),v=1+.04*(this.cb||0);this.face=c>=0?1:-1;
 if(!pesado){G.pr.push(new Proj({type:'parrow',x:this.x+11+c*16,y:this.y+18+s*16,vx:c*17*v,vy:s*17*v,ang:a,dmg:b,life:80,pr:0,hits:new Set()}));burst(this.x+11+c*18,this.y+18+s*18,4,'#e8d8b0',2,12,3,0);return}
 const k=cl((q-15)/(BOWF-15),0,1),el=this.infuse(),sp=(20+6*k)*v;
 G.pr.push(new Proj({type:'parrow',pesado:1,elem:el,x:this.x+11+c*16,y:this.y+18+s*16,vx:c*sp,vy:s*sp,ang:a,dmg:b*(2+3.2*k),life:70,pr:1+Math.floor(2*k),hits:new Set()}));
 shake(3+4*k);G.hs=Math.max(G.hs,2);this.bcd=36;burst(this.x+11+c*20,this.y+18+s*20,14,[el=='fire'?'#ff9a3a':el=='ice'?'#8ee8ff':'#ffe27a','#fff'],5,24,5,0);
 G.ft.push(new Float(this.x+11,this.y-12,'Tiro Pesado'+(el=='fire'?' em chamas':el=='ice'?' gélido':''),el=='fire'?'#ff9a3a':el=='ice'?'#8ee8ff':'#ffe27a'))};
/* o arqueiro troca o ataque da espada por flechas rápidas e não usa os especiais da espada */
Player.prototype.attack=function(){if((this.cls||'esp')=='arc'&&this.wi==0){if(this.bcd>0)return;this.bcd=12;this.atirar(false);return}return _xa.call(this)};
Player.prototype.combatTick=function(){if((this.cls||'esp')=='arc'&&this.wi==0){this.chg=0;this.hold=false;if(this.xcd>0)this.xcd--;return this.comboTick()}return _xct.call(this)};
/* escudo: bloqueio frontal; aparar nos primeiros 10 quadros anula o golpe */
Player.prototype.hurt=function(d,dir){
 if(this.shield&&d<900&&dir===-this.face&&!(this.inv>0||this.dash>0||this.dead)){const par=this.shT<=10;
  burst(this.x+11+this.face*16,this.y+18,par?16:8,[par?'#fff6c0':'#cfe0ff','#fff'],4,par?26:18,4,0);shake(par?5:3);G.hs=Math.max(G.hs,par?3:1);
  if(par){this.inv=Math.max(this.inv,24);G.ft.push(new Float(this.x+11,this.y-10,'Aparou!','#ffe27a'));return}
  G.ft.push(new Float(this.x+11,this.y-10,'Bloqueou','#cfe0ff'));const hp=this.hp;_xh.call(this,Math.max(1,Math.round(d*(1-BLOQ[this.sl||0]))),dir);if(this.hp<hp){this.vy=0;this.kb=4;this.kbx=dir*1.5;this.hurtT=0}return}
 return _xh.call(this,d,dir)};
/* ---------- flecha do jogador ---------- */
const _qu=Proj.prototype.update,_qd=Proj.prototype.draw;
Proj.prototype.update=function(){if(this.type!='parrow')return _qu.call(this);
 this.t=(this.t||0)+1;if(!this.pesado)this.vy+=.07;this.x+=this.vx;this.y+=this.vy;this.ang=Math.atan2(this.vy,this.vx);
 const fim=()=>{this.dead=1;burst(this.x,this.y,this.pesado?12:5,'#e8d8b0',3,16,3,0);if(this.elem)elemBurst(this.x,this.y,this.elem,this.dmg*.5)};
 if(this.t>this.life||G.lv.solid(Math.floor(this.x/T),Math.floor(this.y/T)))return fim();
 const bx={x:this.x-9,y:this.y-6,w:18,h:12};
 for(const e of G.en)if(!e.dead&&!e.hid&&!this.hits.has(e)&&ovl(bx,e)){this.hits.add(e);hurtEnemy(e,this.dmg,Math.sign(this.vx)*(this.pesado?9:4),'phys');G.pl.mp=Math.min(G.pl.mmx,G.pl.mp+3);
  if(this.elem)elemHit(e,this.elem);
  if(this.pesado){shake(6);G.hs=Math.max(G.hs,4);burst(this.x,this.y,16,['#fff2c0','#ffd36b'],5,24,5,0)}else burst(this.x,this.y,4,'#fff',3,12,3,0);
  if(this.pr--<=0)return fim()}};
Proj.prototype.draw=function(){if(this.type!='parrow')return _qd.call(this);const p=this.pesado,L=p?34:22;g.save();g.translate(this.x,this.y);g.rotate(this.ang);
 if(p){g.globalCompositeOperation='lighter';g.globalAlpha=.5;g.strokeStyle=ELC[this.elem||'none'][0];g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-L-26,0);g.lineTo(-L,0);g.stroke();g.globalCompositeOperation='source-over';g.globalAlpha=1}
 g.strokeStyle='#8a6a4a';g.lineWidth=p?3:2;g.beginPath();g.moveTo(-L,0);g.lineTo(0,0);g.stroke();
 g.fillStyle='#e8eef8';g.beginPath();g.moveTo(0,p?-5:-3.5);g.lineTo(p?13:8,0);g.lineTo(0,p?5:3.5);g.fill();
 g.fillStyle=p?'#e04a3a':'#d8d0b0';g.beginPath();g.moveTo(-L,0);g.lineTo(-L-5,-4);g.lineTo(-L+3,0);g.lineTo(-L-5,4);g.fill();g.restore()};
/* ---------- desenho: arco, escudo e carga ---------- */
function drawBow(){const pull=ARCOPULL,bx=13-16*pull;g.save();g.rotate(ARCOANG);g.lineCap='round';
 g.strokeStyle='#7a5230';g.lineWidth=3.2;g.beginPath();g.arc(-6,0,19,-1.1,1.1);g.stroke();g.strokeStyle='#c79a3e';g.lineWidth=1.4;g.beginPath();g.arc(-6,0,19,-1.1,-.8);g.stroke();g.beginPath();g.arc(-6,0,19,.8,1.1);g.stroke();
 const tx=-6+19*Math.cos(1.1),ty=19*Math.sin(1.1);g.strokeStyle='rgba(240,240,220,.9)';g.lineWidth=1;g.beginPath();g.moveTo(tx,-ty);g.lineTo(bx,0);g.lineTo(tx,ty);g.stroke();
 if(pull>.02){g.strokeStyle='#cdbb9a';g.lineWidth=1.8;g.beginPath();g.moveTo(bx,0);g.lineTo(bx+30,0);g.stroke();g.fillStyle='#e8eef8';g.beginPath();g.moveTo(bx+30,-3);g.lineTo(bx+38,0);g.lineTo(bx+30,3);g.fill()}g.restore()}
drawWeapon=function(i,a,x){if(i==0&&ARCO)return drawBow();return _dw(i,a,x)};
Player.prototype.draw=function(){ARCO=(this.cls||'esp')=='arc'&&this.wi==0;ARCOANG=Math.atan2(Math.sin(this.an),this.face*Math.cos(this.an));ARCOPULL=this.kchg>0?Math.min(1,this.kchg/BOWF):0;
 _xd.call(this);ARCO=false;if(!this.dead)this.classeFx()};
Player.prototype.classeFx=function(){const cls=this.cls||'esp',px=this.x+11,py=this.y+20;
 if(cls=='arc'&&this.kchg>6){const p=Math.min(1,this.kchg/BOWF);g.save();g.translate(px,this.y+22);g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(0,0,32,0,6.283);g.stroke();g.strokeStyle='#ffe27a';g.lineCap='round';g.beginPath();g.arc(0,0,32,-1.5708,-1.5708+6.283*p);g.stroke();
  if(p>=1){g.globalCompositeOperation='lighter';g.globalAlpha=.3+.2*Math.sin(G.tm/4);const r=g.createRadialGradient(0,0,6,0,0,50);r.addColorStop(0,'#fff');r.addColorStop(.5,'#ffd36b');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,50,0,6.28);g.fill()}g.restore()}
 if(cls=='esp'&&this.wi==0){g.save();g.translate(px,py);g.scale(this.face,1);
  if(this.shield){const par=this.shT<=10,gr=g.createLinearGradient(12,0,26,0);gr.addColorStop(0,'#aab8d8');gr.addColorStop(.5,'#6a7a99');gr.addColorStop(1,'#46526e');rr(12,-22,15,46,6,6,12,12);g.fillStyle=gr;g.fill();g.strokeStyle=par?'#fff6c0':'#ffd36b';g.lineWidth=2;g.stroke();
   g.fillStyle='#ffd36b';g.beginPath();g.arc(19.5,0,4,0,6.28);g.fill();g.fillStyle='#b02a3a';g.fillRect(18.5,-14,2,28);if(par){g.save();g.globalCompositeOperation='lighter';g.fillStyle='rgba(255,246,192,.5)';rr(8,-26,23,54,10,10,14,14);g.fill();g.restore()}}
  else{g.fillStyle='#6a7a99';g.beginPath();g.arc(-10,6,9,0,6.28);g.fill();g.strokeStyle='#ffd36b';g.lineWidth=1.5;g.stroke();g.fillStyle='#b02a3a';g.fillRect(-11,0,2,12)}
  g.restore()}};
/* ---------- HUD: classe, arma do arqueiro e carga do tiro pesado ---------- */
const _hud2=hud;
hud=function(){_hud2();const P=G.pl;if(!P)return;const arc=(P.cls||'esp')=='arc';
 if(arc&&P.wi==0){g.fillStyle='#0e0b16';g.fillRect(8,78,154,30);pill(10,80,150,26,7,'rgba(10,8,18,.9)','#5a4a2a');ARCOPULL=0;ARCOANG=-.5;ARCO=true;g.save();g.translate(24,94);g.scale(.45,.45);drawBow();g.restore();ARCO=false;texto('Arco',46,98,'left',13,'#ffe9c4');
  g.fillStyle='#0e0b16';g.fillRect(8,108,154,32);const p=P.kchg/BOWF,cheio=P.kchg>=BOWF;pill(10,110,150,18,6,'rgba(10,8,18,.9)','#5a4a2a');barra(14,114,142,10,p,cheio?'#ffffff':'#ffe27a','#c89a1a');
  texto(cheio?'TIRO PRONTO':P.kchg>0?'Tiro pesado '+Math.round(p*100)+'%':'Segure o botão direito: tiro pesado',85,122,'center',9);barra(14,131,142,5,1-P.bcd/36,'#9be8ff','#4ab0e0')}
 const c=CLASSES[P.cls||'esp'];pill(10,142,150,18,6,'rgba(10,8,18,.75)','#5a4a2a');texto(c.ic+' '+c.n,85,155,'center',10,'#ffe9c4');
 if(P.shield){texto(P.shT<=10?'APARAR!':'ESCUDO',200,98,'left',11,P.shT<=10?'#fff6c0':'#cfe0ff')}};
/* ajuda de controles: botão direito conforme a classe */
const _kh2=keysHtml;
keysHtml=function(){const s=_kh2(),i=s.lastIndexOf('</div>'),k=BIND.skill.map(keyName).join(' / ');
 return s.slice(0,i)+'<b>'+k+' (espada)</b><span>Espada e Escudo: segure para erguer o escudo; Arqueiro: segure para carregar o tiro pesado</span>'+s.slice(i)};
/* ---------- novo jogo e menu de classe ---------- */
const _ng3=newGame;
newGame=function(){_ng3();const P=G.pl;P.cls=G.cls;P.shield=0;P.kchg=0;P.bcd=0;P.sl=0;P.cb=0;P.al=0;P.fl=0;P.rl=0;P.ab.none=1};
if(G.pl){G.pl.cls=G.cls;G.pl.shield=0;G.pl.kchg=0;G.pl.bcd=0;G.pl.ab.none=1}
const _sh=show;
show=function(k){_sh(k);if(k=='title')menuClasse()};
/* o título já foi desenhado antes deste arquivo carregar: redesenha com o menu de classe */
function menuClasse(){let h=ov.innerHTML;const i=h.indexOf('<button id="b">Jogar</button>');if(i<0)return;
 h=h.replace('Ache o Pulo Duplo no Inferno para subir às montanhas e nuvens.','Siga os altares na ordem: Cura, Pulo Duplo, Lança, Fogo, Esquiva, Gelo e Machado.');
 {const a=h.indexOf('<div class="k">'),z=h.indexOf('</div>',a);if(a>=0&&z>a)h=h.slice(0,a)+'<details class="kd"><summary>Ver controles</summary>'+h.slice(a,z+6)+'</details>'+h.slice(z+6)}
 const j=h.indexOf('<button id="b">Jogar</button>');
 const cards='<div class="cls"><h3>Escolha sua classe</h3><div class="cls-l">'+Object.keys(CLASSES).map((k,n)=>'<button class="cls-c'+(G.cls==k?' on':'')+'" data-c="'+k+'"><b>'+(n+1)+'. '+CLASSES[k].ic+' '+CLASSES[k].n+'</b><span>'+CLASSES[k].d+'</span></button>').join('')+'</div></div>';
 ov.innerHTML=h.slice(0,j)+cards+h.slice(j);
 const b=document.getElementById('b');b.onclick=start;const kc=document.getElementById('kc');if(kc)kc.onclick=()=>showKeys('title');b.focus();
 ov.querySelectorAll('button[data-c]').forEach(e=>e.onclick=()=>{setClasse(e.dataset.c);show('title')})}
addEventListener('keydown',e=>{if(G.st=='title'&&(e.code=='Digit1'||e.code=='Digit2')){setClasse(e.code=='Digit1'?'esp':'arc');show('title')}},true);
if(typeof document.createElement==='function'&&document.head){const st=document.createElement('style');st.textContent='.kd{margin:6px 0}.kd summary{cursor:pointer;color:#ffb347;font-size:14px}.cls{margin:10px 0 4px;width:min(96%,660px)}.cls h3{margin:0 0 6px;font-size:16px;color:#ffb347;font-weight:normal}.cls-l{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}.cls-c{flex:1 1 250px;max-width:320px;display:flex;flex-direction:column;gap:4px;text-align:left;font:inherit;font-size:13px;padding:10px 12px;margin:0;background:linear-gradient(#3a2a1a,#2a1d11);border:2px solid #6a4a22;border-radius:8px;color:#f0e6d0;cursor:pointer}.cls-c b{font-size:15px;color:#ffe9c4}.cls-c span{font-size:11px;opacity:.85;line-height:1.35}.cls-c:hover{border-color:#ffd36b}.cls-c.on{border-color:#ffd36b;background:linear-gradient(#5a4222,#3a2a16);box-shadow:0 0 12px rgba(255,211,107,.35)}';document.head.appendChild(st)}
if(G.st=='title')show('title');
