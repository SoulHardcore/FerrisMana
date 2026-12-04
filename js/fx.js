/* Ondas de energia do dash: espada ")" , lança "==>>>" e machado "(>|<)" */
'use strict';
function drawAxeFx(s,al){g.save();g.scale(s,s);g.globalCompositeOperation='lighter';g.globalAlpha=al;
 for(const m of[1,-1]){g.save();g.scale(m,1);const gr=g.createLinearGradient(0,0,58,0);gr.addColorStop(0,'#fff6c0');gr.addColorStop(.6,'#ffb347');gr.addColorStop(1,'rgba(255,90,30,.3)');g.fillStyle=gr;
  g.beginPath();g.moveTo(3,-46);g.quadraticCurveTo(58,-30,58,0);g.quadraticCurveTo(58,30,3,46);g.quadraticCurveTo(26,0,3,-46);g.fill();g.restore()}
 g.fillStyle='#fff2c0';g.fillRect(-3,-52,6,104);g.restore()}
const _pu=Proj.prototype.update,_pd=Proj.prototype.draw,WAVES=['swave','spwave','axwave'];
Proj.prototype.update=function(){if(WAVES.includes(this.type))return this.waveUpd();return _pu.call(this)};
Proj.prototype.waveUpd=function(){if(!this.hits)this.hits=new Set();this.t++;this.x+=this.vx;this.y+=this.vy;const ax=this.type=='axwave',c=Math.cos(this.ang),s=Math.sin(this.ang);
 if(this.t>this.life||G.lv.solid(Math.floor(this.x/T),Math.floor(this.y/T))){this.dead=1;burst(this.x,this.y,8,'#fff',3,18,4,0);return}
 if(ax)G.lv.breakRect({x:this.x-48,y:this.y-48,w:96,h:96},'axe');
 for(const e of G.en)if(!e.dead&&!e.hid&&!this.hits.has(e)){const ex=e.x+e.w/2,ey=e.y+e.h/2,er=Math.max(e.w,e.h)*.5;
  for(const p of this.pts){if(Math.hypot(ex-(this.x+c*p[0]-s*p[1]),ey-(this.y+s*p[0]+c*p[1]))<p[2]+er){this.hits.add(e);hurtEnemy(e,this.dmg,c*(ax?9:6),ax?'axe':'phys');G.pl.mp=Math.min(G.pl.mmx,G.pl.mp+4);if(ax)shake(6);break}}}
 if(this.t%2==0)G.pa.push(new Particle(this.x-c*20+rnd(-8,8),this.y-s*20+rnd(-8,8),0,0,16,this.type=='swave'?'#bfe8ff':this.type=='spwave'?'#cfe8ff':'#ffc86b',5,0))};
Proj.prototype.draw=function(){const t=this.type;if(!WAVES.includes(t))return _pd.call(this);
 g.save();g.translate(this.x,this.y);g.rotate(this.ang);const a=Math.min(1,(this.life-this.t)/10);
 if(t=='swave'){g.globalCompositeOperation='lighter';g.globalAlpha=a;g.lineCap='round';
  for(const[r,w,col]of[[42,10,'#7bd8ff'],[34,6,'#bfe8ff'],[42,3,'#ffffff']]){g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(-30,0,r,-1,1);g.stroke()}}
 else if(t=='spwave'){g.globalCompositeOperation='lighter';g.globalAlpha=a;g.fillStyle='#cfe8ff';g.fillRect(-66,-6,58,3);g.fillRect(-66,3,58,3);g.lineCap='round';g.lineJoin='round';
  for(let k=0;k<3;k++){g.strokeStyle=k==2?'#ffffff':'#7bd8ff';g.lineWidth=6-k;g.beginPath();g.moveTo(k*20-6,-15);g.lineTo(k*20+10,0);g.lineTo(k*20-6,15);g.stroke()}}
 else drawAxeFx(1.15,a);
 g.restore()};
