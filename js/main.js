'use strict';
const C=document.getElementById('c'),g=C.getContext('2d'),ov=document.getElementById('ov');
function keyName(c){const m={ControlLeft:'Ctrl esq.',ControlRight:'Ctrl dir.',ShiftLeft:'Shift esq.',ShiftRight:'Shift dir.',Space:'Espaço',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',m0:'Mouse esq.',m1:'Mouse dir.',m2:'Mouse meio',AltLeft:'Alt esq.',AltRight:'Alt dir.'};return m[c]||c.replace(/^Key/,'').replace(/^Digit/,'')}
function keysHtml(){const f=k=>BIND[k].map(keyName).join(' / ')||'—';
 return '<div class="k"><b>'+f('left')+' · '+f('right')+'</b><span>Mover</span><b>'+f('jump')+'</b><span>Pulo e pulo duplo</span><b>'+f('run')+'</b><span>Correr (segure)</span><b>'+f('down')+' 2x</b><span>Rolar; atacar rolando = Giro, atacar logo após = Corte Ascendente</span><b>'+f('dash')+'</b><span>Dash na direção do mouse (recarga no HUD)</span><b>Mouse</b><span>Mira todos os ataques</span><b>'+f('attack')+'</b><span>Ataque básico (espada: combo de 3)</span><b>'+f('skill')+'</b><span>Arremessar lança ou machado</span><b>'+f('magic')+'</b><span>Usar magia</span><b>'+f('heal')+'</b><span>Curar (atalho)</span><b>'+f('w1')+' '+f('w2')+' '+f('w3')+' / '+f('weapon')+'</b><span>Espada, lança, machado</span><b>'+f('mnext')+'</b><span>Trocar magia</span><b>'+f('down')+'</b><span>Falar com lojas</span><b>'+f('teleport')+'</b><span>Voltar ao último ponto salvo</span><b>P ou Esc</b><span>Pausar</span></div>'}
let capT=null,back='title';
function saveBind(){try{localStorage.setItem('fm_bind',JSON.stringify(BIND))}catch(e){}}
function setKey(a,code){for(const o in BIND)BIND[o]=BIND[o].filter(x=>x!=code);BIND[a]=[code,...BIND[a].filter(x=>/^m[0-9]$/.test(x))];saveBind()}
function showKeys(from){back=from;G.st='keys';ov.style.display='flex';
 let h='<h2>Controles</h2><p>Clique em uma ação e aperte a nova tecla. Esc cancela.</p><div class="kb">';
 for(const k in BIND_NM)h+='<button data-k="'+k+'"'+(capT==k?' class="on"':'')+'><span>'+BIND_NM[k]+'</span><b>'+(capT==k?'aperte uma tecla...':(BIND[k].map(keyName).join(' / ')||'—'))+'</b></button>';
 h+='</div><p class="hint">Rolar: aperte ↓ duas vezes rápido (ou defina uma tecla em "Rolar"). Atenção: Ctrl+W fecha a aba do navegador, então prefira outra tecla para correr se usar W para pular.</p><button id="rs">Restaurar padrão</button><button id="bk">Voltar</button>';
 ov.innerHTML=h;
 ov.querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>{capT=b.dataset.k;showKeys(back)});
 document.getElementById('rs').onclick=()=>{BIND=JSON.parse(JSON.stringify(BIND_DEF));saveBind();capT=null;showKeys(back)};
 document.getElementById('bk').onclick=()=>{capT=null;show(back)}}
const SC=[1.3,1.15,1,1.3,1.6];
const NM={F:'Ferreiro',M:'Mago',H:'Curandeiro'};
const ITEMS={F:[['Afiar lâminas (+15% de dano)',p=>40+p.wl*45,p=>p.wl++,p=>p.wl<6]],
 M:[['Cristal de mana (+20 MP máx.)',p=>50+p.ml*50,p=>{p.ml++;p.mmx+=20},p=>p.ml<5],['Poção de mana',()=>15,p=>p.mp=p.mmx,p=>p.mp<p.mmx]],
 H:[['Restaurar toda a vida',()=>20,p=>p.hp=p.mhp,p=>p.hp<p.mhp],['Coração (+20 HP máx.)',p=>60+p.hl*60,p=>{p.hl++;p.mhp+=20;p.hp+=20},p=>p.hl<5]]};

/* ---------- Início e fluxo ---------- */
function newGame(){G.lv=new Level();G.pl=new Player();G.pr=[];G.pa=[];G.ft=[];G.boss=null;G.winT=0;G.souls=0;G.zone=2;G.banner=120;G.cam.x=0;G.cam.y=SURF*T-VH+100;
 const en=[],L=G.lv,TY=[['bat','mage','archer','bat'],['boar','archer','boar','mage','sword'],['sword','archer','sword','boar','golem'],['bat','golem','mage','bat','sword'],['imp','golem','imp','bat','mage']];
 for(let l=0;l<5;l++)for(let c0=24+l*2;c0<MW-8;c0+=12){const c=c0+((c0*7+l*3)%6);
  if(sh(l,c)||[...ALT,...SHOPS].some(k=>k.l==l&&Math.abs(c-k.c)<5)||(l==2&&(c<30||CASTLES.some(x=>c>x-3&&c<x+9)))||((l==0||l>=3)&&c>1195)||(l!=2&&c>=63&&(c-63)%11<3))continue;
  const q=TY[l];en.push(new Enemy(q[(c*7+(c>>2))%q.length],c,L.gt[l][c]-1))}
 en.push(new Enemy('drake',1250,FL[0]-12),new Enemy('worm',1260,FL[3]-1),new Enemy('boss',1300,FL[4]-1));
 en.forEach(e=>{const f=(e.boss?1.2:SC[zoneY(e.y)])*(e.boss||e.mini?1:1+e.x/(MW*T)*.9);e.hp=e.maxhp=Math.round(e.hp*f);e.xp=Math.round(e.xp*f);e.gold=Math.round(e.gold*f)});G.en=en}
function show(k){G.st=k;ov.style.display='flex';let h;
 if(k=='title')h='<h1>FerrisMana</h1><p>Ache o Pulo Duplo no Inferno para subir às montanhas e nuvens. Derrote os 3 chefões e leve as almas ao portão do início.</p>'+keysHtml()+'<p>Você começa só com a espada. Ache os altares, junte ouro e compre melhorias nas lojas.</p><button id="b">Jogar</button><button id="kc">Controles</button>';
 else if(k=='pause')h='<h2>Pausado</h2>'+keysHtml()+'<button id="b">Continuar</button><button id="kc">Controles</button>';
 else h='<h1>Vitória!</h1><p>As três almas abriram o portão e a forja volta a arder.</p><button id="b">Jogar de novo</button>';
 ov.innerHTML=h;const b=document.getElementById('b');b.onclick=k=='pause'?resume:start;const kc=document.getElementById('kc');if(kc)kc.onclick=()=>showKeys(k);b.focus()}
function start(){newGame();ov.style.display='none';G.st='play';Input.clear()}
function resume(){ov.style.display='none';G.st='play'}
function respawn(){const P=G.pl;P.hp=P.mhp;P.dead=0;P.x=P.sp.x;P.y=P.sp.y;P.vx=P.vy=0;P.inv=90;P.atk=null;P.thrown=null;P.gold=Math.floor(P.gold*.9);G.pr=[];resume()}
function learn(k){const P=G.pl;P.ab[k]=1;const i=['fire','ice','heal'].indexOf(k),w=WK.indexOf(k);if(i>=0)P.mi=i;if(w>=0)P.wi=w;
 G.msg={t:260,a:'Nova habilidade: '+ABIL[k][0],b:ABIL[k][1]};P.sp={x:P.x,y:P.y};shake(8);burst(P.x+11,P.y+20,50,['#ffe27a','#fff','#7dff9a'],6,60,6,0)}
function openShop(s){const P=G.pl;G.st='shop';P.sp={x:s.c*T+8,y:(s.r-2)*T};ov.style.display='flex';const it=ITEMS[s.k];
 ov.innerHTML='<h2>'+NM[s.k]+'</h2><p>Ouro: '+P.gold+' · Ponto de retorno salvo aqui</p>'+it.map((o,i)=>'<button data-i="'+i+'"'+(o[3](P)&&P.gold>=o[1](P)?'':' disabled')+'>'+o[0]+' — '+(o[3](P)?o[1](P)+' ouro':'máximo')+'</button>').join('')+'<button id="b">Sair</button>';
 ov.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>{const o=it[b.dataset.i];if(P.gold>=o[1](P)&&o[3](P)){P.gold-=o[1](P);o[2](P);openShop(s)}});
 document.getElementById('b').onclick=resume}
