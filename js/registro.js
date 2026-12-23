'use strict';
/* Registro de ações (F3): guarda as últimas ações com a posição do personagem, para anexar em relatórios de bug.
   F3 abre/fecha o painel; no painel: Copiar, Baixar .txt e Limpar. Também registra erros de script. */
const LOG={a:[],max:600,t0:Date.now(),last:{},nome(){const P=G.pl;return P?P:null},
 pos(){const P=G.pl;if(!P)return'sem jogador';const z=zoneY(P.y),c=Math.floor((P.x+11)/T),r=Math.floor((P.y+40)/T);
  return 'bioma '+z+' ['+['Nuvens','Montanhas','Terra','Cavernas','Inferno'][z]+'] col '+c+' lin '+r+' x '+Math.round(P.x)+' y '+Math.round(P.y)+' vel '+(+P.vx||0).toFixed(1)+','+(+P.vy||0).toFixed(1)+' vida '+Math.round(P.hp)+'/'+Math.round(P.mhp)+' mana '+Math.round(P.mp||0)+' classe '+(P.cls||'?')+' arma '+(P.wi==0?(P.v0||'espada'):['','lança','machado'][P.wi])+' ouro '+(P.gold||0)+' '+(P.onG?'no chão':'no ar')},
 add(tipo,txt){const s=((Date.now()-this.t0)/1000).toFixed(1).padStart(7)+'s  '+tipo.padEnd(9)+' '+(txt||'')+'\n          @ '+this.pos();this.a.push(s);if(this.a.length>this.max)this.a.shift()},
 texto(){return'FerrisMana - registro de ações (mais antigo primeiro)\nEstado do jogo: '+G.st+' | navegador: '+(typeof navigator!='undefined'?navigator.userAgent:'?')+'\nAgora: '+this.pos()+'\n'+'-'.repeat(60)+'\n'+this.a.join('\n')+'\n'}};
{const P0=Player.prototype.update;
 Player.prototype.update=function(){const r=P0.call(this);if(G.st=='play'&&G.pl===this){const L=LOG.last,p=this;
  {const ar=!p.onG;if(L.ar!==undefined&&L.ar!==ar)LOG.add('ação',ar?'pulou/caiu':'pousou');L.ar=ar}
  const st=(k,v,nome)=>{const a=!!v;if(L[k]!==undefined&&L[k]!==a&&a)LOG.add('ação',nome);L[k]=a};
  st('atk',p.atk,'ataque (golpe '+((p.atk&&p.atk.c)||0)+')');st('dash',p.dash>0,'dash');st('roll',p.roll>0,'rolar');st('sld',p.sld>0,'escorregar');st('cast',p.cast>8,'magia');st('slam',p.slam>0,'golpe sísmico/machado');st('shield',p.shield,'defesa');st('kchg',p.kchg>6,'carregando arco');st('hz',p.hz>0,'habilidade de classe');
  if(p.dead&&!L.dead)LOG.add('MORTE','o jogador morreu');L.dead=!!p.dead;
  if(L.hp!==undefined&&p.hp<L.hp-.5)LOG.add('dano','perdeu '+Math.round(L.hp-p.hp)+' de vida');L.hp=p.hp;
  if(L.hab!==undefined&&L.hab!==p.hab)LOG.add('ação','habilidade selecionada: '+p.hab);L.hab=p.hab;
  if(L.wi!==undefined&&(L.wi!==p.wi||L.v0!==p.v0))LOG.add('arma','trocou para '+(p.wi==0?(p.v0||'espada'):['','lança','machado'][p.wi]));L.wi=p.wi;L.v0=p.v0;
  if(L.z!==undefined&&L.z!==zoneY(p.y))LOG.add('bioma','entrou no bioma '+zoneY(p.y));L.z=zoneY(p.y);
  if(G.near&&L.near!==G.near)LOG.add('perto','de '+(G.near.k||'?')+' (loja)');L.near=G.near;
  if(G.tm%180==0)LOG.add('posição','')}
  return r}}
{const _gs=Object.getOwnPropertyDescriptor(G,'st');let est=G.st;
 const chk=()=>{if(G.st!==est){LOG.add('tela',est+' -> '+G.st);est=G.st}};typeof document.createElement=='function'&&setInterval(chk,200)}
{const _he=hurtEnemy;hurtEnemy=function(e,d,kx,kind){const was=e.dead;const r=_he(e,d,kx,kind);if(!was&&e.dead)LOG.add('morte inim.',(e.type||e.t||'inimigo')+(e.boss?' (CHEFE)':e.mini?' (mini chefe)':'')+' em '+Math.round(e.x)+','+Math.round(e.y));return r}}
{const _os=openShop;openShop=function(s){LOG.add('loja','abriu '+s.k);return _os(s)};const _cp=comprar;comprar=function(s,id){const r=_cp(s,id);LOG.add('loja','comprou '+id+(r?'':' (falhou/sem ouro)'));return r}}
{const _ng=newGame;newGame=function(){const r=_ng();LOG.add('jogo','novo jogo');return r}}
{const _sc=setClasse;setClasse=function(c,f){const r=_sc(c,f);LOG.add('classe','escolheu '+c);return r}}
addEventListener('error',e=>LOG.add('ERRO',(e.message||'')+' @ '+(e.filename||'').split('/').pop()+':'+e.lineno));
addEventListener('unhandledrejection',e=>LOG.add('ERRO','promessa: '+e.reason));
addEventListener('keydown',e=>{if(e.repeat||e.code.startsWith('F'))return;if(['KeyE','KeyH','KeyT','KeyQ','KeyU','KeyI'].includes(e.code)&&G.st=='play')LOG.add('tecla',e.code.replace('Key','')+({E:' interagir',H:' curar',T:' teleporte',Q:' trocar arma',U:' magia',I:' habilidade'}[e.code.replace('Key','')]||''))},true);
/* painel */
if(typeof document.createElement=='function'){
 const box=document.createElement('div');box.style.cssText='position:fixed;right:8px;top:8px;width:min(560px,94vw);height:min(70vh,520px);background:rgba(12,10,20,.96);border:2px solid #8a6a2a;border-radius:8px;color:#e8dcc0;font:12px monospace;z-index:99999;display:none;flex-direction:column;padding:8px';
 const bar=document.createElement('div');bar.style.cssText='display:flex;gap:6px;margin-bottom:6px;align-items:center';
 const ta=document.createElement('textarea');ta.readOnly=true;ta.style.cssText='flex:1;background:#06050c;color:#cfe6c0;border:1px solid #444;font:11px monospace;white-space:pre;resize:none';
 const mk=(t,f)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='background:#3a2a14;color:#ffd36b;border:1px solid #8a6a2a;border-radius:4px;padding:4px 8px;cursor:pointer';b.onclick=f;bar.appendChild(b)};
 const lb=document.createElement('span');lb.textContent='Registro (F3 fecha)';lb.style.flex='1';bar.appendChild(lb);
 const msg=document.createElement('span');
 mk('Copiar',()=>{ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}try{navigator.clipboard.writeText(LOG.texto());ok=true}catch(e){}msg.textContent=ok?' copiado!':' selecione e use Ctrl+C'});
 mk('Baixar .txt',()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([LOG.texto()],{type:'text/plain'}));a.download='registro-ferrismana.txt';a.click()});
 mk('Limpar',()=>{LOG.a.length=0;refresh()});bar.appendChild(msg);
 box.appendChild(bar);box.appendChild(ta);document.body.appendChild(box);
 const refresh=()=>{ta.value=LOG.texto();ta.scrollTop=ta.scrollHeight};let tm=0;
 addEventListener('keydown',e=>{if(e.code=='F3'){e.preventDefault();const on=box.style.display=='none';box.style.display=on?'flex':'none';LOG.add('painel',on?'abriu o registro':'fechou');clearInterval(tm);if(on){refresh();tm=setInterval(refresh,700)}}},true)}
LOG.add('jogo','registro iniciado');
