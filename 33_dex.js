/* ===== タップ選択(仮): ストック・必殺技はタップで選び、「使う」ボタンで決定。本格版でプレイ方法を作り直す前提 ===== */
/* ===== 図鑑データ: 「初めて出会った」記録をためるだけ(見る画面はまだ無い)。セーブデータに含め、遠征をまたいで残す =====
   DEX.runs=通算の遠征(コース)回数。DEX.enemy / DEX.card / DEX.nr の ID ごとに { first:{t:日時,run:通算回数,L:層(古いコースは0),src:きっかけ}, n:{回数} }
   敵: n.seen=戦闘に登場した回数, n.kill=倒した回数 / カード: n.got=デッキに入った回数(初期デッキ・報酬・ショップ・強化) / ナチュリファクト: n.got=入手した回数 */
const newDex=()=>({runs:0,enemy:{},card:{},nr:{}});
let DEX=newDex();
const dexAdd=(k,id,src,what)=>{if(k=='enemy'&&ENEMY[id]&&ENEMY[id].tut)return;const m=DEX[k],r=m[id]=m[id]||{first:{t:Date.now(),run:DEX.runs,L:CRS&&CRS.ex?CRS.ex.L:0,src},n:{}};r.n[what]=(r.n[what]||0)+1};
const dexRun=()=>{DEX.runs++;CRS.deck.forEach(c=>dexAdd('card',c.id,'初期デッキ','got'))};   // 遠征(コース)の開始時に呼ぶ
const deckAdd=(id,o,src)=>{CRS.deck.push(mk(id,o));dexAdd('card',id,src,'got')};   // デッキにカードを足す(報酬・ショップ)
on('summoned',e=>dexAdd('enemy',e.id,'召喚','seen'));
on('killed',e=>dexAdd('enemy',e.id,'戦闘','kill'));
