/* ===== チュートリアル(ホームの「チュートリアル」)。戦闘ごとの設定は src/data/4_system/50_tutorial.js の TUTD =====
   流れ: tutStart → tutBattle(戦闘) → 勝ち: 固定報酬をデッキに足して tutRewUI を出す → 決定(tutNext)で次の戦闘 / 最後の戦闘に勝ったら「ホームへ」だけ。
   負け: tutBattle をもう一度呼んで、同じ戦闘を最初からやり直す(山札・HPは戦闘前のまま)。
   本編の編成・列数・スタミナ・シャッフル上限は、tutStart で保存し、home() から呼ぶ tutOff で元に戻す。必殺技は出さない(spBar・spAdd・状態画面)。
   CRS(コースの状態)を借りて戦闘を動かす(山札=CRS.deck、ナチュリファクト=CRS.nr)。CRS.tut=今の戦闘の番号。 */
Object.entries(TUTD.enemies).forEach(([id,e])=>{ENEMY[id]={...e,noScout:1,tut:1,pt:V(e.pt)}});   // チュートリアル専用の敵を敵表に登録(スカウト・図鑑には出さない)
let TUT=null;   // null=チュートリアル中ではない / 中は、始める前の本編の値 {party,cols,en,shufN}
const tutSet=s=>{PARTY=[...s.party];CFG.cols.b=val(s.cols);CFG.en.b=val(s.en);CFG.shufN.b=val(s.shufN)};
const tutOff=()=>{if(!TUT)return;PARTY=TUT.party;CFG.cols.b=TUT.cols;CFG.en.b=TUT.en;CFG.shufN.b=TUT.shufN;TUT=null;runEnd()};
const tutStart=()=>{tutOff();runEnd();TUT={party:[...PARTY],cols:CFG.cols.b,en:CFG.en.b,shufN:CFG.shufN.b};
 CRS={seed0:RNG.s,st:0,hp:0,coin:0,miss:0,deck:[],nr:[],tut:0};tutBattle()};
const tutBattle=()=>{const s=TUTD.stages[CRS.tut];tutSet(s);
 if(s.deck)CRS.deck=s.deck.flatMap(([id,o,n])=>Array.from({length:n},()=>mk(id,o)));   // deck=nullなら、前の戦闘の山札をそのまま使う
 (s.nr||[]).forEach(id=>{if(!CRS.nr.includes(id))CRS.nr.push(id)});
 CRS.hp=maxHp();fight(s.es)};
const tutEnd=()=>{if(P.hp<=0){tutBattle();return}   // 負け: 同じ戦闘をやり直す
 if(G.over!='勝利!'||G.trd)return;G.trd=1;   // 報酬は1回だけ
 const s=TUTD.stages[CRS.tut];if(CRS.tut+1>=TUTD.stages.length)return;   // 最後の戦闘: 報酬も次もなし(勝利!とホームへだけ)
 G.tr=s.reward.map(([id,o,n])=>{for(let j=0;j<n;j++)CRS.deck.push(mk(id,o));return {c:mk(id,o),n}})};
const tutNext=()=>{CRS.tut++;tutBattle()};
const tutRewUI=()=>G.tr.map(r=>'<div class="c '+r.c.k+'" style="width:80%;margin:3px 0;padding:10px">'+cl(r.c)+' ×'+r.n+'</div>').join('')+'<button class="p" style="margin:3px 0" onclick="tutNext()">決定</button>';
