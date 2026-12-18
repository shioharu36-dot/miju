/* ===== カードの居場所(1か所で管理。動くたびに通知) ===== */
let G,P,Z,busy=false,UID=0;   // UID=カード・敵の固定ID(画面を作り直しても同じものと分かる。演出で動かす対象を特定するのに使う)
/* ===== 演出の「間」(FX): 演出を入れる点は beat(名前,データ,表示テキスト)。今は、画面を描き直して、FX.durのミリ秒だけ待つ(待っている間は操作できない)。本物の演出(アニメ・音)は FX.on(名前,async fn) で足せる。FX.speed: normal=通常 / fast=速い / off=待たない(テストや自動プレイ用) ===== */
const FX={speed:'normal',sc:{normal:1,fast:.4,off:0},dur:{card:150,enemy:450,end:900},h:{},on(n,f){(this.h[n]=this.h[n]||[]).push(f)}},FXN={normal:'通常',fast:'速い',off:'なし(即時)'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function beat(n,d,txt){const k=FX.sc[FX.speed];if(!k||!(FX.dur[n]||(FX.h[n]||[]).length))return;if(txt)G.fx=txt;render();for(const f of FX.h[n]||[])await f(d);await sleep((FX.dur[n]||0)*k);G.fx=''}
const fxSpeed=bk=>{const k=Object.keys(FX.sc);FX.speed=k[(k.indexOf(FX.speed)+1)%k.length];bk=='home'?home():dev()};