function poi(){const P=G.pl,px=P.x+11,fy=P.y+40;G.near=null;
 for(const s of SHOPS)if(Math.abs(fy-s.r*T)<70&&Math.abs(px-(s.c*T+28))<50)G.near=s;
 for(const a of ALT)if(!P.ab[a.k]&&Math.abs(fy-a.r*T)<70&&Math.abs(px-(a.c*T+16))<30)learn(a.k);
 for(const o of G.lv.chests)if(!o.t&&Math.abs(px-o.x-14)<26&&Math.abs(P.y+40-o.y)<30){o.t=1;P.gain(10,40+G.zone*30,o.x,o.y-20);burst(o.x+14,o.y-10,24,['#ffd24a','#fff'],4,40,5)}
 if(Math.abs(px-7*T)<90&&Math.abs(fy-FL[2]*T)<140&&G.lv.at(7,FL[2]-1)==5){if(G.souls>=3){G.lv.R(7,FL[2]-12,1,12,0);shake(10);G.msg={t:200,a:'O portão se abriu!',b:'Entre na forja'}}else{G.tip='Portão selado: faltam '+(3-G.souls)+' alma(s) de chefão';G.tipT=2}}
 if(G.souls>=3&&px<5*T&&!G.winT)G.winT=90;
 if(G.near&&Input.hit('down'))openShop(G.near)}

