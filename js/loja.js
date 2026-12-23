/* Economia e lojas: preços, melhorias, poções e a interface medieval das lojas. */
'use strict';
/* Preços por nível. Oferta de ouro do mundo (inimigos + baús) ≈ 15 mil; tudo custa ≈ 14 mil, então não dá para comprar tudo. */
const CUSTO={afiar:[170,300,460,660,900,1200],armadura:[250,480,800],classe:[230,430,700],cristal:[140,230,350,510,700],recarga:[300,540,880],coracao:[160,280,430,620,860],fortuna:[340,640,1000]},
 PRECO_POCAO_MANA=30,custoCura=P=>14+Math.ceil((P.mhp-P.hp)*.55);
const soma=a=>a.reduce((x,y)=>x+y,0);
function custoTotal(){return soma(Object.values(CUSTO).map(soma))}
function ouroBau(o){return Math.round((40+zoneY(o.y-1)*30)*(o.rico?1.5:1))}
const LOJA={
 F:{n:'Ferreiro',sub:'Armas e armaduras',itens:P=>[
  {id:'afiar',ic:'⚔',nome:'Afiar lâminas',desc:'+15% de dano em todas as armas, por nível.',nivel:P.wl||0,max:6,custo:CUSTO.afiar[P.wl||0],aplica:()=>P.wl=(P.wl||0)+1},
  {id:'armadura',ic:'♜',nome:'Armadura',desc:'Reduz em 7% o dano recebido, por nível.',nivel:P.al||0,max:3,custo:CUSTO.armadura[P.al||0],aplica:()=>P.al=(P.al||0)+1},
  (P.cls||'esp')=='arc'?{id:'corda',ic:'➶',nome:'Corda de elite',desc:'+10% de dano e de velocidade das flechas, por nível.',nivel:P.cb||0,max:3,custo:CUSTO.classe[P.cb||0],aplica:()=>P.cb=(P.cb||0)+1}
   :{id:'escudo',ic:'◈',nome:'Reforçar o escudo',desc:'Bloqueia mais dano de frente: 70%, 80%, 90% e 95%.',nivel:P.sl||0,max:3,custo:CUSTO.classe[P.sl||0],aplica:()=>P.sl=(P.sl||0)+1}]},
 M:{n:'Mago',sub:'Mana e recargas',itens:P=>[
  {id:'cristal',ic:'✦',nome:'Cristal de mana',desc:'+20 de mana máxima, por nível.',nivel:P.ml||0,max:5,custo:CUSTO.cristal[P.ml||0],aplica:()=>{P.ml=(P.ml||0)+1;P.mmx+=20}},
  {id:'pocao',ic:'⚗',nome:'Poção de mana',desc:'Restaura toda a mana.',custo:PRECO_POCAO_MANA,ok:P.mp<P.mmx-1,motivo:'Mana cheia',aplica:()=>P.mp=P.mmx},
  {id:'recarga',ic:'⌛',nome:'Pergaminho de recarga',desc:'Dash e especiais recarregam 18% mais rápido, por nível.',nivel:P.rl||0,max:3,custo:CUSTO.recarga[P.rl||0],aplica:()=>P.rl=(P.rl||0)+1}]},
 H:{n:'Curandeiro',sub:'Vida e fortuna',itens:P=>[
  {id:'curar',ic:'✚',nome:'Curar ferimentos',desc:'Restaura toda a vida. O preço cresce com o dano sofrido.',custo:custoCura(P),ok:P.hp<P.mhp-1,motivo:'Vida cheia',aplica:()=>P.hp=P.mhp},
  {id:'coracao',ic:'❤',nome:'Coração robusto',desc:'+20 de vida máxima, por nível.',nivel:P.hl||0,max:5,custo:CUSTO.coracao[P.hl||0],aplica:()=>{P.hl=(P.hl||0)+1;P.mhp+=20;P.hp+=20}},
  {id:'fortuna',ic:'☘',nome:'Amuleto da fortuna',desc:'+10% de ouro de tudo que você ganhar, por nível.',nivel:P.fl||0,max:3,custo:CUSTO.fortuna[P.fl||0],aplica:()=>P.fl=(P.fl||0)+1}]}};
