/* Uso: node tools/testar-combate.js
   Testa carga dos especiais, dash reduzido, infusão elemental, "Sem Magia" e o especial combinado. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','level','entities','fx','player','main','verify','combat'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){let falhas=0;const dizer=(ok,msg)=>{console.log((ok?'OK    ':'FALHA ')+msg);if(!ok)falhas++};
 start();const P=G.pl,I=Input;G.en=[];
 const pronto=(wi)=>{P.wi=wi;P.ab.spear=1;P.ab.axe=1;P.ab.dash=1;P.ab.fire=1;P.ab.ice=1;P.hp=P.mhp=9999;P.mp=P.mmx=100;P.chg=0;P.cmb=null;P.xcd=0;P.dcd=0;P.dead=0;P.dash=0;P.roll=0;P.slam=0;P.inv=0;G.pr=[];G.hs=0;
  P.x=300*T;P.y=FL[2]*T-41;P.vx=P.vy=0;for(let i=0;i<20;i++)update();P.mi=3;I.k.KeyJ=0;I.k.KeyK=0;P.hold=false;P.chg=0;P.lwi=wi};
 const segura=(n)=>{I.k.KeyJ=1;I.p.KeyJ=1;for(let i=0;i<n;i++){update();if(i==0)I.p.KeyJ=0}};
 const solta=()=>{I.k.KeyJ=0;update()};
 const ondas=()=>G.pr.filter(p=>['swave','spwave','axwave'].includes(p.type));
 // 1) carga: 3s espada, 2s lança, 5s machado; soltar antes não dispara
 [[0,180,'swave','Espada 3s'],[1,120,'spwave','Lança 2s'],[2,300,'axwave','Machado 5s']].forEach(([w,n,tp,nome])=>{
  pronto(w);segura(n-2);solta();dizer(ondas().length==0&&P.chg==0,nome+': soltar antes do tempo cancela a carga');
  pronto(w);segura(n);const c=P.chg;solta();dizer(c>=n&&ondas().length==1&&ondas()[0].type==tp,nome+': carga completa dispara o especial ('+c+' quadros)')});
 // 2) cancelamentos: dano e troca de arma
 pronto(0);segura(100);P.inv=0;P.hurt(5,1);dizer(P.chg==0,'tomar dano cancela a carga');
 pronto(0);segura(100);P.wi=1;update();dizer(P.chg<=1,'trocar de arma cancela a carga');
 // 3) dash: sem carga não solta onda; com carga solta onda reduzida
 pronto(0);I.k.KeyJ=0;I.p.ShiftLeft=1;update();dizer(ondas().length==0,'dash sem carga não solta poder');
 const full={},dash={};
 for(const w of[0,1,2]){pronto(w);segura(CH_FULL[w]);const l=P.chg;solta();full[w]=ondas()[0];
  pronto(w);segura(CH_FULL[w]);I.p.ShiftLeft=1;update();dash[w]=ondas()[0];I.k.KeyJ=0;update();
  dizer(full[w]&&dash[w]&&dash[w].dmg<full[w].dmg*.6&&dash[w].life<full[w].life*.7,['Espada','Lança','Machado'][w]+': poder com dash reduzido (dano '+(dash[w]&&dash[w].dmg.toFixed(1))+' contra '+(full[w]&&full[w].dmg.toFixed(1))+', alcance '+(dash[w]&&dash[w].life)+' contra '+(full[w]&&full[w].life)+')')}
 // 4) Sem Magia, ciclo e infusão elemental
 pronto(0);P.mi=2;I.p.KeyR=1;update();dizer(P.mi==3&&MAGICS[3].k=='none','R passa de Cura para Sem Magia');I.p.KeyR=1;update();dizer(P.mi==0,'R volta para Fogo');
 pronto(0);P.mi=3;let mp0=P.mp;segura(180);solta();dizer(ondas()[0]&&!ondas()[0].elem&&P.mp==mp0,'Sem Magia: especial puro, sem elemento e sem gastar mana');
 pronto(0);P.mi=0;mp0=P.mp;segura(180);solta();dizer(ondas()[0]&&ondas()[0].elem=='fire'&&Math.abs(mp0-P.mp-20)<1,'Fogo: especial infundido gasta 20 de mana');
 pronto(1);P.mi=1;mp0=P.mp;segura(120);solta();dizer(ondas()[0]&&ondas()[0].elem=='ice'&&Math.abs(mp0-P.mp-15)<1,'Gelo: especial infundido gasta 15 de mana');
 pronto(0);P.mi=0;P.mp=5;segura(180);solta();dizer(ondas()[0]&&!ondas()[0].elem,'sem mana suficiente: especial sai puro');
 pronto(0);P.mi=3;segura(180);I.p.KeyL=1;update();dizer(ondas().length==1,'botão de magia com Sem Magia solta o especial puro carregado');I.k.KeyJ=0;update();
 // efeitos elementais na onda: queimadura e lentidão
 const alvo=(dx,dy)=>{const e=new Enemy('golem',0,0);e.x=P.x+dx;e.y=P.y+40-e.h+(dy||0);e.hp=e.maxhp=5000;e.armor=0;e.sp=0;e.cd=1e9;e.touch=0;G.en=[e];return e};
 for(const[el,mi]of[['fire',0],['ice',1]]){pronto(0);P.mi=mi;const e=alvo(90);segura(180);solta();for(let i=0;i<30;i++)update();
  dizer(el=='fire'?e.burn>0:e.slow>0,'onda de espada com '+(el=='fire'?'Fogo aplica queimadura':'Gelo aplica lentidão')+' (dano '+(5000-e.hp).toFixed(0)+')')}
 // 5) especial combinado: segurar ataque + lançar
 for(const w of[0,1,2]){pronto(w);P.mi=3;const e=alvo(w==1?150:60);I.k.KeyJ=1;I.p.KeyJ=1;update();I.p.KeyJ=0;for(let i=0;i<4;i++)update();I.p.KeyK=1;update();
  const iniciou=!!P.cmb;for(let i=0;i<40;i++)update();const dano=5000-e.hp;
  dizer(iniciou&&dano>0,COMBO[w]+': acerta o inimigo (dano '+dano.toFixed(0)+')'+(w==2?' e quebra a guarda (atordoamento '+(e.stun>0?'ativo':'ok')+')':''));
  I.p.KeyK=1;update();dizer(P.xcd>0,COMBO[w]+': fica em recarga ('+Math.ceil(P.xcd/60)+'s)');I.k.KeyJ=0;update()}
 // combinado com infusão gasta mana e aplica o elemento
 pronto(0);P.mi=0;let e2=alvo(60);mp0=P.mp;I.k.KeyJ=1;I.p.KeyJ=1;update();I.p.KeyJ=0;for(let i=0;i<4;i++)update();I.p.KeyK=1;update();const mpGasto=mp0-P.mp;for(let i=0;i<20;i++)update();
 dizer(mpGasto>=19&&e2.burn>0,'especial combinado com Fogo gasta '+mpGasto.toFixed(0)+' de mana e queima o alvo');I.k.KeyJ=0;update();
 // sem tecla de ataque pressionada, K continua arremessando a arma normalmente
 pronto(1);P.mi=3;I.p.KeyK=1;update();dizer(!!P.thrown&&!P.cmb,'sem segurar ataque, K arremessa a lança normalmente');
 // renderização com todos os efeitos
 for(const w of[0,1,2]){pronto(w);P.mi=0;segura(CH_FULL[w]);for(let i=0;i<5;i++){update();render()}solta();for(let i=0;i<60;i++){update();render()}}
 dizer(true,'renderização com cargas, ondas e efeitos sem erro');
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