/* ---------- Atualização ---------- */
function update(){G.tm++;if(G.hs>0){G.hs--;return}
 const P=G.pl;P.update();poi();G.en.forEach(e=>{if(e.boss||e.mini||(Math.abs(e.x-P.x)<1400&&Math.abs(e.y-P.y)<900))e.update()});G.pr.forEach(p=>p.update());
 G.pr=G.pr.filter(p=>!p.dead);G.en=G.en.filter(e=>!e.dead);
 G.pa.forEach(p=>p.update());G.pa=G.pa.filter(p=>p.l>0);G.ft.forEach(f=>f.update());G.ft=G.ft.filter(f=>f.l>0);
 const cam=G.cam;
 if(G.tm%5==0)G.pa.push(new Particle(cam.x+rnd(0,VW),cam.y+VH-20,rnd(-.3,.3),rnd(-1.6,-.6),90,['#ffffff','#cfe8ff','#ffd27a','#7fd8ff','#ff8a2a'][zoneY(cam.y+VH/2)],3,-.005));
 G.sh*=.88;if(G.sh<.3)G.sh=0;
 cam.x+=(cl(P.x+11-VW/2,0,MW*T-VW)-cam.x)*.12;cam.y+=(cl(P.y+20-VH*.55,0,MH*T-VH)-cam.y)*.1;
 const z=zoneY(P.y);if(z!=G.zone){G.zone=z;G.banner=150}if(G.banner>0)G.banner--;
 if(G.winT>0&&--G.winT==0)show('win');
 Input.clear()}

