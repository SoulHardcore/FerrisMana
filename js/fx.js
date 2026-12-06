/* Efeitos: ondas de energia dos especiais, arte da lança e do machado e efeitos elementais. */
'use strict';
/* Lança: haste de madeira, soquete/guarda de bronze e ponta metálica em folha. Aponta para +x. */
function spearArt(L,al){g.save();g.globalAlpha=al==null?1:al;const s=L/100;g.scale(s,s);
 let gr=g.createLinearGradient(0,-3,0,3);gr.addColorStop(0,'#b08a5e');gr.addColorStop(.5,'#6e4a2a');gr.addColorStop(1,'#42291a');g.fillStyle=gr;g.fillRect(-52,-2.6,94,5.2);
 g.fillStyle='rgba(255,255,255,.28)';g.fillRect(-52,-2.2,94,1);g.fillStyle='#8a8f9c';g.fillRect(-57,-3.6,6,7.2);
 g.fillStyle='#c79a3e';g.fillRect(34,-5.4,7,10.8);g.fillStyle='#ffe08a';g.fillRect(34,-5.4,7,2);
 g.fillStyle='#8f9aae';g.beginPath();g.moveTo(40,-4);g.lineTo(46,-10);g.lineTo(49,-4);g.fill();g.beginPath();g.moveTo(40,4);g.lineTo(46,10);g.lineTo(49,4);g.fill();
 gr=g.createLinearGradient(0,-9,0,9);gr.addColorStop(0,'#f6faff');gr.addColorStop(.5,'#aebbd0');gr.addColorStop(1,'#66728c');g.fillStyle=gr;
 g.beginPath();g.moveTo(41,0);g.quadraticCurveTo(52,-10,100,0);g.quadraticCurveTo(52,10,41,0);g.fill();
 g.strokeStyle='#323b52';g.lineWidth=.9;g.stroke();g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=1.3;g.beginPath();g.moveTo(46,0);g.lineTo(98,0);g.stroke();
 g.restore()}
/* Machado: cabo de madeira com empunhadura, lâmina larga e curva de aço com fio de corte. Cabo em x, lâmina para -y. */
function axeArt(s,al){g.save();g.globalAlpha=al==null?1:al;g.scale(s,s);
 let gr=g.createLinearGradient(0,-3.5,0,3.5);gr.addColorStop(0,'#b58a5a');gr.addColorStop(.5,'#7a5230');gr.addColorStop(1,'#4a2e18');g.fillStyle=gr;g.fillRect(-38,-3.5,62,7);
 g.fillStyle='rgba(30,16,8,.55)';for(let i=0;i<4;i++)g.fillRect(-34+i*5,-3.5,2.4,7);g.fillStyle='#8a8f9c';g.fillRect(-40,-4.2,4,8.4);
 g.fillStyle='#7d8697';g.fillRect(12,-4.5,14,9);
 g.fillStyle='#6f7889';g.beginPath();g.moveTo(14,4);g.lineTo(8,13);g.lineTo(24,4);g.fill();
 gr=g.createLinearGradient(14,-40,48,-6);gr.addColorStop(0,'#dfe7f3');gr.addColorStop(.55,'#9aa8bf');gr.addColorStop(1,'#5f6b82');g.fillStyle=gr;
 g.beginPath();g.moveTo(15,-4);g.bezierCurveTo(8,-16,7,-29,13,-41);g.quadraticCurveTo(45,-46,49,-14);g.quadraticCurveTo(46,-6,31,-4);g.closePath();g.fill();
 g.strokeStyle='#2e384d';g.lineWidth=1;g.stroke();
 g.strokeStyle='#ffffff';g.lineWidth=2.2;g.lineCap='round';g.beginPath();g.moveTo(15,-40);g.quadraticCurveTo(46,-44,48,-15);g.stroke();
 g.strokeStyle='rgba(40,52,76,.55)';g.lineWidth=1.2;g.beginPath();g.moveTo(21,-8);g.quadraticCurveTo(24,-26,28,-34);g.stroke();
 g.restore()}
/* Machado de energia (mergulho do machado): aura e arte do machado apontando para +x */
function drawAxeFx(s,al){g.save();g.globalCompositeOperation='lighter';const r=g.createRadialGradient(10,-12,4,10,-12,60*s);r.addColorStop(0,'rgba(255,200,110,.5)');r.addColorStop(1,'rgba(255,100,30,0)');g.globalAlpha=al==null?1:al;g.fillStyle=r;g.beginPath();g.arc(10,-12,60*s,0,6.28);g.fill();g.restore();axeArt(1.25*s,al)}
const ELC={fire:['#ff5a1a','#ffb040','#fff2b0'],ice:['#4fc3ff','#cdf4ff','#ffffff'],none:['#7bd8ff','#bfe8ff','#ffffff']};
function elemHit(e,el){if(el=='fire'){e.burn=Math.max(e.burn||0,210);burst(e.x+e.w/2,e.y+e.h/2,8,['#ff7a2a','#ffd070'],3,22,5,-.02)}else if(el=='ice'){e.slow=Math.max(e.slow||0,200);burst(e.x+e.w/2,e.y+e.h/2,8,['#cdf4ff','#8ee8ff'],3,22,5,0)}}
function boom(x,y,r,dmg,el,kind){let n=0;const b={x:x-r,y:y-r,w:2*r,h:2*r};
 for(const e of G.en)if(!e.dead&&!e.hid&&ovl(b,e)){hurtEnemy(e,dmg,Math.sign(e.x+e.w/2-x)*5,kind||'phys');elemHit(e,el);n++}
 burst(x,y,el=='fire'?30:22,el=='fire'?['#ff5a1a','#ffb040','#fff2b0']:['#cdf4ff','#8ee8ff','#fff'],6,34,6,.05);shake(5);return n}
