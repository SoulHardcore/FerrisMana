/* Combate: carga dos especiais, especial combinado (segurar ataque + lançar), "Sem Magia" e infusão elemental. */
'use strict';
MAGICS.push(new Magic('Sem Magia',0,'#8a8a9a','none'));
const CH_FULL=[180,120,300],XCD=[150,180,300],MLIST=['fire','ice','heal','none'],WCOL=['#bfe8ff','#9fe6ff','#ffb347'],
 NOMES=['Onda de Lâmina','Lança de Energia','Machado Colossal'],COMBO=['Corte Largo','Estocada Perfurante','Impacto Giratório'],
 /* dano e alcance reduzidos quando o especial sai junto com o dash */
 WST={full:[{dmg:2.6,life:42,sc:1.25,sp:13},{dmg:3.4,life:34,sc:1.1,sp:18},{dmg:3.6,life:52,sc:1.3,sp:6.5}],
      dash:[{dmg:.9,life:20,sc:.8,sp:12},{dmg:1.6,life:16,sc:.75,sp:16},{dmg:1.3,life:24,sc:.7,sp:6}]},
 PTS=[[[-8,-30,18],[2,-16,18],[8,0,20],[2,16,18],[-8,30,18]],[[-50,0,12],[-20,0,12],[10,0,14],[40,0,16],[62,0,16]],[[0,0,54],[0,-34,34],[0,34,34]]];
function spawnWave(p,da,modo,el){const w=p.wi,st=WST[modo][w],c=Math.cos(da),s=Math.sin(da),off=[6,12,12][w];
 G.pr.push(new Proj({type:['swave','spwave','axwave'][w],x:p.x+11+c*off,y:p.y+20+s*off,vx:c*st.sp,vy:s*st.sp,ang:da,dmg:WEAPONS[w].dmg*p.dm*st.dmg,life:st.life,sc:st.sc,elem:el,pts:PTS[w].map(q=>[q[0]*st.sc,q[1]*st.sc,q[2]*st.sc])}));
 burst(p.x+11,p.y+20,14,[el=='fire'?'#ff9a3a':el=='ice'?'#bfeaff':WCOL[w],'#fff'],5,24,5,0)}
const _cu=Player.prototype.update,_cd=Player.prototype.draw,_ch=Player.prototype.hurt,_cm=Player.prototype.castMagic;
Player.prototype.cycleMagic=function(){for(let k=1;k<=MLIST.length;k++){const j=(this.mi+k)%MLIST.length;if(this.ab[MLIST[j]]){this.mi=j;break}}tip('Magia: '+MAGICS[this.mi].n)};
/* gasta a mana da magia selecionada (só Fogo e Gelo infundem); sem mana, o especial sai puro */
Player.prototype.infuse=function(){const m=MAGICS[this.mi];if(!m||(m.k!='fire'&&m.k!='ice')||!this.ab[m.k])return null;if(this.mp<m.cost){tip('Sem mana: especial sem elemento');return null}this.mp-=m.cost;return m.k};
Player.prototype.releaseSpecial=function(){const el=this.infuse(),w=this.wi;this.chg=0;spawnWave(this,this.an,'full',el);shake(5);G.hs=Math.max(G.hs,2);
 G.ft.push(new Float(this.x+11,this.y-12,NOMES[w]+(el=='fire'?' em chamas':el=='ice'?' gélido':''),el=='fire'?'#ff9a3a':el=='ice'?'#8ee8ff':WCOL[w]))};
