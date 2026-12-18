/* ===== コース(旧版の流れ。ボタマーチャ・養貨・ナチュリファクトは次の回) ===== */
let CRS=null;   // コースの状態: st=進行位置, hp=持ち越しHP, deck=山札(報酬で増える)
const panel=h=>{G=null;const sb=document.getElementById('stBtn');if(sb)sb.style.display='none';document.getElementById('ch').innerHTML='';document.getElementById('app').innerHTML=h};
const courseStart=()=>{runEnd();CRS={seed0:RNG.s,st:0,hp:maxHp(),coin:0,miss:0,deck:buildDeck()};dexRun();nextStage()};
const fight=es=>{FIGHT.c={n:'コース',es};init('c')};
function nextStage(){const t=stT(),r=()=>POOL[rand()*POOL.length|0];
 const n=CRS.ex&&CRS.ex.M[CRS.ex.f]&&CRS.ex.M[CRS.ex.f][CRS.ex.i],pre=n&&n.es;   // pre=マップを作る時に決めておいた敵(なければ、その場で決める)
 if(t=='b')fight(pre||(CRS.ex?exEnc(r,0,exHalf(CRS.ex.f)):Array.from({length:COURSE_N},()=>r())));else if(t=='sw'||t=='boss')fight(pre||[t]);else if(t=='rest')restUI();else if(t=='ev')evUI();else shopUI()}
const restUI=()=>panel('<h3>休憩所</h3><div>HP '+CRS.hp+'/'+maxHp()+'</div><button class="p" style="width:100%;margin:4px 0" onclick="doRest()">休む(最大HPの'+rd(REST_RATE*100)+'%回復)</button>');
const doRest=()=>{CRS.hp=Math.min(maxHp(),CRS.hp+Math.round(maxHp()*REST_RATE));adv()};