function iceShards(x,y,a0,n,dmg){for(let i=0;i<n;i++){const a=a0+i/n*6.283;G.pr.push(new Proj({type:'ice',x,y,vx:Math.cos(a)*7,vy:Math.sin(a)*7,dmg,w:16,h:10}))}}
function elemBurst(x,y,el,dmg){if(el=='fire')boom(x,y,76,dmg,'fire');else if(el=='ice'){boom(x,y,60,dmg*.6,'ice');iceShards(x,y,rnd(0,1),6,Math.max(3,dmg*.25))}}
const _pu=Proj.prototype.update,_pd=Proj.prototype.draw,WAVES=['swave','spwave','axwave'];
Proj.prototype.update=function(){if(WAVES.includes(this.type))return this.waveUpd();return _pu.call(this)};
Proj.prototype.waveUpd=function(){if(!this.hits)this.hits=new Set();this.t++;this.x+=this.vx;this.y+=this.vy;
 const S=this.sc||1,ax=this.type=='axwave',c=Math.cos(this.ang),s=Math.sin(this.ang),el=this.elem;
 const fim=()=>{this.dead=1;burst(this.x,this.y,8,'#fff',3,18,4,0);if(el)elemBurst(this.x,this.y,el,this.dmg*.45)};
 if(this.t>this.life||G.lv.solid(Math.floor(this.x/T),Math.floor(this.y/T)))return fim();
 if(ax)G.lv.breakRect({x:this.x-48*S,y:this.y-48*S,w:96*S,h:96*S},'axe');
 for(const e of G.en)if(!e.dead&&!e.hid&&!this.hits.has(e)){const ex=e.x+e.w/2,ey=e.y+e.h/2,er=Math.max(e.w,e.h)*.5;
  for(const p of this.pts){if(Math.hypot(ex-(this.x+c*p[0]-s*p[1]),ey-(this.y+s*p[0]+c*p[1]))<p[2]+er){this.hits.add(e);hurtEnemy(e,this.dmg,c*(ax?9:6),ax?'axe':'phys');G.pl.mp=Math.min(G.pl.mmx,G.pl.mp+4);if(ax)shake(6);
   if(el){elemHit(e,el);if(el=='ice'&&!this.shd){this.shd=1;iceShards(this.x,this.y,this.ang,5,Math.max(3,this.dmg*.2))}}break}}}
 if(this.t%2==0)G.pa.push(new Particle(this.x-c*20+rnd(-8,8),this.y-s*20+rnd(-8,8),0,0,16,ELC[el||'none'][this.type=='axwave'&&!el?1:0],5,0))};
Proj.prototype.draw=function(){const t=this.type,S=this.sc||1,C=ELC[this.elem||'none'];
 if(t=='spear'){g.save();g.translate(this.x,this.y);g.rotate(Math.atan2(this.vy,this.vx));g.translate(-26,0);spearArt(70);g.restore();return}
 if(t=='axe'){g.save();g.translate(this.x,this.y);g.rotate(G.tm*.4*(this.vx>=0?1:-1));g.translate(-6,14);axeArt(.9);g.restore();return}
 if(!WAVES.includes(t))return _pd.call(this);
 const a=Math.min(1,(this.life-this.t)/10);g.save();g.translate(this.x,this.y);g.rotate(this.ang);g.scale(S,S);
 if(t=='swave'){g.globalCompositeOperation='lighter';g.globalAlpha=a;g.lineCap='round';
  for(const[r,w,i]of[[42,11,0],[34,6,1],[42,3,2]]){g.strokeStyle=C[i];g.lineWidth=w;g.beginPath();g.arc(-30,0,r,-1,1);g.stroke()}
  g.globalAlpha=a*.35;g.lineWidth=5;g.strokeStyle=C[0];g.beginPath();g.arc(-52,0,42,-.9,.9);g.stroke()}
 else if(t=='spwave'){g.save();g.globalCompositeOperation='lighter';g.globalAlpha=a*.55;g.lineCap='round';
  for(let k=0;k<3;k++){g.strokeStyle=C[k==2?2:0];g.lineWidth=5-k*1.5;g.beginPath();g.moveTo(-130-k*10,(k-1)*7);g.lineTo(-48,(k-1)*5);g.stroke()}
  g.globalAlpha=a*.8;const gl=g.createRadialGradient(70,0,2,70,0,36);gl.addColorStop(0,C[2]);gl.addColorStop(.4,C[0]);gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.beginPath();g.arc(70,0,36,0,6.28);g.fill();g.restore();
  g.translate(-28,0);spearArt(112,a)}
 else{const sp=this.t*.3*(Math.cos(this.ang)>=0?1:-1);g.save();g.globalCompositeOperation='lighter';
  const au=g.createRadialGradient(0,0,10,0,0,86);au.addColorStop(0,C[1]);au.addColorStop(.5,C[0]);au.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=a*.35;g.fillStyle=au;g.beginPath();g.arc(0,0,86,0,6.28);g.fill();
  g.lineCap='round';for(let k=1;k<=3;k++){g.globalAlpha=a*.3/k;g.strokeStyle=C[1];g.lineWidth=11-k*2;g.beginPath();g.arc(0,0,52,sp-.5-k*.5,sp-.1-k*.35);g.stroke()}g.restore();
  g.rotate(sp);g.translate(-6,14);axeArt(1.4,a)}
 g.restore()};