Player.prototype.dashFx=function(da){if(Input.down('attack')&&this.chg>=CH_FULL[this.wi]){const el=this.infuse();this.chg=0;spawnWave(this,da,'dash',el)}};
Player.prototype.comboSpecial=function(){const w=this.wi,a=this.an,f=Math.cos(a)>=0?1:-1,el=this.infuse();this.face=f;this.atk=null;this.chg=0;this.xcd=XCD[w];
 this.cmb={w,t:0,f,a,el,d:WEAPONS[w].dmg*this.dm,hit:new Set()};
 G.ft.push(new Float(this.x+11,this.y-12,COMBO[w],el=='fire'?'#ff9a3a':el=='ice'?'#8ee8ff':WCOL[w]));
 if(w==0){this.kb=8;this.kbx=f*5}else if(w==1){this.dash=8;this.da=a}};
Player.prototype.comboTick=function(){const c=this.cmb;if(!c)return;c.t++;const px=this.x+11,py=this.y+20,f=c.f;
 const acerta=(b,m,kb,tipo,fn)=>{let n=0;for(const e of G.en)if(!e.dead&&!e.hid&&!c.hit.has(e)&&ovl(b,e)){c.hit.add(e);hurtEnemy(e,c.d*m,f*kb,tipo);if(c.el)elemHit(e,c.el);if(fn)fn(e);n++}
  if(n){this.mp=Math.min(this.mmx,this.mp+5);G.hs=Math.max(G.hs,4);shake(7)}return n};
 if(c.w==0){if(c.t==5){acerta({x:f>0?px-10:px-160,y:py-56,w:170,h:100},3.2,12,'phys');if(c.el)elemBurst(px+f*80,py,c.el,c.d*.9)}}
 else if(c.w==1){if(c.t>=2&&c.t<=9){const dx=Math.cos(c.a),dy=Math.sin(c.a);for(let k=0;k<=6;k++)acerta({x:px+dx*k*36-22,y:py+dy*k*36-22,w:44,h:44},4,10,'phys');if(c.t==9&&c.el)elemBurst(px+dx*150,py+dy*150,c.el,c.d*1.2)}}
 else if(c.t==13){const fy=this.y+40;G.lv.breakRect({x:px-100,y:fy-50,w:200,h:60},'axe');
  acerta({x:px-135,y:fy-64,w:270,h:72},3.4,14,'axe',e=>{e.stun=e.boss||e.mini?25:70;e.act=0});
  shake(12);G.hs=5;burst(px,fy,36,['#ffd36b','#fff','#8a6a4a'],7,40,6,.1);this.sw=14;this.kb=6;this.kbx=-f*3;if(c.el)elemBurst(px,fy-16,c.el,c.d*.8)}
 if(c.t>=(c.w==2?28:16))this.cmb=null};
Player.prototype.combatTick=function(){if(this.dead||G.st!='play'){this.chg=0;this.cmb=null;this.hold=false;return}
 const held=Input.down('attack'),full=CH_FULL[this.wi];
 if(this.xcd>0)this.xcd--;if(this.nocd)this.xcd=0;if(this.sw>0)this.sw--;
 if(held){if(this.chg<full){this.chg++;if(this.chg==full){G.ft.push(new Float(this.x+11,this.y-14,'Carga pronta!','#ffffff'));burst(this.x+11,this.y+20,18,[WCOL[this.wi],'#fff'],4,30,5,0)}}}
 else{if(this.hold&&this.chg>=full)this.releaseSpecial();this.chg=0}
 this.hold=held;this.comboTick()};
Player.prototype.update=function(){const I=Input;this.ab.none=1;
 if(BIND.mnext.some(c=>I.p[c])){for(const c of BIND.mnext)I.p[c]=0;this.cycleMagic()}
 if(this.wi!==this.lwi){if(this.lwi!==undefined&&this.chg>0)tip('Carga cancelada');this.chg=0;this.lwi=this.wi}
 if(!this.dead&&I.down('attack')&&BIND.skill.some(c=>I.p[c])&&this.onG&&!this.dash&&this.slam<=0&&this.roll<=0&&this.cast<=0){
  for(const c of BIND.skill)I.p[c]=0;if(this.xcd>0)tip('Especial em recarga: '+Math.ceil(this.xcd/60)+'s');else this.comboSpecial()}
 _cu.call(this);this.combatTick()};
