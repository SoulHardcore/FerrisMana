/* Uso: node tools/testar-graficos.js
   Renderiza o jogo em todos os biomas e estados (dash, rolamento, cargas, chefões, HUD) para pegar erros de desenho. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){this._h=v},get innerHTML(){return this._h||''},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','sprites','level','entities','fx','player','main','verify','combat','gfx','classes','loja','teclado','habil','chefes','minis','mundo','terreno','registro','pixel'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){let falhas=0;const dizer=(ok,msg)=>{console.log((ok?'OK    ':'FALHA ')+msg);if(!ok)falhas++};
 start();const P=G.pl,L=G.lv;P.hp=P.mhp=9999;P.ab.spear=1;P.ab.axe=1;P.ab.dash=1;P.ab.fire=1;P.ab.ice=1;
 const quadros=(n)=>{for(let i=0;i<n;i++){update();render()}};
 // todos os biomas
 for(let l=0;l<5;l++){P.x=300*T;P.y=L.gt[l][300]*T-41;P.vx=P.vy=0;G.cam.x=P.x-480;G.cam.y=P.y-300;try{quadros(90);dizer(true,'bioma '+ZN[l]+' renderiza ('+G.en.filter(e=>Math.abs(e.x-P.x)<900).length+' inimigos por perto)')}catch(e){dizer(false,'bioma '+l+': '+e.message)}}
 // castelos, altares, lojas e baús à vista
 try{start();const Q=G.pl;Q.hp=Q.mhp=9999;for(const[nome,c,l]of[['castelo',100,2],['altar de cura',250,2],['loja',20,2],['altar do pulo duplo',500,4],['altar do machado',800,0],['bau',L.chests[0].x/T|0,0]]){const gl=G.lv;Q.x=c*T;Q.y=gl.gt[l][c]*T-41;G.cam.x=Q.x-480;G.cam.y=Q.y-300;for(let i=0;i<20;i++){update();render()}}dizer(true,'castelos, altares, lojas e baús à vista')}catch(e){dizer(false,'poi: '+e.stack.split('\\n').slice(0,3).join(' | '))}
 // classes, escudo, arco, lojas e menu
 try{start();const Q=G.pl;Q.hp=Q.mhp=9999;Q.gold=500;G.en=[];for(const cl_ of['esp','arc']){Q.cls=cl_;for(const est of[{wi:0,shield:0,kchg:0},{wi:0,shield:1,shT:5},{wi:0,shield:1,shT:30},{wi:0,shield:0,kchg:40},{wi:0,kchg:80}]){Object.assign(Q,est);render()}}
  for(const k of['F','M','H'])for(const cl_ of['esp','arc']){Q.cls=cl_;const html=lojaHtml({k});if(!html.includes('ouro')||!html.includes('lj-item'))throw new Error('loja '+k+' sem conteúdo')}
  Q.cls='esp';show('title');if(!ov.innerHTML.includes('Escolha sua classe')||!ov.innerHTML.includes('Arqueiro'))throw new Error('menu de classe ausente');
  show('pause');openShop({k:'F',c:20,r:FL[2],l:2});if(!ov.innerHTML.includes('Ferreiro'))throw new Error('loja não abriu');
  dizer(true,'classes (escudo e arco), as três lojas e o menu de classe')}catch(e){dizer(false,'classes/lojas: '+e.stack.split('\\n').slice(0,3).join(' | '))}
 // cada tipo de inimigo desenhado de perto, normal, atingido, atordoado, queimando
 try{for(const tp of Object.keys(ETYPES)){const e=new Enemy(tp,300,100);e.hp=e.maxhp=100;e.hid=0;e.fy=e.y+e.h;P.x=e.x-120;P.y=e.y;G.en=[e];G.cam.x=e.x-480;G.cam.y=e.y-300;
   for(const est of[{},{flash:5},{stun:20},{burn:50},{slow:50},{hp:40}]){Object.assign(e,est);render()}}dizer(true,'todos os tipos de inimigo ('+Object.keys(ETYPES).length+') em todos os estados')}catch(e){dizer(false,'inimigos: '+e.stack.split('\\n').slice(0,3).join(' | '))}
 // estados do personagem
 try{start();const Q=G.pl;Q.ab.spear=1;Q.ab.axe=1;Q.ab.dash=1;Q.hp=Q.mhp=9999;G.en=[];for(const est of[{dash:5,da:0},{roll:10},{slam:1},{aspin:8},{aarc:8},{chg:100},{chg:300,wi:2},{hurtT:20},{hp:10}]){Object.assign(Q,est);render()}dizer(true,'estados do personagem (dash, rolamento, mergulho, giros, carga, dano e vida baixa)')}catch(e){dizer(false,'personagem: '+e.message)}
 // chefões, mensagens e dicas
 try{start();G.boss=G.en.find(e=>e.boss);G.msg={t:100,a:'Teste',b:'Mensagem'};G.tip='Dica';G.tipT=50;G.near=SHOPS[0];render();G.boss=null;dizer(true,'HUD com chefão, mensagem, dica e loja')}catch(e){dizer(false,'hud: '+e.message)}
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
