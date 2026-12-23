/* Uso: node tools/testar-classes.js
   Testa as 4 classes, habilidades ativas e passivas, variantes de arma, NPC da carga e desbloqueio de classes. */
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
 const pronto=(c)=>{lim();setClasse(c,true);G.en=[];G.pr=[];P.hp=P.mhp=9999;P.mp=P.mmx=100;P.dead=0;P.atk=null;P.dash=0;P.roll=0;P.sld=0;P.slam=0;P.inv=0;P.cast=0;P.hcd=[0,0,0];P.hab=0;P.xcd=0;P.dcd=0;P.noswap=1;P.nopas=1;P.ab.dash=1;P.ab.roll=1;P.ab.air=1;P.ab.spear=1;P.ab.axe=1;P.imp2=0;P.apar=0;P.ctr=0;P.hz=0;P.sis=0;P.kn=null;P.x=14*T;P.y=FL[2]*T-41;P.vx=P.vy=0;P.face=1;for(let i=0;i<20;i++)update()};
 const alvo=(dx,dy)=>{const e=new Enemy('golem',0,0);e.x=P.x+dx;e.y=P.y+40-e.h+(dy||0);e.hp=e.maxhp=9e5;e.armor=0;e.sp=0;e.cd=1e9;e.touch=0;G.en.push(e);return e};
 const usa=(i)=>{P.hab=i;I.k.KeyI=1;I.p.KeyI=1;update();I.k.KeyI=0;I.p.KeyI=0};
 // 1. estrutura das classes
 dizer(CLS_ORD.length==4&&CLS_ORD.every(k=>CLASSES[k]&&HAB[k].a.length==3&&HAB[k].pas),'4 classes, cada uma com 3 habilidades ativas e 1 passiva');
 dizer(G.cls=='sem','a classe inicial é a Sem Classe');
 dizer(unlocked().join()=='sem','só a Sem Classe começa liberada');
 setClasse('sam');dizer(G.cls!='sam','classe bloqueada não pode ser escolhida');
 dizer(unlockClass('sam')&&unlocked().includes('sam')&&!unlockClass('sam'),'desbloquear é salvo e só vale uma vez');setClasse('sam');dizer(G.cls=='sam','classe liberada pode ser escolhida');
 dizer(JSON.parse(localStorage.getItem('fm_unl')).includes('sam'),'desbloqueio gravado no navegador');
 for(const k of ['esp','arc'])unlockClass(k);
 // 2. armas por classe
 for(const[c,v,nome]of[['sam','katana','Katana'],['esp','sword','Espada'],['arc','dagger','Adaga']]){pronto(c);update();dizer(P.v0==v&&WEAPONS[0].n==nome,CLASSES[c].n+' usa '+nome)}
 {const dur={};for(const c of['esp','sam','arc']){pronto(c);P.cls=c;P.v0=CLASSE_ARMA[c];I.p.KeyJ=1;update();dur[c]=P.atk.w.dur;lim()}dizer(dur.arc<dur.sam&&dur.sam<dur.esp,'adaga é mais rápida que a katana, que é mais rápida que a espada ('+dur.arc+'<'+dur.sam+'<'+dur.esp+')')}
 pronto('esp');P.wi=1;update();dizer(P.wi==0,'classes com arma fixa não trocam para lança ou machado');
 pronto('sem');P.v0=null;P.ow=null;aplicaClasse(P);dizer(P.v0=='fist','Sem Classe começa de punhos (soco)');P.ow.sword=1;P.ow.katana=1;P.ow.dagger=1;I.k.Digit1=1;I.p.Digit1=1;update();dizer(P.v0=='sword','Sem Classe alterna a arma do slot 1 (tecla 1)');lim();
 // 3. habilidades
 pronto('sem');P.noswap=0;{const e=alvo(60);usa(0);for(let i=0;i<40;i++)update();dizer(P.hcd[0]>0||P.xcd>0,'Sem Classe 1: troca de arma e golpe combinado');P.noswap=1}
 pronto('sem');{const e=alvo(50),h0=e.hp;usa(1);for(let i=0;i<20;i++)update();dizer(e.hp<h0&&P.hcd[1]>0&&P.mp<100,'Sem Classe 2: redemoinho de armas acerta ('+(h0-e.hp).toFixed(0)+')')}
 pronto('sem');{const d=P.dm;usa(2);dizer(P.imp2>0&&P.dm>d,'Sem Classe 3: Ímpeto aumenta o dano');for(let i=0;i<400;i++)update();dizer(P.imp2==0&&Math.abs(P.dm-d)<1e-9,'Ímpeto termina e devolve o dano')}
 pronto('sam');{const e=alvo(110),h0=e.hp,x0=P.x;usa(0);for(let i=0;i<14;i++)update();dizer(e.hp<h0&&P.x>x0+60,'Samurai 1: corte perfurante avança e acerta')}
 pronto('sam');{const e=alvo(40);usa(1);dizer(P.ctr>0,'Samurai 2: posição de contra-ataque');P.nopas=1;const hp=P.hp,h0=e.hp;P.hurt(50,1);dizer(P.hp==hp&&e.hp<h0,'contra-ataque anula o dano e revida')}
 pronto('sam');{usa(2);dizer(G.pr.some(p=>p.type=='kunai'&&p.tele),'Samurai 3: arremessa kunai de teleporte');for(let i=0;i<80;i++)update();const k=G.pr.find(p=>p.type=='kunai');dizer(!!k&&!!k.stuck,'kunai fica cravado');const x0=P.x;P.hcd[2]=0;usa(2);dizer(Math.abs(P.x-x0)>40,'usar de novo teleporta até o kunai ('+Math.round(P.x-x0)+'px)')}
 pronto('sam');I.k.KeyK=1;I.p.KeyK=1;update();dizer(G.pr.some(p=>p.type=='kunai'&&!p.tele),'Samurai: K arremessa kunai comum');lim();
 pronto('esp');{const e=alvo(40);usa(0);dizer(P.apar>0,'Cavaleiro 1: aparo perfeito ativo');const hp=P.hp;P.hurt(80,1);dizer(P.hp==hp&&(e.stun>0),'aparo anula o golpe e atordoa')}
 pronto('esp');{const e=alvo(110),h0=e.hp;usa(1);for(let i=0;i<16;i++)update();dizer(e.hp<h0,'Cavaleiro 2: investida de escudo acerta')}
 pronto('esp');{const e=alvo(60),h0=e.hp;usa(2);dizer(P.vy<0&&P.sis,'Cavaleiro 3: salta');for(let i=0;i<60;i++)update();dizer(e.hp<h0&&!P.sis,'golpe sísmico causa dano ao aterrissar ('+(h0-e.hp).toFixed(0)+')')}
 pronto('arc');usa(0);dizer(G.pr.filter(p=>p.rain).length>=10,'Arqueiro 1: chuva de flechas ('+G.pr.filter(p=>p.rain).length+' flechas)');
 pronto('arc');usa(1);dizer(G.pr.some(p=>p.pesado&&p.pr>=6),'Arqueiro 2: flecha perfurante atravessa vários');
 pronto('arc');{const x0=P.x;usa(2);for(let i=0;i<10;i++)update();dizer(P.x<x0-10&&G.pr.filter(p=>p.type=='parrow').length>=1,'Arqueiro 3: salta para trás atirando')}
 pronto('arc');I.k.KeyO=1;I.p.KeyO=1;update();dizer(P.hab==1,'tecla O troca a habilidade selecionada');lim();
 pronto('arc');P.mp=0;P.nomana=0;usa(0);dizer(!G.pr.some(p=>p.rain),'sem mana a habilidade não dispara');
 pronto('arc');usa(0);P.mp=100;usa(0);dizer(G.pr.filter(p=>p.rain).length==16,'habilidade em recarga não dispara de novo');
 // 4. passivas
 pronto('esp');P.nopas=0;P.al=0;{const hp=P.hp;P.hurt(100,1);dizer(hp-P.hp==85,'passiva do Cavaleiro: -15% de dano ('+(hp-P.hp)+')')}
 pronto('sem');{const g0=P.gold;P.gain(0,100,0,0);dizer(P.gold-g0==115,'passiva da Sem Classe: +15% de ouro')}
 pronto('sam');{const e=alvo(50);let c=0;const r=Math.random;Math.random=()=>0;const h0=e.hp;hurtEnemy(e,10,0,'phys');Math.random=r;dizer(h0-e.hp==20,'passiva do Samurai: crítico dobra o dano')}
 // 5. NPC e carga bloqueada
 pronto('sem');P.ab.charge=0;P.q={s:0,k:0};npcFala();dizer(P.q.s==1&&!P.ab.charge,'NPC: aceita a missão, carga continua travada');
 npcFala();dizer(!P.ab.charge,'NPC: sem os abates, nada muda');P.q.k=8;npcFala();dizer(P.ab.charge==1&&P.q.s==2,'NPC: com 8 abates ensina a carga do ataque');
 {pronto('sem');P.ab.charge=0;P.q={s:1,k:0};const e=alvo(40);e.hp=e.maxhp=1;hurtEnemy(e,50,0,'phys');dizer(P.q.k==1,'abates de inimigos comuns contam para a missão')}
 {pronto('sem');P.x=27*T-6;P.y=FL[2]*T-41;dizer(!!npcPerto(),'NPC fica perto do início, ao alcance')}
 // 6. golpe final define a classe
 pronto('sem');for(const[v,c]of[['sword','esp'],['katana','sam'],['dagger','arc']]){P.v0=v;dizer(classeDoGolpe(P)==c,'golpe final com '+ARMA_NOME[v]+' libera '+CLASSES[c].n)}
 pronto('sem');{const e=alvo(50);P.v0='katana';hurtEnemy(e,1,0,'phys');dizer(e.lastV=='katana','o inimigo guarda a arma do último golpe')}
 // 7. menu e desenho
 try{show('title');const h=ov.innerHTML;dizer(true,'menu de classes monta sem erro')}catch(e){dizer(false,'menu: '+e.message)}
 try{pronto('sem');render();for(const c of CLS_ORD){setClasse(c,true);G.pl.mp=100;render();hud()}dizer(true,'desenho e HUD de todas as classes')}catch(e){dizer(false,'desenho: '+e.stack.split('\\n').slice(0,3).join('|'))}
 console.log(falhas?'\\n'+falhas+' falha(s)':'\\nTudo certo');process.exitCode=falhas?1:0})();
`);
