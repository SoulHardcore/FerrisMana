/* Uso: node tools/testar-economia.js
   Confere a economia: oferta de ouro do mundo contra os preços, compras, níveis máximos e efeitos dos atributos. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){this._h=v},get innerHTML(){return this._h||''},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','sprites','level','entities','fx','player','main','verify','combat','gfx','classes','loja','teclado','habil','chefes','minis','mundo','terreno','registro','pixel'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){let falhas=0;const dizer=(ok,msg)=>{console.log((ok?'OK    ':'FALHA ')+msg);if(!ok)falhas++};
 start();const P=G.pl;
 const ouroInim=G.en.reduce((s,e)=>s+e.gold,0),ouroBaus=G.lv.chests.reduce((s,o)=>s+ouroBau(o),0),oferta=ouroInim+ouroBaus,custo=custoTotal();
 console.log('      ouro: inimigos '+ouroInim+' + baús '+ouroBaus+' = '+oferta+' | tudo na loja custa '+custo+' | razão '+(custo/oferta).toFixed(2));
 dizer(custo/oferta>=.7&&custo/oferta<=1.1,'preços equilibrados com o ouro do mundo (custo total entre 70% e 110% da oferta)');
 for(const[k,a]of Object.entries(CUSTO))dizer(a.every((v,i)=>i==0||v>a[i-1]),'preços de '+k+' crescem a cada nível ('+a.join(', ')+')');
 dizer(Math.min(...Object.values(CUSTO).map(a=>a[0]))<=170,'a primeira melhoria é acessível cedo (a partir de '+Math.min(...Object.values(CUSTO).map(a=>a[0]))+' de ouro)');
 dizer(ouroBau({y:FL[2]*T,rico:0})==100&&ouroBau({y:FL[2]*T,rico:1})==150,'baú da Terra paga 100 e o baú raro paga 150');
 // compras
 P.gold=0;const F={k:'F'},M={k:'M'},Hh={k:'H'};
 dizer(!comprar(F,'afiar')&&P.wl==0,'sem ouro suficiente não compra');
 P.gold=CUSTO.afiar[0];dizer(comprar(F,'afiar')&&P.wl==1&&P.gold==0,'compra desconta o preço e sobe o nível');
 P.gold=1e6;for(let i=0;i<10;i++)comprar(F,'afiar');dizer(P.wl==6,'afiar para no nível máximo (6)');
 for(let i=0;i<5;i++)comprar(F,'armadura');dizer(P.al==3,'armadura para no nível 3');
 P.cls='esp';comprar(F,'escudo');dizer(P.sl==1,'item de classe do escudo');P.cls='arc';comprar(F,'corda');dizer(P.cb==1,'item de classe do arqueiro');
 P.mmx=100;P.ml=0;comprar(M,'cristal');dizer(P.mmx==120&&P.ml==1,'cristal de mana aumenta a mana máxima em 20');
 P.mp=10;comprar(M,'pocao');dizer(P.mp==P.mmx,'poção de mana restaura a mana');const g0=P.gold;comprar(M,'pocao');dizer(P.gold==g0,'poção de mana não é vendida com mana cheia');
 P.mhp=100;P.hp=20;const c1=LOJA.H.itens(P).find(i=>i.id=='curar').custo;P.hp=60;const c2=LOJA.H.itens(P).find(i=>i.id=='curar').custo;dizer(c1>c2&&c1<=70,'curar custa mais quanto maior o dano ('+c1+' contra '+c2+')');
 P.hp=60;comprar(Hh,'curar');dizer(P.hp==P.mhp,'curar restaura a vida');comprar(Hh,'coracao');dizer(P.mhp==120&&P.hp==120,'coração robusto +20 de vida máxima');
 // efeitos
 P.fl=0;P.gold=0;P.gain(0,100,0,0);dizer(P.gold==100,'sem amuleto o ouro é normal');P.fl=3;P.gold=0;P.gain(0,100,0,0);dizer(P.gold==130,'amuleto nível 3: +30% de ouro');
 P.cls='sem';P.al=0;P.hp=P.mhp=9999;P.inv=0;P.hurt(100,1);const d0=9999-P.hp;P.al=3;P.hp=9999;P.inv=0;P.hurt(100,1);const d3=9999-P.hp;dizer(d0==100&&d3==79,'armadura nível 3 reduz o dano de 100 para '+d3);
 P.rl=0;P.dcd=75;P.update();const a0=P.dcd;P.rl=3;P.dcd=75;P.update();dizer(P.dcd<a0-.4,'pergaminho de recarga acelera a recarga do dash ('+a0.toFixed(1)+' contra '+P.dcd.toFixed(1)+')');
 // interface
 P.gold=345;P.cls='esp';const html=lojaHtml(F);dizer(html.includes('345')&&html.includes('Ferreiro')&&html.includes('Afiar lâminas')&&html.includes('ouro')&&html.includes('retorno'),'a loja mostra saldo, itens, preços e o aviso do ponto de retorno');
 const sp0=P.sp;openShop({k:'H',c:55,r:FL[4],l:4});dizer(G.st=='shop'&&P.sp.x==55*T+8,'abrir a loja salva o ponto de retorno');
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
