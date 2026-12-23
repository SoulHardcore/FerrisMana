'use strict';
/* Etapa 1: ajuda de controles só de teclado e aviso (telegraph) dos ataques inimigos */
keysHtml=function(){const f=k=>BIND[k].map(keyName).join(' / ')||'—';
 const r=(a,b)=>'<b>'+a+'</b><span>'+b+'</span>';
 return '<div class="k">'+r(f('left')+' · '+f('right'),'Mover e mirar')+r(f('up')+' / '+f('down'),'Mirar para cima e para baixo (8 direções com as setas)')+r(f('jump'),'Pular e pulo duplo')+r(f('run'),'Correr (segure)')
 +r(f('down')+' 2x','Rolar (curta invulnerabilidade). Correndo + rolar = escorregar: passa por vãos baixos e ainda permite atacar')
 +r(f('attack'),'Ataque principal: combo de 3 golpes; também parado, correndo, escorregando e no dash')+r(f('skill'),'Arma secundária / defesa (lança, machado, escudo, arco)')
 +r(f('dash'),'Dash na direção mirada (8 direções); recarga no HUD')+r(f('classe'),'Habilidade de classe')+r(f('magic'),'Usar magia')+r(f('mnext'),'Trocar magia')+r(f('heal'),'Curar (atalho)')
 +r(f('interact'),'Interagir: lojas e NPCs')+r(f('w1')+' '+f('w2')+' '+f('w3')+' / '+f('weapon'),'Espada, lança, machado / trocar arma')+r(f('teleport'),'Voltar ao último altar')+r('P / Esc','Pausar')+'</div>'};
/* telegraph: arqueiro e diabrete armam o ataque antes de atirar */
const _tu=Enemy.prototype.update;
Enemy.prototype.update=function(){
 if((this.type=='archer'||this.type=='imp')&&!this.dead&&!(this.stun>0)){
  if(this.wind>0){this.wind--;if(this.wind==0){this.cd=0;this.go=1}else this.cd=3}
  else if(this.cd<=0&&!this.go&&G.pl&&Math.abs(G.pl.x-this.x)<(this.type=='imp'?520:420)&&Math.abs(G.pl.y-this.y)<(this.type=='imp'?260:110)){this.wind=24;this.cd=3}}
 _tu.call(this);if(this.go&&this.cd>0)this.go=0};
const _td=Enemy.prototype.draw;
Enemy.prototype.draw=function(){_td.call(this);if(this.dead)return;let p=0;const t=this.type;
 if(t=='sword'&&this.act>8)p=(22-this.act)/14;else if(t=='golem'&&this.act>14)p=(36-this.act)/22;else if(t=='mage'&&this.act>0)p=(26-this.act)/26;
 else if((t=='archer'||t=='imp')&&this.wind>0)p=1-this.wind/24;else if(t=='boar'&&this.st==1)p=Math.min(1,this.stt/30);else if(t=='bat'&&this.st==1&&this.stt<14)p=this.stt/14;
 else if((this.boss||this.mini)&&this.st==1&&this.stt<24)p=this.stt/24;
 if(p<=0||p>1)return;const x=this.x+this.w/2,y=this.y-12,r=8+(1-p)*16;
 g.save();g.globalAlpha=.35+.65*p;g.strokeStyle='#ff4a3a';g.lineWidth=2;g.beginPath();g.arc(x,this.y+this.h/2,this.w*.6+r,0,6.28);g.stroke();
 g.fillStyle='#ff3a2a';g.font='bold '+(14+Math.round(p*6))+'px Georgia';g.textAlign='center';g.fillText('!',x,y-(G.tm%8<4?1:0));g.restore()};