function lojaHtml(s){const P=G.pl,d=LOJA[s.k];
 let h='<div class="loja"><div class="lj-topo"><div><h2>'+d.n+'</h2><p>'+d.sub+'</p></div><div class="lj-ouro"><b>'+P.gold+'</b><small>ouro</small></div></div><div class="lj-lista">';
 for(const it of d.itens(P)){const max=!!it.max&&it.nivel>=it.max,bloq=!max&&it.ok===false,falta=!max&&!bloq&&P.gold<it.custo,dis=max||bloq||falta,
   pips=it.max?'●'.repeat(it.nivel)+'○'.repeat(it.max-it.nivel):'';
  h+='<button class="lj-item" data-id="'+it.id+'"'+(dis?' disabled':'')+'><span class="lj-ic">'+it.ic+'</span><span class="lj-tx"><b>'+it.nome+(it.max?' <small>Nv '+it.nivel+'/'+it.max+'</small>':'')+'</b><i>'+it.desc+'</i>'+(pips?'<em>'+pips+'</em>':'')+'</span><span class="lj-preco">'+(max?'Máximo':bloq?'—':it.custo+' ouro')+(falta?'<small>Faltam '+(it.custo-P.gold)+' ouro</small>':bloq?'<small>'+it.motivo+'</small>':'')+'</span></button>'}
 return h+'</div><p class="lj-nota">Seu ponto de retorno foi salvo aqui · Esc para sair</p><button id="b">Sair</button></div>'}
function comprar(s,id){const P=G.pl,it=LOJA[s.k].itens(P).find(x=>x.id==id);
 if(!it||(it.max&&it.nivel>=it.max)||it.ok===false||P.gold<it.custo)return false;P.gold-=it.custo;it.aplica();return true}
openShop=function(s){const P=G.pl;G.st='shop';P.sp={x:s.c*T+8,y:(s.r-2)*T};ov.style.display='flex';ov.innerHTML=lojaHtml(s);
 ov.querySelectorAll('button[data-id]').forEach(b=>b.onclick=()=>{if(comprar(s,b.dataset.id))openShop(s)});document.getElementById('b').onclick=resume};
/* efeitos dos novos atributos: ouro extra, armadura e recarga mais rápida */
const _lg=Player.prototype.gain,_lh=Player.prototype.hurt,_lu=Player.prototype.update;
Player.prototype.gain=function(xp,gd,x,y){return _lg.call(this,xp,Math.round(gd*(1+.1*(this.fl||0))),x,y)};
Player.prototype.hurt=function(d,dir){if(this.al&&d<900)d=Math.max(1,Math.round(d*(1-.07*this.al)));return _lh.call(this,d,dir)};
Player.prototype.update=function(){const r=_lu.call(this);if(this.rl){const k=.18*this.rl;for(const c of['dcd','xcd','bcd'])if(this[c]>0)this[c]=Math.max(0,this[c]-k)}return r};
/* baús: ouro por bioma; os baús raros (mesas e câmaras) pagam mais */
const _poi=poi;
poi=function(){const P=G.pl,px=P.x+11;for(const o of G.lv.chests)if(!o.t&&Math.abs(px-o.x-14)<26&&Math.abs(P.y+40-o.y)<30){o.t=1;P.gain(o.rico?20:10,ouroBau(o),o.x,o.y-20);burst(o.x+14,o.y-10,o.rico?36:24,['#ffd24a','#fff'],4,40,5)}_poi()};
if(typeof document.createElement==='function'&&document.head){const st=document.createElement('style');
 st.textContent='.loja{width:min(96%,640px);background:linear-gradient(#2b2016,#1a120c);border:3px solid #c9a24a;border-radius:10px;box-shadow:inset 0 0 0 2px #2a1c0e,0 10px 40px #000;padding:14px 16px;text-align:left}.lj-topo{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #6a4a22;padding-bottom:8px;margin-bottom:10px}.lj-topo h2{margin:0;font-size:28px;color:#ffd36b}.lj-topo p{margin:2px 0 0;font-size:12px;opacity:.75}.lj-ouro{display:flex;align-items:baseline;gap:6px;background:#120c07;border:2px solid #c9a24a;border-radius:20px;padding:6px 18px}.lj-ouro b{font-size:26px;color:#ffd24a}.lj-ouro small{opacity:.7}.lj-lista{display:flex;flex-direction:column;gap:7px}.lj-item{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:12px;text-align:left;font:inherit;padding:8px 12px;margin:0;background:linear-gradient(#3a2a1a,#2a1d11);border:2px solid #6a4a22;border-radius:8px;color:#f0e6d0;cursor:pointer}.lj-item:hover:not(:disabled){border-color:#ffd36b;background:linear-gradient(#4a3822,#33241a)}.lj-item:disabled{opacity:.55;cursor:default}.lj-ic{font-size:24px;text-align:center;background:#120c07;border-radius:50%;width:40px;height:40px;line-height:40px;border:1px solid #6a4a22;color:#ffd36b}.lj-tx b{display:block;font-size:16px;color:#ffe9c4;font-weight:normal}.lj-tx b small{font-size:11px;color:#c9b48a}.lj-tx i{display:block;font-size:12px;opacity:.82;font-style:normal;margin:1px 0}.lj-tx em{font-style:normal;color:#ffd36b;font-size:11px;letter-spacing:2px}.lj-preco{text-align:right;font-size:17px;color:#ffd24a;white-space:nowrap}.lj-preco small{display:block;font-size:10px;color:#e08a7a}.lj-nota{margin:10px 0 4px;font-size:11px;opacity:.7;text-align:center}';
 document.head.appendChild(st)}