Player.prototype.castMagic=function(i){if(i==3){if(this.chg>=CH_FULL[this.wi])this.releaseSpecial();else tip('Sem Magia: segure o ataque até a carga completa');return}return _cm.call(this,i)};
Player.prototype.hurt=function(d,dir){const hp=this.hp;_ch.call(this,d,dir);if(this.hp<hp){if(this.chg>0)tip('Carga cancelada');this.chg=0;this.cmb=null}};
Player.prototype.draw=function(){_cd.call(this);if(!this.dead)this.fxDraw()};
Player.prototype.fxDraw=function(){const c=this.cmb,px=this.x+11,py=this.y+20,m=MAGICS[this.mi],ec=m.k=='fire'?'#ff7a2a':m.k=='ice'?'#8ee8ff':null;
 if(this.chg>14){const full=CH_FULL[this.wi],p=Math.min(1,this.chg/full),col=ec||WCOL[this.wi];g.save();g.translate(px,this.y+22);
  g.lineWidth=5;g.strokeStyle='rgba(255,255,255,.2)';g.beginPath();g.arc(0,0,30,0,6.283);g.stroke();
  g.strokeStyle=col;g.lineCap='round';g.beginPath();g.arc(0,0,30,-1.5708,-1.5708+6.283*p);g.stroke();
  for(let i=0;i<3;i++){const a=G.tm*.18+i*2.09,r=30+(p>=1?4*Math.sin(G.tm/3):0);g.fillStyle='#fff';g.fillRect(Math.cos(a)*r-2,Math.sin(a)*r-2,4,4)}
  if(p>=1){g.globalCompositeOperation='lighter';g.globalAlpha=.3+.2*Math.sin(G.tm/4);const r=g.createRadialGradient(0,0,6,0,0,48);r.addColorStop(0,'#fff');r.addColorStop(.5,col);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.beginPath();g.arc(0,0,48,0,6.28);g.fill()}
  g.restore()}
 if(c){const al=1-c.t/(c.w==2?28:16),cc=c.el=='fire'?'#ff9a3a':c.el=='ice'?'#8ee8ff':WCOL[c.w];g.save();g.translate(px,py);
  if(c.w==0&&c.t>=3){g.scale(c.f,1);g.globalCompositeOperation='lighter';g.lineCap='round';g.globalAlpha=Math.max(0,al);g.strokeStyle=cc;g.lineWidth=16;g.beginPath();g.arc(-20,0,108,-1.3,1.3);g.stroke();g.strokeStyle='#fff';g.lineWidth=4;g.beginPath();g.arc(-20,0,108,-1.3,1.3);g.stroke()}
  else if(c.w==1&&c.t<12){g.rotate(c.a);g.globalCompositeOperation='lighter';g.globalAlpha=Math.max(0,al);g.strokeStyle=cc;g.lineWidth=6;g.lineCap='round';g.beginPath();g.moveTo(-70,0);g.lineTo(150,0);g.stroke();g.globalCompositeOperation='source-over';g.translate(70,0);spearArt(150,Math.max(0,al))}
  else if(c.w==2&&c.t<14){g.rotate(c.t*.55*c.f);g.translate(26,34);axeArt(1.5,.95)}
  g.restore()}
 if(this.sw>0){const q=14-this.sw,fy=this.y+40;g.save();g.globalCompositeOperation='lighter';g.strokeStyle='rgba(255,220,150,'+this.sw/14+')';g.lineWidth=7;g.beginPath();g.ellipse(px,fy,q*17,q*4,0,0,6.28);g.stroke();g.restore()}};
