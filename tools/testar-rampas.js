/* Uso: node tools/testar-rampas.js
   Anda nos dois sentidos por todas as rampas do andar da Terra e exige: sem vai-e-vem (inversões de direção) e com avanço contínuo. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const raiz=path.join(__dirname,'..');
const ctx=new Proxy({},{get:()=>()=>ctx,set:()=>true});
const mk=()=>({getContext:()=>ctx,addEventListener(){},style:{},getBoundingClientRect:()=>({left:0,top:0,width:960,height:576}),set innerHTML(v){this._h=v},get innerHTML(){return this._h||''},focus(){},querySelectorAll:()=>[]});
global.document={getElementById:()=>mk()};global.addEventListener=()=>{};global.requestAnimationFrame=()=>{};global.setTimeout=()=>{};
const src=['util','sprites','level','entities','fx','player','main','verify','combat','gfx','classes','loja','teclado','habil','chefes','minis','mundo','terreno','registro','pixel'].map(f=>fs.readFileSync(path.join(raiz,'js',f+'.js'),'utf8').replace("'use strict';",'')).join('\n');
vm.runInThisContext(src+`
;(function(){start();const P=G.pl,I=Input;G.en=[];const L=G.lv;let falhas=0,n=0,ruins=[];
 const rs=[];for(let c=14;c<1200;c++)for(let r=FL[2]-8;r<FL[2]+8;r++){const t=L.at(c,r);if(t==7||t==8)rs.push([c,r,t])}
 for(const [c,r,t] of rs){for(const dir of [1,-1]){
   P.x=(c-dir*3)*T;P.y=(r-2)*T;P.vx=0;P.vy=0;P.hp=P.mhp=9999;P.dead=0;G.en=[];G.pr=[];
   for(let i=0;i<30;i++){for(const k in I.k)I.k[k]=0;update()}
   if(P.y+40>(r+2)*T||P.y+40<(r-1)*T)continue; /* largada fora do chão da rampa (buraco ao lado): ignora */
   let flips=0,lastd=0,x00=P.x;
   for(let i=0;i<80;i++){for(const k in I.k)I.k[k]=0;I.k[dir>0?'KeyD':'KeyA']=1;const x0=P.x;update();const d=Math.sign(P.x-x0);if(d&&lastd&&d!=lastd)flips++;if(d)lastd=d}
   n++;const av=(P.x-x00)*dir;if(flips>0||av<150){falhas++;ruins.push('rampa col '+c+' lin '+r+' tipo '+t+' sentido '+dir+' inversões '+flips+' avanço '+Math.round(av))}}}
 console.log((falhas?'FALHA ':'OK    ')+n+' travessias de rampa testadas (sem vai-e-vem e com avanço contínuo)');
 for(const m of ruins.slice(0,10))console.log('   '+m);
 console.log(falhas?falhas+' falha(s)':'Tudo certo');process.exit(falhas?1:0)})()`);