/* ---------- lojas no mundo: barracas com telhado, balcão, lanterna, placa e mercador ---------- */
const LOJA_COR={F:['#c9553a','#8a2e1c'],M:['#4a7aff','#2a3f9a'],H:['#4ab86a','#256b3c']},LOJA_NOME={F:'Ferreiro',M:'Mago',H:'Curandeiro'};
function desenhaLoja(s,t){const cx=s.c*T+28,y=s.r*T,k=s.k,[c1,c2]=LOJA_COR[k],bal=Math.sin(t/38+s.c)*1.5,fl=.75+.25*Math.sin(t/5+s.c*3);
 g.save();g.translate(cx,y);g.scale(.8,.8);
 g.fillStyle='rgba(0,0,0,.28)';g.beginPath();g.ellipse(0,1,58,6,0,0,6.283);g.fill();
 /* parede de fundo em tábuas */
 g.fillStyle='#2e1d10';g.fillRect(-42,-74,84,52);g.fillStyle='#3d2815';for(let i=-42;i<42;i+=12)g.fillRect(i,-74,2,52);g.fillStyle='rgba(0,0,0,.25)';g.fillRect(-42,-74,84,6);
 /* mercador atrás do balcão (maior que a barraca, para ficar na escala do personagem) */
 g.save();g.translate(0,-22);g.scale(1.5,1.5);g.translate(0,22);
 const MC={F:'#6a4a30',M:'#5a3a9a',H:'#e8e8f0'}[k];g.fillStyle=MC;rr(-11,-52,22,30,8,8,0,0);g.fill();g.fillStyle='#e0b48a';g.beginPath();g.arc(0,-58,7,0,6.283);g.fill();g.fillStyle='#fff';g.fillRect(-4,-60,2,2);g.fillRect(2,-60,2,2);g.fillStyle='#111';g.fillRect(-3.5,-59.5,1,1.4);g.fillRect(2.5,-59.5,1,1.4);
 if(k=='M'){g.fillStyle='#3a2470';g.beginPath();g.moveTo(-10,-63);g.lineTo(0,-86);g.lineTo(10,-63);g.closePath();g.fill();g.fillStyle='#ffd36b';g.beginPath();g.arc(0,-74,2,0,6.283);g.fill()}
 else if(k=='H'){g.fillStyle='#e8e8f0';g.beginPath();g.arc(0,-60,9,Math.PI,0);g.fill();g.fillStyle='#d03a3a';g.fillRect(-1.5,-72,3,8);g.fillRect(-4,-69.5,8,3)}
 else{g.fillStyle='#4a3020';g.fillRect(-8,-66,16,5);g.fillStyle='#8a8a98';g.fillRect(-6,-46,12,22)}
 g.restore();
 /* balcão */
 g.fillStyle='#8a5d30';rr(-50,-28,100,9,3,3,0,0);g.fill();g.fillStyle='#6a4524';g.fillRect(-48,-19,96,19);g.fillStyle='#4a2f16';for(let i=-48;i<48;i+=16)g.fillRect(i,-19,2,19);g.fillStyle=c1;g.fillRect(-48,-19,96,4);
 /* mercadorias */
 if(k=='F'){g.strokeStyle='#cfd6e6';g.lineWidth=3;g.beginPath();g.moveTo(-34,-29);g.lineTo(-22,-46);g.stroke();g.fillStyle='#ffd36b';g.fillRect(-38,-31,9,3);g.fillStyle='#6a7a99';g.beginPath();g.arc(30,-38,9,0,6.283);g.fill();g.strokeStyle='#ffd36b';g.lineWidth=1.5;g.stroke();g.fillStyle='#b02a3a';g.fillRect(29,-47,2,18)}
 else if(k=='M'){for(const[x,c]of[[-34,'#6aa0ff'],[-22,'#c07aff'],[30,'#7affc0']]){g.fillStyle='rgba(255,255,255,.7)';g.fillRect(x-1,-40,2,6);g.fillStyle=c;g.beginPath();g.arc(x,-33,5.5,0,6.283);g.fill();g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x-3,-36,2,3)}
  g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.4*fl;const r=g.createRadialGradient(-22,-33,1,-22,-33,16);r.addColorStop(0,'#c07aff');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(-40,-50,36,34);g.restore()}
 else{g.fillStyle='#e8e8f0';g.fillRect(-38,-39,13,11);g.fillStyle='#d03a3a';g.fillRect(-33.5,-37.5,4,8);g.fillRect(-35.5,-35.5,8,4);g.fillStyle='#3a8a4a';for(const x of[26,32,38]){g.beginPath();g.ellipse(x,-34,3,7,(x-32)*.05,0,6.283);g.fill()}}
 /* postes */
 g.fillStyle='#4a3020';g.fillRect(-52,-82,6,82);g.fillRect(46,-82,6,82);g.fillStyle='#6a4524';g.fillRect(-52,-82,2,82);g.fillRect(46,-82,2,82);
 /* telhado com beiral em escamas */
 g.fillStyle=c2;g.beginPath();g.moveTo(-64,-70);g.lineTo(-30,-98);g.lineTo(0,-108);g.lineTo(30,-98);g.lineTo(64,-70);g.closePath();g.fill();
 g.fillStyle=c1;g.beginPath();g.moveTo(-60,-72);g.lineTo(-29,-97);g.lineTo(0,-106);g.lineTo(29,-97);g.lineTo(60,-72);g.lineTo(60,-68);g.lineTo(-60,-68);g.closePath();g.fill();
 g.fillStyle='rgba(0,0,0,.18)';for(let i=-52;i<=52;i+=14)for(let j=0;j<2;j++){const yy=-96+j*12+Math.abs(i)*.16;g.beginPath();g.arc(i+(j?7:0),yy+10,7,0,Math.PI);g.fill()}
 g.fillStyle=c1;for(let i=-60;i<64;i+=12){g.beginPath();g.arc(i+6,-68,6.5,0,Math.PI);g.fill()}g.strokeStyle='rgba(0,0,0,.35)';g.lineWidth=1.2;for(let i=-60;i<64;i+=12){g.beginPath();g.arc(i+6,-68,6.5,0,Math.PI);g.stroke()}
 g.fillStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(-28,-97);g.lineTo(0,-106);g.lineTo(0,-103);g.lineTo(-26,-94);g.fill();
 g.fillStyle='#ffd36b';g.beginPath();g.arc(0,-110,3,0,6.283);g.fill();
 /* placa com o nome e o emblema */
 g.fillStyle='#2a1c0e';rr(-30,-90,60,13,4,4,4,4);g.fill();g.strokeStyle='#c9a24a';g.lineWidth=1.3;g.stroke();g.fillStyle='#ffe9c4';g.font='bold 10px Georgia';g.textAlign='center';g.fillText(LOJA_NOME[k],0,-80);
 /* placa pendurada com o ícone */
 g.save();g.translate(56,-62);g.rotate(bal*.04);g.strokeStyle='#8a6a40';g.lineWidth=1.5;g.beginPath();g.moveTo(-6,-8);g.lineTo(-6,0);g.moveTo(6,-8);g.lineTo(6,0);g.stroke();g.fillStyle='#2a1c0e';rr(-11,0,22,22,4,4,4,4);g.fill();g.strokeStyle='#c9a24a';g.stroke();g.fillStyle='#ffd36b';g.font='15px Georgia';g.fillText({F:'⚒',M:'✦',H:'✚'}[k],0,16);g.restore();
 /* lanterna */
 g.save();g.translate(-56,-60);g.rotate(bal*.03);g.strokeStyle='#8a6a40';g.lineWidth=1.5;g.beginPath();g.moveTo(0,-10);g.lineTo(0,0);g.stroke();g.fillStyle='#3a2a1a';g.fillRect(-5,0,10,3);g.fillStyle='rgba(255,200,90,'+fl+')';g.fillRect(-4,3,8,10);g.fillStyle='#3a2a1a';g.fillRect(-5,13,10,2);
 g.globalCompositeOperation='lighter';const lg=g.createRadialGradient(0,8,1,0,8,38);lg.addColorStop(0,'rgba(255,190,90,'+(.35*fl)+')');lg.addColorStop(1,'rgba(255,150,50,0)');g.fillStyle=lg;g.fillRect(-40,-30,80,76);g.restore();
 g.restore();g.textAlign='left'}
const _dp5=drawPOI;
drawPOI=function(){const sv=SHOPS.splice(0);try{_dp5()}finally{SHOPS.push(...sv)}
 for(const s of SHOPS){const sx=s.c*T+28;if(sx<G.cam.x-110||sx>G.cam.x+VW+110)continue;desenhaLoja(s,G.tm)}};