/* HUD: slot de magia (com "Sem Magia"), barra de carga do especial e recarga do combo */
const _hud=hud;
hud=function(){_hud();const P=G.pl,m=MAGICS[P.mi],full=CH_FULL[P.wi];
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(224,14,34,34);g.fillStyle=P.ab[m.k]?m.col:'#444';g.beginPath();g.arc(241,31,10,0,6.28);g.fill();
 if(m.k=='none'){g.strokeStyle='#000';g.lineWidth=2;g.beginPath();g.moveTo(235,25);g.lineTo(247,37);g.moveTo(247,25);g.lineTo(235,37);g.stroke();g.lineWidth=1}
 else{g.fillStyle='#000';g.font='bold 12px Georgia';g.textAlign='center';g.fillText('FGC'[P.mi],241,35)}
 const p=Math.min(1,P.chg/full),pronto=P.chg>=full,col=(m.k=='fire'?'#ff7a2a':m.k=='ice'?'#8ee8ff':WCOL[P.wi]);
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(10,106,130,14);g.fillStyle='#1a1626';g.fillRect(13,109,124,8);
 g.fillStyle=pronto?'#ffffff':col;g.fillRect(13,109,124*p,8);if(pronto){g.globalAlpha=.4+.3*Math.sin(G.tm/4);g.fillStyle=col;g.fillRect(13,109,124,8);g.globalAlpha=1}
 g.font='9px Georgia';g.textAlign='left';g.fillStyle='#fff';g.fillText(pronto?'ESPECIAL PRONTO':P.chg>0?'Carga '+((full-P.chg)/60).toFixed(1)+'s':'Segure atacar: '+full/60+'s',16,116);
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(10,122,130,8);g.fillStyle='#1a1626';g.fillRect(12,124,126,4);g.fillStyle=P.xcd>0?'#3a7aa8':'#7bd8ff';g.fillRect(12,124,126*(1-P.xcd/XCD[P.wi]),4)};
/* ajuda de controles */
const _kh=keysHtml;
keysHtml=function(){const f=k=>BIND[k].map(keyName).join(' / ')||'—',s=_kh(),i=s.lastIndexOf('</div>');
 return s.slice(0,i)+'<b>Segurar '+f('attack')+'</b><span>Carregar o especial (espada 3s, lança 2s, machado 5s); soltar dispara</span><b>Segurar '+f('attack')+' + '+f('skill')+'</b><span>Especial combinado (recarga)</span><b>'+f('mnext')+'</b><span>Magia: Fogo, Gelo, Cura ou Sem Magia (Fogo e Gelo infundem o especial)</span>'+s.slice(i)};
/* mouse: manter o botão pressionado (para carregar) */
C.addEventListener('mousedown',e=>{Input.k['m'+e.button]=1});
addEventListener('mouseup',e=>{Input.k['m'+e.button]=0});
addEventListener('blur',()=>{for(const b of['m0','m1','m2'])Input.k[b]=0});
/* quebra de guarda (atordoamento) e marcas visuais de queimadura */
const _eu=Enemy.prototype.update,_ed=Enemy.prototype.draw;
Enemy.prototype.update=function(){if(this.stun>0){this.stun--;if(this.burn>0){this.burn--;if(this.burn%30==0)hurtEnemy(this,3,0,'fire')}if(this.flash>0)this.flash--;if(this.stun%9==0)G.pa.push(new Particle(this.x+this.w/2+rnd(-8,8),this.y-8,0,-.6,24,'#ffe27a',4,0));return}return _eu.call(this)};
Enemy.prototype.draw=function(){_ed.call(this);if(this.stun>0){g.fillStyle='#ffe27a';g.font='bold 14px Georgia';g.textAlign='center';g.fillText('✦ ✦',this.x+this.w/2,this.y-16)}
 if(this.burn>0){g.fillStyle='rgba(255,'+(110+((G.tm>>2)%3)*40)+',40,.5)';g.beginPath();g.ellipse(this.x+this.w/2,this.y+this.h*.4,this.w*.5,this.h*.55,0,0,6.28);g.fill()}};