/* ---------- Desenho ---------- */
function drawBG(){const cam=G.cam,z=G.zone,ty=[0,0,0,1,2][z],s=SKY[z];
 const gr=g.createLinearGradient(0,0,0,VH);gr.addColorStop(0,s[0]);gr.addColorStop(1,s[1]);g.fillStyle=gr;g.fillRect(0,0,VW,VH);
 const rg=g.createRadialGradient(VW/2,VH*.7,10,VW/2,VH*.7,520);rg.addColorStop(0,s[2]+'55');rg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=rg;g.fillRect(0,0,VW,VH);
 g.save();g.translate(0,cl((SURF*T-VH+100-cam.y)*.3,-150,320));
 if(z<2){g.fillStyle='rgba(255,255,255,.5)';for(let i=0;i<6;i++){const x=((i*230-cam.x*.06)%1200+1200)%1200-120,y=50+(i*53)%130;g.beginPath();g.ellipse(x,y,70,16,0,0,6.28);g.ellipse(x+36,y-9,44,15,0,0,6.28);g.fill()}}
 [[.1,110,.35],[.2,90,.5],[.38,70,.8]].forEach(([sp,per,a],li)=>{const o=cam.x*sp,w0=Math.floor(o/per);
  for(let i=-1;i<VW/per+2;i++){const wi=w0+i,hh=((Math.abs(wi)*7919+li*31)%13)/13,x=wi*per-o;g.globalAlpha=a;g.fillStyle=li?s[3]:s[1];
   if(ty==0){if(z==2&&li==1&&hh>.55){g.fillStyle='#3a4a6a';g.fillRect(x,VH-175,70,150);g.fillRect(x-14,VH-215,26,190);g.fillRect(x+58,VH-215,26,190);for(let q=0;q<4;q++)g.fillRect(x+q*20,VH-185,12,10);g.fillStyle=s[3]}
    g.beginPath();g.moveTo(x-per,VH-30);g.lineTo(x+per/2,VH-120-hh*(li?120:200));g.lineTo(x+per*2,VH-30);g.fill();if(z==1){const py=VH-120-hh*(li?120:200),px=x+per/2,w=36*1.5*per/(VH-30-py);g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(px-w,py+36);g.lineTo(px,py);g.lineTo(px+w,py+36);g.lineTo(px+w*.4,py+28);g.lineTo(px,py+40);g.lineTo(px-w*.4,py+28);g.fill()}}
   else if(ty==1){g.beginPath();g.moveTo(x,0);g.lineTo(x+per/2,40+hh*(li?110:170));g.lineTo(x+per,0);g.fill();g.fillStyle=s[2];g.globalAlpha=a*.4;g.beginPath();g.moveTo(x+10,VH-30);g.lineTo(x+per/2,VH-90-hh*90);g.lineTo(x+per-10,VH-30);g.fill()}
   else{g.fillRect(x,40+hh*60,per*.45,VH);g.fillStyle=s[2];g.globalAlpha=a*.15;g.fillRect(x+per*.4,40+hh*60,3,VH)}}
  g.globalAlpha=1});
 if(z<3){const sg=g.createRadialGradient(VW*.8,90,5,VW*.8,90,150);sg.addColorStop(0,'rgba(255,250,210,.9)');sg.addColorStop(.25,'rgba(255,230,150,.35)');sg.addColorStop(1,'rgba(255,230,150,0)');g.fillStyle=sg;g.fillRect(0,-60,VW,320)}
 g.restore()}
function castle(x,y){const w=190;g.fillStyle='#3a3650';g.fillRect(x,y,w,50);g.fillStyle='#4a4668';g.fillRect(x+28,y-86,w-56,86);
 for(const tx of[x,x+w-46]){g.fillStyle='#3a3650';g.fillRect(tx,y-128,46,128);g.fillStyle='#a82a3a';g.beginPath();g.moveTo(tx-6,y-128);g.lineTo(tx+23,y-168);g.lineTo(tx+52,y-128);g.fill()}
 g.fillStyle='#5a5678';for(let i=0;i<7;i++)g.fillRect(x+28+i*19,y-96,11,10);
 g.fillStyle='#ffd36b';for(const[wx,wy]of[[x+14,y-100],[x+w-32,y-100],[x+60,y-60],[x+w-72,y-60]])g.fillRect(wx,wy,8,14);
 g.fillStyle='#14101c';g.fillRect(x+w/2-16,y-46,32,46);g.beginPath();g.arc(x+w/2,y-46,16,Math.PI,0);g.fill()}
