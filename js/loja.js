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
