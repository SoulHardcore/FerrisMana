/* Uso: node tools/testar-minis.js
   Testa os 16 mini chefes: posição, visual, ataques, fúria, recompensas e reinício. */
const mem={};global.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)}};
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){this._h=v},get innerHTML(){return this._h||''},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','sprites','level','entities','fx','player','main','verify','combat','gfx','classes','loja','teclado','habil','chefes','minis','mundo','terreno','registro','pixel'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){let falhas=0;const dizer=(ok,msg)=>{console.log((ok?'OK    ':'FALHA ')+msg);if(!ok)falhas++};
 start();const P=G.pl,I=Input;
 const prep=(x,y)=>{for(const k in I.k)I.k[k]=0;for(const k in I.p)I.p[k]=0;setClasse('sem',true);P.dead=0;P.hp=P.mhp=99999;P.inv=1e9;P.x=x;P.y=y;P.vx=P.vy=0;G.pr=[];G.boss=null;for(let i=0;i<10;i++)update()};
 const mini=id=>G.en.find(e=>e.type==id);
 dizer(MINIS.length==16,'existem 16 mini chefes');
 dizer(new Set(MINIS.map(m=>m.fam)).size==16,'cada um tem uma silhueta própria (16 famílias de desenho)');
 dizer(new Set(MINIS.map(m=>m.n)).size==16&&MINIS.every(m=>!m.n.match(/chef[aã]o/i)),'nomes únicos');
 dizer(MINIS.every(m=>m.atk.length>=4&&m.atk.every(a=>typeof AM[a]=='function')&&new Set(m.atk).size==m.atk.length),'todos têm 3 ataques e um quarto na fúria, todos implementados');
 dizer(new Set(MINIS.map(m=>m.atk.join())).size==16,'combinações de ataques diferentes entre si');
 dizer(MINIS.every(m=>REW[m.rw[0]]),'todo mini chefe dá uma recompensa permanente');
 const porNivel=[0,0,0,0,0];for(const m of MINIS)porNivel[m.l]++;dizer(porNivel.join()=='3,3,4,3,3','distribuídos pelos 5 níveis ('+porNivel.join('/')+')');
 const B=bfsWorld(G.lv,12,FL[2]-1,1);
 for(const m of MINIS){const e=mini(m.id),c=Math.floor(e.x/T);
  const chao=G.lv.solid(c,G.lv.gt[m.l][c]),livre2=!G.lv.solid(c,G.lv.gt[m.l][c]-1)&&!G.lv.solid(c,G.lv.gt[m.l][c]-2);
  dizer(!!e&&chao&&livre2&&e.mini&&!e.boss,m.n+': posicionado em terreno livre (nível '+m.l+', coluna '+c+')');
  dizer(B.at(c,G.lv.gt[m.l][c]-1),m.n+': acessível pelo caminho do jogador')}
 // luta de cada um
 for(const m of MINIS){const e=mini(m.id);prep(e.x-(m.voa?200:140),e.y+e.h-41);for(let i=0;i<20;i++)update();
  dizer(e.on==1&&G.boss===e,m.n+': desperta ao se aproximar');
  let ataques=new Set(),erro=null;
  try{for(const f of[1,2]){e.hp=f==1?e.maxhp*.9:e.maxhp*.3;e.phT=0;for(const a of(f==2?m.atk:m.atk.slice(0,3))){e.ph=f;e.st=1;e.stt=0;e.at=a;e.phT=0;e.hid=0;for(let i=0;i<200;i++){update();if(e.st==0)break}ataques.add(a)}}}catch(er){erro=er.message+' '+(er.stack.split('\\n')[1]||'')}
  dizer(!erro&&ataques.size>=4,m.n+': executa '+ataques.size+' ataques'+(erro?' (erro: '+erro+')':''));
  dizer(e.ph==2,m.n+': enfurece abaixo de 50%');
  const mhp=P.mhp,mmx=P.mmx,rl=P.rl||0,mdm=P.mdm||0,mdr=P.mdr||0,vamp=P.vamp||0,rm=P.rmana||0,rv=P.rvida||0,fl=P.fl||0,mr=P.mr||0;
  e.hp=1;e.phT=0;e.inv2=0;e.hid=0;hurtEnemy(e,99999,0,'phys');
  const mudou=P.mhp!=mhp||P.mmx!=mmx||(P.rl||0)!=rl||(P.mdm||0)!=mdm||(P.mdr||0)!=mdr||(P.vamp||0)!=vamp||(P.rmana||0)!=rm||(P.rvida||0)!=rv||(P.fl||0)!=fl;
  dizer(e.dead&&mudou&&P.mr==mr+1&&G.boss!==e&&G.souls<4,m.n+': derrotado dá a recompensa ('+m.rw[1]+') e nenhuma alma')}
 dizer(P.mr==16,'as 16 recompensas somadas');
 // efeitos das recompensas
 {const p2=G.pl;p2.mdm=0;const a=p2.dm;p2.mdm=.1;dizer(Math.abs(p2.dm/a-1.1)<1e-9,'+10% de dano multiplica o dano');p2.mdm=0}
 {P.nopas=1;P.mdr=.04;P.inv=0;const h0=P.hp;P.hurt(100,1);dizer(h0-P.hp==96,'armadura de -4% funciona ('+(h0-P.hp)+')');P.mdr=0;P.inv=1e9}
 {P.vamp=3;P.hp=P.mhp-10;const e=new Enemy('bat',0,0);e.hp=1;e.x=P.x+30;e.y=P.y;G.en=[e];hurtEnemy(e,99,0,'phys');dizer(P.hp==P.mhp-7,'vampirismo cura 3 por inimigo derrotado');P.vamp=0}
 {P.rvida=.5;P.hp=P.mhp-50;for(let i=0;i<10;i++)update();dizer(P.hp>P.mhp-50,'regeneração de vida');P.rvida=0;P.rmana=1;P.mp=0;for(let i=0;i<10;i++)update();dizer(P.mp>0,'regeneração de mana');P.rmana=0}
 // morrer reinicia o mini chefe
 {const m=MINIS[3];const e=new Enemy(m.id,Math.floor(P.x/T)+3,Math.floor(P.y/T)+1);e.l=m.l;e.m=m;G.en=[e];prep(P.x,P.y);for(let i=0;i<20;i++)update();e.hp=e.maxhp*.3;P.inv=0;P.dead=1;update();dizer(e.on==0&&e.hp==e.maxhp,'ao cair, o mini chefe se recupera')}
 // desenho
 try{for(const m of MINIS){const e=new Enemy(m.id,Math.floor(P.x/T)+3,Math.floor(P.y/T));e.l=m.l;e.m=m;e.draw();e.flash=3;e.draw();e.hid=1;e.draw()}G.en=[];dizer(true,'desenho das 16 silhuetas sem erro')}catch(er){dizer(false,'desenho: '+er.stack.split('\\n').slice(0,3).join('|'))}
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