function drawPOI(){const y=SURF*T,P=G.pl;
 g.globalCompositeOperation='lighter';for(let i=0;i<4;i++)for(const sx of SHAFT[i]){const bx=sx*T,by=FL[i]*T;if(bx+16*T<G.cam.x||bx>G.cam.x+VW)continue;const gr=g.createLinearGradient(0,by-360,0,by+130);gr.addColorStop(0,'rgba(255,240,180,0)');gr.addColorStop(1,'rgba(255,240,180,.17)');g.fillStyle=gr;g.fillRect(bx,by-360,16*T,490)}g.globalCompositeOperation='source-over';
 for(const a of ALT){const x=a.c*T+16,y=a.r*T;g.fillStyle='#555';g.fillRect(x-16,y-12,32,12);g.fillStyle='#777';g.fillRect(x-10,y-22,20,10);
  if(!P.ab[a.k]){const oy=y-44+Math.sin(G.tm/20)*4;g.globalCompositeOperation='lighter';const r=g.createRadialGradient(x,oy,0,x,oy,36);r.addColorStop(0,'#fff');r.addColorStop(.4,AC[a.k]);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.beginPath();g.arc(x,oy,36,0,6.28);g.fill();g.globalCompositeOperation='source-over'}}
 for(const o of G.lv.chests)if(!o.t){g.fillStyle='#8a5a20';g.fillRect(o.x,o.y-16,28,16);g.fillStyle='#ffd24a';g.fillRect(o.x,o.y-16,28,5);g.fillRect(o.x+12,o.y-12,4,6)}
 for(const s of SHOPS){const y=s.r*T,x=s.c*T,c={F:'#c9553a',M:'#4a7aff',H:'#4ab86a'}[s.k];g.fillStyle='#4a3020';g.fillRect(x,y-64,6,64);g.fillRect(x+50,y-64,6,64);g.fillRect(x,y-26,56,8);
  g.fillStyle=c;g.beginPath();g.moveTo(x-8,y-62);g.lineTo(x+28,y-86);g.lineTo(x+64,y-62);g.fill();g.fillStyle='#fff';g.font='bold 16px Georgia';g.textAlign='center';g.fillText(s.k,x+28,y-68)}}
function render(){g.setTransform(1,0,0,1,0,0);if(!G.lv){g.fillStyle='#000';g.fillRect(0,0,VW,VH);return}
 const P=G.pl,cam=G.cam;drawBG();
 g.save();g.translate(-Math.round(cam.x)+rnd(-G.sh,G.sh),-Math.round(cam.y)+rnd(-G.sh,G.sh));
 G.lv.draw(cam.x,cam.y);drawPOI();G.en.forEach(e=>{if(e.x>cam.x-140&&e.x<cam.x+VW+140&&e.y>cam.y-140&&e.y<cam.y+VH+140)e.draw()});G.pr.forEach(p=>p.draw());P.draw();G.pa.forEach(p=>p.draw());
 g.globalCompositeOperation='lighter';const lg=g.createRadialGradient(P.x+11,P.y+20,0,P.x+11,P.y+20,130);lg.addColorStop(0,'rgba(255,190,110,.22)');lg.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=lg;g.fillRect(P.x-120,P.y-110,260,260);g.globalCompositeOperation='source-over';
 G.ft.forEach(f=>f.draw());g.restore();
 const px=P.x+11-cam.x,py=P.y+20-cam.y,dk=cl([.04,.08,.1,.6,.5][G.zone],0,.85),lr=g.createRadialGradient(px,py,60,px,py,520);
 lr.addColorStop(0,'rgba(0,0,12,0)');lr.addColorStop(1,'rgba(0,0,12,'+dk+')');g.fillStyle=lr;g.fillRect(0,0,VW,VH);
 const vg=g.createRadialGradient(VW/2,VH/2,VH*.45,VW/2,VH/2,VW*.7);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.45)');g.fillStyle=vg;g.fillRect(0,0,VW,VH);
 hud();
 if(G.st=='play'){const x=Input.mx,y=Input.my;g.strokeStyle='#ffd36b';g.lineWidth=2;g.beginPath();g.arc(x,y,9,0,6.28);g.moveTo(x-14,y);g.lineTo(x-5,y);g.moveTo(x+5,y);g.lineTo(x+14,y);g.moveTo(x,y-14);g.lineTo(x,y-5);g.moveTo(x,y+5);g.lineTo(x,y+14);g.stroke();g.lineWidth=1}}
