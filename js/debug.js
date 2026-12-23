/* Painel de debug (F2): edita o personagem em tempo real, sem pausar o jogo. */
'use strict';
const DBGAB=[['sword','Espada'],['spear','Lança'],['axe','Machado'],['dj','Pulo duplo'],['dash','Dash'],['roll','Rolar (NPC Kaori)'],['air','Ataques no ar (chefe 1)'],['charge','Carga do ataque'],['heal','Magia: Cura'],['ice','Magia: Gelo'],['fire','Magia: Fogo']],
 DBGST=[['hp','HP'],['mhp','HP máx.'],['mp','MP'],['mmx','MP máx.'],['lv','Nível'],['xp','XP'],['gold','Ouro'],['wl','Nv. arma'],['ml','Nv. mana'],['hl','Nv. vida'],['al','Nv. armadura'],['fl','Nv. fortuna'],['rl','Nv. recarga'],['sl','Nv. escudo'],['cb','Nv. corda']],
 DBGFL=[['god','Invencível'],['nomana','Mana infinita'],['nocd','Dash sem recarga']];
const DBG={
 stat(k,v){const P=G.pl;v=+v;if(!isFinite(v))return;
  if(k=='hp'){v=Math.max(1,v);if(v>P.mhp)P.mhp=v}else if(k=='mp'){v=Math.max(0,v);if(v>P.mmx)P.mmx=v}
  else if(k=='mhp'||k=='mmx')v=Math.max(1,v);else if(k=='lv')v=Math.max(1,Math.floor(v));else v=Math.max(0,v);
  P[k]=v;if(P.hp>P.mhp)P.hp=P.mhp;if(P.mp>P.mmx)P.mp=P.mmx},
 ab(k,on){const P=G.pl,M=['fire','ice','heal','none'];P.ab[k]=on?1:0;P.ab.sword=1;if(!P.ab[WK[P.wi]])P.wi=0;if(!P.ab[M[P.mi]])P.mi=P.next(M,P.mi)},
 all(on){for(const[k]of DBGAB)DBG.ab(k,on)},
 flag(k,on){G.pl[k]=on?1:0},
 souls(v){G.souls=cl(Math.round(+v)||0,0,4)},
 heal(){const P=G.pl;P.hp=P.mhp;P.mp=P.mmx;P.dead=0},
 tp(l,c){const P=G.pl;l=cl(l|0,0,4);c=cl(c|0,2,MW-3);P.x=c*T+5;P.y=G.lv.gt[l][c]*T-41;P.vx=P.vy=0;P.sp={x:P.x,y:P.y};G.cam.x=cl(P.x-VW/2,0,MW*T-VW);G.cam.y=cl(P.y-VH*.55,0,MH*T-VH)},
 kill(r){const P=G.pl;let n=0;for(const e of G.en)if(!e.dead&&Math.hypot(e.x-P.x,e.y-P.y)<(r||900)){hurtEnemy(e,99999,0,'phys');n++}return n}};
