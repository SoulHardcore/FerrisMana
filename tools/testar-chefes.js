/* Uso: node tools/testar-chefes.js
   Testa os 4 chefes principais e o chefe final: fases, ataques, arenas, almas, portão, vitória e desbloqueio. */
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
 const lim=()=>{for(const k in I.k)I.k[k]=0;for(const k in I.p)I.p[k]=0};
 const prep=(l,c)=>{lim();setClasse('sem',true);P.dead=0;P.hp=P.mhp=99999;P.mp=P.mmx=100;P.inv=1e9;P.x=c*T;P.y=FL[l]*T-41;P.vx=P.vy=0;G.pr=[];G.boss=null;G.fin=0;abrirArena();for(let i=0;i<30;i++)update()};
 const chefe=t=>G.en.find(e=>e.type==t);
 // 1. estrutura
 dizer(['drake','colosso','worm','boss'].every(t=>ETYPES[t].main)&&ETYPES.soberano.final,'4 chefes principais e 1 chefe final definidos');
 dizer(Object.keys(CHEFE).every(t=>CHEFE[t].lim.length>=2),'todos têm pelo menos 3 fases');
 dizer(CHEFE.soberano.lim.length==3,'o chefe final tem 4 fases');
 dizer(Object.keys(PLAN).every(t=>PLAN[t].every(f=>f.every(a=>typeof A_[t][a]=='function'))),'todo ataque planejado existe');
 // 2. cada chefe: ativa, sela a arena, muda de fase, ataca
 for(const[t,l,c]of[['drake',0,1245],['colosso',1,1235],['worm',3,1250],['boss',4,1285]]){prep(l,c);const e=chefe(t);dizer(!!e&&e.main,CHEFE[t].nome+': existe na arena do nível '+l);
  for(let i=0;i<30;i++)update();dizer(e.on==1&&G.boss===e,CHEFE[t].nome+': a luta começa ao se aproximar');
  dizer(!!G.sel&&G.sel.cel.length>0&&G.lv.m[G.sel.cel[0]]==1,CHEFE[t].nome+': a arena se fecha com paredes');
  let fases=new Set(),proj=0,hz=0;e.hp=e.maxhp;
  for(let f=0;f<3;f++){e.hp=Math.round(e.maxhp*[.9,.6,.3][f]);for(let i=0;i<260;i++){update();fases.add(e.ph);proj=Math.max(proj,G.pr.filter(p=>p.own=='e').length);if(G.pr.some(p=>p.type=='zona'))hz=1}}
  dizer(fases.has(1)&&fases.has(2)&&fases.has(3),CHEFE[t].nome+': passa pelas 3 fases ('+[...fases].join(',')+')');
  dizer(proj>0,CHEFE[t].nome+': dispara projéteis e perigos (máx '+proj+')');
  // cada ataque de cada fase roda sem erro
  let okAt=true;for(let f=0;f<PLAN[t].length;f++)for(const a of PLAN[t][f]){try{e.ph=f+1;e.hp=Math.round(e.maxhp*[.9,.6,.3][Math.min(f,2)]);e.st=1;e.stt=0;e.at=a;e.phT=0;for(let i=0;i<180;i++){update();if(e.st==0)break}}catch(er){okAt=false;console.log('   erro em '+a+': '+er.message)}}
  dizer(okAt,CHEFE[t].nome+': todos os ataques executam');
  // vencer
  const s0=G.souls;e.hp=1;e.phT=0;e.inv2=0;e.hid=0;hurtEnemy(e,99999,0,'phys');dizer(e.dead&&G.souls==s0+1,CHEFE[t].nome+': derrotá-lo dá uma alma');dizer(!G.sel,'arena reabre ao vencer')
  prep(l,c)}
 // 3. morrer reinicia a luta
 // 4. portão e chefe final
 dizer(G.souls==4,'as 4 almas foram coletadas');
 {G.souls=3;prep(2,12);G.lv.m[(FL[2]-1)*MW+7]=5;P.x=7*T-30;P.y=FL[2]*T-41;update();dizer(G.lv.at(7,FL[2]-1)==5,'com 3 almas o portão continua fechado');G.souls=4;P.inv=1e9;update();dizer(G.lv.at(7,FL[2]-1)==0,'com 4 almas o portão abre')}
 {entrarFinal();const e=chefe('soberano');dizer(G.fin&&P.x>1325*T&&!!e,'o portão leva à arena do chefe final');
  for(let i=0;i<20;i++)update();dizer(e.on==1,'chefe final desperta');
  const fs=new Set();let proj=0;for(const q of[.9,.7,.4,.15]){e.hp=Math.round(e.maxhp*q);for(let i=0;i<300;i++){update();fs.add(e.ph);proj=Math.max(proj,G.pr.length)}}
  dizer(fs.has(4),'Soberano chega à 4ª fase ('+[...fs].join(',')+')');dizer(proj>0,'Soberano cria perigos');
  const okA=(()=>{try{for(let f=0;f<PLAN.soberano.length;f++)for(const a of PLAN.soberano[f]){e.ph=f+1;e.hp=e.maxhp*.5;e.st=1;e.stt=0;e.at=a;e.phT=0;for(let i=0;i<220;i++){update();if(e.st==0)break}}return true}catch(er){console.log(er.stack);return false}})();dizer(okA,'todos os ataques do Soberano executam');
  P.v0='katana';P.wi=0;e.phT=0;e.inv2=0;e.hid=0;e.hp=1;hurtEnemy(e,99999,0,'phys');dizer(e.dead&&G.winT>0&&unlocked().includes('sam'),'vencer o Soberano com a katana libera o Samurai e encerra o jogo')}
 {G.winT=0;G.fin=0;const e=new Enemy('soberano',1380,FL[2]-4);G.en=[e];P.v0='sword';P.wi=1;e.phT=0;e.hp=1;hurtEnemy(e,999,0,'phys');dizer(e.dead&&!unlocked().includes('esp'),'golpe final com lança ou machado não libera classe')}
 {const e=new Enemy('soberano',1380,FL[2]-4);G.en=[e];setClasse('esp',true);P.wi=0;e.hp=1;hurtEnemy(e,999,0,'phys');dizer(e.dead,'qualquer classe consegue vencer o chefe final')}
 // 5. morrer durante a luta reinicia
 {G.winT=0;prep(0,1245);const e=new Enemy('drake',1250,FL[0]-12);G.en=[e];e.hp=e.maxhp*.4;for(let i=0;i<30;i++)update();P.inv=0;P.dead=1;update();dizer(e.on==0&&e.hp==e.maxhp&&!G.sel,'ao cair, o chefe se recupera e a arena reabre')}
 // 6. desenho
 try{prep(1,1235);for(let i=0;i<40;i++)update();render();prep(2,1330);entrarFinal();for(let i=0;i<40;i++){update();render()}dizer(true,'desenho dos chefes e do HUD sem erros')}catch(er){dizer(false,'desenho: '+er.stack.split('\\n').slice(0,3).join('|'))}
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