function hud(){const P=G.pl;
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(10,10,250,62);g.strokeStyle='#8a6a2a';g.strokeRect(10.5,10.5,249,61);
 g.fillStyle='#400';g.fillRect(16,16,200,14);g.fillStyle='#d83030';g.fillRect(16,16,200*P.hp/P.mhp,14);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(16,16,200*P.hp/P.mhp,4);
 g.fillStyle='#012';g.fillRect(16,38,200,12);g.fillStyle='#3a8aff';g.fillRect(16,38,200*P.mp/P.mmx,12);g.fillStyle='rgba(255,255,255,.25)';g.fillRect(16,38,200*P.mp/P.mmx,4);
 g.fillStyle='#2a2a10';g.fillRect(16,56,200,8);g.fillStyle='#ffd24a';g.fillRect(16,56,200*cl(P.xp/P.xn(),0,1),8);
 g.fillStyle='#fff';g.font='11px Georgia';g.textAlign='left';g.fillText('HP '+Math.ceil(P.hp),20,27);g.fillText('MP '+Math.floor(P.mp),20,48);g.fillText('Nv '+P.lv,222,65);
 g.textAlign='right';g.fillStyle='#ffd24a';g.font='bold 16px Georgia';g.fillText(P.gold+' ouro',VW-14,28);g.font='13px Georgia';g.fillText('Almas '+G.souls+'/3',VW-14,46);
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(224,14,34,34);const m=MAGICS[P.mi];g.fillStyle=P.ab[m.k]?m.col:'#444';g.beginPath();g.arc(241,31,10,0,6.28);g.fill();g.fillStyle='#000';g.font='bold 12px Georgia';g.textAlign='center';g.fillText('FGC'[P.mi],241,35);
 g.fillStyle='rgba(0,0,0,.55)';g.fillRect(10,76,130,26);g.save();g.translate(26,92);g.scale(.35,.35);drawWeapon(P.wi,P.wi==1?1.2:.9,P.wi==1?10:0);g.restore();
 g.fillStyle='#ffe9c4';g.font='13px Georgia';g.textAlign='left';g.fillText(WEAPONS[P.wi].n+(P.thrown&&P.thrown.wi==P.wi?' (fora)':''),42,94);
 {const dq=P.ab.dash?1-P.dcd/DCD:0,dx=158,dy=89;g.fillStyle='rgba(0,0,0,.55)';g.beginPath();g.arc(dx,dy,14,0,6.28);g.fill();g.lineWidth=4;g.strokeStyle='#2a3a4a';g.beginPath();g.arc(dx,dy,9,0,6.28);g.stroke();g.strokeStyle=P.ab.dash?(dq>=1?'#7bd8ff':'#3a7aa8'):'#555';g.beginPath();g.arc(dx,dy,9,-1.5708,-1.5708+6.283*dq);g.stroke();g.lineWidth=1;g.fillStyle=dq>=1?'#fff':'#9ab';g.font='8px Georgia';g.textAlign='center';g.fillText(P.ab.dash?'DASH':'--',dx,dy+3)}
 {const x0=VW-174,y0=56,mw=160,mh=60;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(x0-2,y0-2,mw+4,mh+4);for(let l=0;l<5;l++){g.fillStyle=PAL[l][0];g.fillRect(x0,y0+l*12,mw,11)}
  for(const a of ALT)if(!P.ab[a.k]){g.fillStyle='#ffe27a';g.fillRect(x0+a.c/MW*mw-1,y0+a.l*12+4,3,3)}
  for(const e of G.en)if((e.boss||e.mini)&&!e.dead){g.fillStyle='#c050ff';g.fillRect(x0+e.x/(MW*T)*mw-2,y0+e.y/(MH*T)*mh-2,4,4)}
  g.fillStyle='#fff';g.fillRect(x0+P.x/(MW*T)*mw-2,y0+P.y/(MH*T)*mh-2,4,4)}
 g.fillStyle='rgba(255,255,255,.6)';g.font='11px Georgia';g.textAlign='center';g.fillText('Mover · pular · ↓↓ rolar · Ctrl correr · Shift dash · mouse mira · ataque, magia e cura · P pausa (teclas em Controles)',VW/2,VH-8);
 if(0){g.fillStyle='#9fe0f0';g.font='13px Georgia';g.fillText('Preso? Aperte T para voltar ao último ponto salvo',VW/2,VH-70)}
 if(G.tipT>0){G.tipT--;g.fillStyle='#ffd36b';g.font='14px Georgia';g.fillText(G.tip,VW/2,VH-30)}
 if(G.near&&G.st=='play'){g.fillStyle='#ffd36b';g.font='14px Georgia';g.fillText(BIND.down.map(keyName).join(' / ')+': falar com o '+NM[G.near.k],VW/2,VH-52)}
 const b=G.boss;if(b&&!b.dead){g.fillStyle='rgba(0,0,0,.6)';g.fillRect(VW/2-200,14,400,18);g.fillStyle='#5a1fa0';g.fillRect(VW/2-198,16,396*cl(b.hp/b.maxhp,0,1),14);g.fillStyle='#fff';g.font='12px Georgia';g.fillText(b.type=='drake'?'Dragão das Alturas':b.type=='worm'?'Verme das Profundezas':'Guardião da Forja',VW/2,27)}
 if(G.msg.t>0){G.msg.t--;g.globalAlpha=Math.min(1,G.msg.t/30);g.fillStyle='rgba(0,0,0,.6)';g.fillRect(VW/2-230,150,460,70);g.fillStyle='#ffd36b';g.font='bold 24px Georgia';g.textAlign='center';g.fillText(G.msg.a,VW/2,182);g.fillStyle='#fff';g.font='14px Georgia';g.fillText(G.msg.b,VW/2,206);g.globalAlpha=1}
 if(G.banner>0&&G.st=='play'){g.globalAlpha=Math.min(1,G.banner/40);g.fillStyle='#ffe9c4';g.font='bold 30px Georgia';g.textAlign='center';g.strokeStyle='#000';g.lineWidth=4;g.strokeText(ZN[G.zone],VW/2,110);g.fillText(ZN[G.zone],VW/2,110);g.globalAlpha=1;g.lineWidth=1}}