/* invencível, mana infinita e dash sem recarga (a queda no vazio ainda mata) */
const _dh=Player.prototype.hurt;Player.prototype.hurt=function(d,dir){if(this.god&&d<900)return;return _dh.call(this,d,dir)};
const _du=Player.prototype.update;Player.prototype.update=function(){if(this.nomana)this.mp=this.mmx;if(this.nocd)this.dcd=0;return _du.call(this)};
if(typeof document.createElement==='function')(function(){
 const css=document.createElement('style');css.textContent='#dbg{position:absolute;right:8px;top:130px;width:268px;max-height:calc(100% - 140px);overflow:auto;background:rgba(8,6,14,.93);border:1px solid #8a6a2a;border-radius:6px;padding:8px 10px;font:12px Georgia,serif;color:#e8e0d0;z-index:20;display:none;text-align:left}#dbg h3{margin:8px 0 4px;font-size:13px;color:#ffb347;font-weight:normal}#dbg label{display:flex;justify-content:space-between;align-items:center;gap:6px;margin:2px 0}#dbg input[type=number]{width:80px;background:#1a1626;color:#fff;border:1px solid #5a4a2a;border-radius:3px;padding:2px 4px;font:inherit}#dbg select{background:#1a1626;color:#fff;border:1px solid #5a4a2a;font:inherit;max-width:150px}#dbg button{font:inherit;font-size:12px;padding:3px 8px;margin:2px 2px 0 0;border-radius:3px}#dbg .g{display:grid;grid-template-columns:1fr 1fr;gap:0 12px}#dbg p{margin:6px 0 0;font-size:11px;opacity:.75}';
 document.head.appendChild(css);
 const h=(t,a,...k)=>{const e=document.createElement(t);for(const x in a||{}){if(x=='on')for(const ev in a.on)e.addEventListener(ev,a.on[ev]);else e[x]=a[x]}for(const c of k)e.appendChild(typeof c=='string'?document.createTextNode(c):c);return e},
  panel=h('div',{id:'dbg'}),upd=[],drop=()=>{const a=document.activeElement;if(a&&a.blur)a.blur()},
  num=(k,nm)=>{const e=h('input',{type:'number',step:'any',on:{change:()=>{DBG.stat(k,e.value);drop()}}});upd.push(()=>{if(document.activeElement!==e)e.value=Math.round(G.pl[k]*10)/10});return h('label',{},nm,e)},
  chk=(nm,get,set)=>{const e=h('input',{type:'checkbox',on:{change:()=>{set(e.checked);drop()}}});upd.push(()=>{e.checked=!!get()});return h('label',{},nm,e)},
  btn=(nm,fn)=>h('button',{type:'button',textContent:nm,on:{click:()=>{fn();refresh();drop()}}}),
  sel=(opts)=>{const e=h('select');for(const[v,n]of opts){const o=h('option',{value:v,textContent:n});e.appendChild(o)}return e},
  refresh=()=>{if(G.pl)for(const f of upd)f()};
 const kp=sel([['2:12','Início'],['2:7','Portão do início'],...ALT.map(a=>[a.l+':'+a.c,'Altar: '+ABIL[a.k][0]]),['0:1235','Dragão (Nuvens)'],['1:1235','Colosso (Montanhas)'],['3:1235','Verme (Caverna)'],['4:1260','Guardião (Inferno)'],['final','Soberano (chefe final)']]),
  lay=sel(ZN.map((n,i)=>[i,n])),col=h('input',{type:'number',value:'12'});
 const soul=h('input',{type:'number',min:0,max:4,on:{change:()=>{DBG.souls(soul.value);drop()}}});upd.push(()=>{if(document.activeElement!==soul)soul.value=G.souls});
 panel.appendChild(h('h3',{textContent:'Debug (F2 fecha) — o jogo continua rodando'}));
 panel.appendChild(h('h3',{textContent:'Status'}));
 const g1=h('div',{className:'g'});for(const[k,n]of DBGST)g1.appendChild(num(k,n));panel.appendChild(g1);
 panel.appendChild(h('label',{},'Almas dos chefões',soul));
 if(typeof CLASSES!=='undefined'){const cs=sel(Object.keys(CLASSES).map(k=>[k,CLASSES[k].n]));cs.addEventListener('change',()=>{setClasse(cs.value,true);drop()});upd.push(()=>{if(document.activeElement!==cs)cs.value=G.pl.cls||'esp'});panel.appendChild(h('label',{},'Classe',cs))}
 panel.appendChild(btn('Curar tudo',()=>DBG.heal()));panel.appendChild(btn('+1000 ouro',()=>DBG.stat('gold',G.pl.gold+1000)));panel.appendChild(btn('+1 nível',()=>DBG.stat('lv',G.pl.lv+1)));
 panel.appendChild(h('h3',{textContent:'Habilidades'}));
 const g2=h('div',{className:'g'});for(const[k,n]of DBGAB)g2.appendChild(chk(n,()=>G.pl.ab[k],on=>DBG.ab(k,on)));panel.appendChild(g2);
 panel.appendChild(btn('Todas',()=>DBG.all(1)));panel.appendChild(btn('Só espada',()=>DBG.all(0)));
 panel.appendChild(h('h3',{textContent:'Opções'}));
 for(const[k,n]of DBGFL)panel.appendChild(chk(n,()=>G.pl[k],on=>DBG.flag(k,on)));
 panel.appendChild(btn('Eliminar inimigos próximos',()=>DBG.kill(900)));
 panel.appendChild(h('h3',{textContent:'Teleportar'}));
 panel.appendChild(h('label',{},kp,btn('Ir',()=>{if(kp.value=='final'){G.souls=4;entrarFinal();return}const[l,c]=kp.value.split(':');DBG.tp(+l,+c)})));
 panel.appendChild(h('label',{},lay,col,btn('Ir',()=>DBG.tp(+lay.value,+col.value))));
 panel.appendChild(h('p',{textContent:'Clique no jogo para devolver o teclado ao personagem.'}));
 document.getElementById('wrap').appendChild(panel);
 let open=false;const toggle=()=>{open=!open;panel.style.display=open?'block':'none';if(open)refresh();else drop()};
 addEventListener('keydown',e=>{if(e.code=='F2'){e.preventDefault();e.stopImmediatePropagation();toggle()}},true);
 for(const t of['keydown','keyup'])addEventListener(t,e=>{if(e.target&&e.target.closest&&e.target.closest('#dbg'))e.stopImmediatePropagation()},true);
 addEventListener('mousedown',e=>{const a=document.activeElement;if(a&&a.closest&&a.closest('#dbg')&&!(e.target.closest&&e.target.closest('#dbg')))a.blur()},true);
 setInterval(()=>{if(open)refresh()},150);
 DBG.toggle=toggle;DBG.panel=panel;
})();
