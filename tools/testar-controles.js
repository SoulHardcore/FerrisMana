/* Uso: node tools/testar-controles.js
   Testa controles só de teclado, mira e dash em 8 direções, escorregar, combos, buffer, cancelamento, telegraph. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){this._h=v},get innerHTML(){return this._h||''},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','sprites','level','entities','fx','player','main','verify','combat','gfx','classes','loja','teclado','habil','chefes','minis','mundo','terreno','registro','pixel'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){let falhas=0;const dizer=(ok,msg)=>{console.log((ok?'OK    ':'FALHA ')+msg);if(!ok)falhas++};
 start();const P=G.pl,I=Input;G.en=[];
 const lim=()=>{for(const k in I.k)I.k[k]=0;for(const k in I.p)I.p[k]=0};
 const pronto=(wi)=>{lim();P.wi=wi||0;P.v0='sword';P.ab.spear=1;P.ab.axe=1;P.ab.dash=1;P.ab.dj=1;P.ab.roll=1;P.ab.air=1;P.hp=P.mhp=9999;P.dead=0;P.atk=null;P.dash=0;P.roll=0;P.sld=0;P.h=40;P.slam=0;P.inv=0;P.dcd=0;P.rcd=0;P.acd=0;P.comboT=0;P.buf=0;P.cast=0;G.pr=[];G.en=[];P.x=14*T;P.y=FL[2]*T-41;P.vx=P.vy=0;for(let i=0;i<20;i++)update()};
 const alvo=(dx,dy)=>{const e=new Enemy('golem',0,0);e.x=P.x+dx;e.y=P.y+40-e.h+(dy||0);e.hp=e.maxhp=5000;e.armor=0;e.sp=0;e.cd=1e9;e.touch=0;G.en=[e];return e};
 const tecla=(c,n)=>{I.k[c]=1;I.p[c]=1;for(let i=0;i<8;i++){update();if(!I.p[c])break}I.p[c]=0;if(n)for(let i=1;i<n;i++)update()};
 // 1. sem mouse
 I.mouse=1;dizer(I.mouse==0,'mouse não é mais lido (Input.mouse sempre 0)');
 dizer(BIND.attack.join()=='KeyJ'&&BIND.dash.join()=='KeyL'&&BIND.classe.join()=='KeyI'&&BIND.magic.join()=='KeyU'&&BIND.interact.join()=='KeyE'&&BIND.jump.join()=='Space'&&BIND.run.includes('ShiftLeft'),'teclas padrão conforme a especificação');
 dizer(!Object.values(BIND).some(a=>a.some(c=>/^Control|^m[0-9]/.test(c))),'nenhuma ação usa Ctrl ou botão do mouse por padrão');
 // 2. mira em 8 direções
 pronto();I.k.ArrowRight=1;I.k.ArrowUp=1;update();dizer(Math.abs(P.an+Math.PI/4)<.01,'mira para cima+direita = 45 graus ('+P.an.toFixed(2)+')');
 lim();I.k.ArrowLeft=1;update();dizer(Math.abs(Math.abs(P.an)-Math.PI)<.01,'mira para a esquerda');
 lim();P.onG=1;I.k.ArrowDown=1;I.k.ArrowRight=1;update();dizer(Math.abs(P.an)<.01,'no chão a mira ignora o componente para baixo');
 // 3. dash em 8 direções
 pronto();P.y-=100;for(let i=0;i<3;i++)update();const y0=P.y;I.k.ArrowRight=1;I.k.ArrowUp=1;tecla('KeyL',1);for(let i=0;i<4;i++)update();dizer(P.dash>0||P.dcd>0,'L faz dash');dizer(P.y<y0-8,'dash diagonal sobe (y '+y0.toFixed(0)+' -> '+P.y.toFixed(0)+')');
 // 4. rolar e escorregar
 pronto();tecla('ArrowDown');update();tecla('ArrowDown');dizer(P.roll>0&&P.sld==0,'↓↓ rola');
 pronto();I.k.ShiftLeft=1;I.k.ArrowRight=1;for(let i=0;i<10;i++)update();I.k.ArrowDown=1;I.p.ArrowDown=1;update();I.p.ArrowDown=0;update();I.k.ArrowDown=0;tecla('ArrowDown');
 dizer(P.sld>0&&P.h==20&&P.inv>0,'correr + rolar = escorregar (hitbox baixa, invulnerável)');
 const xs=P.x;for(let i=0;i<10;i++)update();dizer(P.x-xs>25,'escorregar mantém o impulso ('+(P.x-xs).toFixed(0)+'px)');
 // passa sob vão baixo (1 bloco) e levanta depois
 pronto();const col=Math.floor(P.x/T)+6,rr=FL[2]-1;const L=G.lv;const salvo=[];for(let c=col;c<col+3;c++){salvo.push([c,rr-1,L.at(c,rr-1)]);L.m[(rr-1)*MW+c]=1}
 I.k.ShiftLeft=1;I.k.ArrowRight=1;for(let i=0;i<8;i++)update();tecla('ArrowDown');update();tecla('ArrowDown');
 let passou=false;for(let i=0;i<60;i++){update();if(P.x>(col+3)*T)passou=true}
 dizer(passou,'escorregar passa por vão de 1 bloco de altura');
 for(const[c,r,v]of salvo)L.m[r*MW+c]=v;for(let i=0;i<60;i++)update();dizer(P.h==40||P.sld==0,'volta a ficar de pé');lim();
 // 5. combo de 3 golpes por arma
 for(const w of[0,1,2]){pronto(w);const e=alvo(w==1?60:50);let n=0;const dm=[];
  for(let k=0;k<3;k++){e.x=P.x+(w==1?60:50);e.vx=0;const h0=e.hp;tecla('KeyJ');for(let i=0;i<40&&P.atk;i++)update();dm.push(h0-e.hp);if(k<2)for(let i=0;i<2;i++)update()}
  dizer(dm.every(d=>d>0)&&dm[2]>dm[0],['Espada','Lança','Machado'][w]+': combo de 3 golpes, o terceiro é o mais forte ('+dm.map(d=>d.toFixed(0)).join('/')+')')}
 // 6. buffer: J apertado no fim do golpe encadeia sem perder o comando
 pronto();alvo(50);tecla('KeyJ');for(let i=0;i<9;i++)update();dizer(!!P.atk,'ainda no golpe 1');I.p.KeyJ=1;update();I.p.KeyJ=0;const c1=P.combo;for(let i=0;i<20;i++)update();dizer(P.combo==1||c1==1,'comando antecipado vira o 2º golpe (buffer)');
 // 7. cancelar o fim do golpe com rolar / dash
 pronto();alvo(50);tecla('KeyJ');for(let i=0;i<4;i++)update();for(let i=0;i<30&&!(P.atk&&P.atk.done);i++)update();tecla('KeyL');dizer(P.dash>0&&!P.atk,'dash cancela o fim do golpe');
 pronto();alvo(50);tecla('KeyJ');for(let i=0;i<30&&!(P.atk&&P.atk.done);i++)update();tecla('ArrowDown');update();tecla('ArrowDown');dizer(P.roll>0&&!P.atk,'rolar cancela o fim do golpe');
 // 8. ataques em movimento
 for(const w of[0,1,2]){pronto(w);const e=alvo(60);I.k.ShiftLeft=1;I.k.ArrowRight=1;for(let i=0;i<14;i++)update();const h0=e.hp;tecla('KeyJ');for(let i=0;i<30;i++)update();dizer(e.hp<h0||e.dead,['Espada','Lança','Machado'][w]+': ataque correndo acerta')}
 for(const w of[0,1,2]){pronto(w);const e=alvo(130);I.k.ShiftLeft=1;I.k.ArrowRight=1;for(let i=0;i<8;i++)update();tecla('ArrowDown');update();tecla('ArrowDown');const h0=e.hp;const ok=P.sld>0;tecla('KeyJ');for(let i=0;i<30;i++)update();dizer(ok&&(e.hp<h0),['Espada','Lança','Machado'][w]+': ataque escorregando acerta')}
 for(const w of[0,1,2]){pronto(w);const e=alvo(110);I.k.ArrowRight=1;tecla('KeyL');update();const h0=e.hp;tecla('KeyJ');for(let i=0;i<30;i++)update();dizer(e.hp<h0,['Espada','Lança','Machado'][w]+': ataque durante o dash acerta')}
 // 9. impacto
 pronto();alvo(50);G.hs=0;tecla('KeyJ');let hs=0,sh=0;for(let i=0;i<20;i++){update();hs=Math.max(hs,G.hs)}dizer(hs>=2,'hit pause ao acertar ('+hs+')');
 // 10. carga bloqueada
 pronto();P.ab.charge=0;I.k.KeyJ=1;I.p.KeyJ=1;for(let i=0;i<200;i++){update();I.p.KeyJ=0}dizer(P.chg==0,'carga do ataque começa travada (sem a habilidade do NPC)');
 lim();pronto();P.ab.charge=1;I.k.KeyJ=1;I.p.KeyJ=1;for(let i=0;i<60;i++){update();I.p.KeyJ=0}dizer(P.chg>0,'com a habilidade liberada a carga funciona');lim();
 // 11. telegraph
 for(const t of['archer','imp']){pronto();const e=new Enemy(t,0,0);e.x=P.x+200;e.y=P.y+40-e.h;e.cd=0;e.hp=e.maxhp=999;G.en=[e];let n0=G.pr.length,primeiro=-1;for(let i=0;i<80;i++){update();if(primeiro<0&&G.pr.some(p=>p.own=='e'))primeiro=i}
  dizer(primeiro>=18,t+': avisa por ~24 quadros antes de atirar (1º tiro no quadro '+primeiro+')')}
 /* habilidades conquistadas: rolar (NPC Kaori) e ataques no ar (Dragão das Alturas) */
 {pronto();P.ab.roll=0;P.ab.air=0;P.gold=0;lim();tecla('ControlLeft');for(const k of BIND.roll)tecla(k);for(let i=0;i<3;i++)update();dizer(!(P.roll>0),'sem aprender, rolar não funciona');
  P.x=34*T;P.y=FL[2]*T-41;update();const n=npcPerto();dizer(!!n&&n.k=='K','Mestra Kaori existe perto do início');
  P.gold=50;npcFala();dizer(!P.ab.roll&&P.gold==50,'sem ouro suficiente, Kaori não ensina');P.gold=150;npcFala();dizer(P.ab.roll==1&&P.gold==50,'Kaori ensina a rolar por 100 de ouro');
  pronto();P.ab.air=0;P.onG=0;P.atk=null;P.acd=0;P.aspin=0;P.attack();dizer(!(P.aspin>0),'sem o chefe, não há giro no ar');
  const dr=new Enemy('drake',0,0);dr.hp=1;dr.maxhp=1;G.en=[dr];hurtEnemy(dr,999,0,'phys');dizer(P.ab.air==1,'derrotar o Dragão das Alturas ensina os ataques no ar')}
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