/* ---------- Entrada e laço principal ---------- */
addEventListener('keydown',e=>{
 if(G.st=='keys'){if(capT){e.preventDefault();if(e.code!='Escape')setKey(capT,e.code);capT=null;showKeys(back)}else if(e.code=='Escape')show(back);return}
 if(!Input.k[e.code])Input.p[e.code]=1;Input.k[e.code]=1;if(G.st=='play'&&!/^F[0-9]/.test(e.code))e.preventDefault();
 if(e.code=='KeyP'||e.code=='Escape'){if(G.st=='play')show('pause');else if(G.st=='pause'||G.st=='shop')resume()}});
addEventListener('keyup',e=>{Input.k[e.code]=0});
addEventListener('blur',()=>{if(G.st=='play')show('pause')});
const mm=e=>{const r=C.getBoundingClientRect();Input.mx=(e.clientX-r.left)*VW/r.width;Input.my=(e.clientY-r.top)*VH/r.height;Input.mouse=1};
C.addEventListener('mousemove',mm);C.addEventListener('mousedown',e=>{mm(e);e.preventDefault();Input.p['m'+e.button]=1});C.addEventListener('contextmenu',e=>e.preventDefault());
let last=0,acc=0;
function loop(ts){requestAnimationFrame(loop);const dt=Math.min(.1,(ts-last)/1000||0);last=ts;
 if(G.st=='play'){acc+=dt;while(acc>=1/60)update(),acc-=1/60}else Input.clear();
 render()}
newGame();show('title');requestAnimationFrame(loop);
