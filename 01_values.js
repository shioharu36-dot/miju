/* ===== 固定値(可変値にしないのはこの2つだけ) ===== */
const BASE=100, rd=Math.round;
/* ===== 可変値: 元の値b + 上乗せのリストm。合計が実際の値 ===== */
const V=b=>({b,m:[]}), val=v=>v.m.reduce((a,x)=>a+x,v.b);
/* ===== 乱数(設定表CFGは src/data/4_system/41_battle.js) ===== */
/* 乱数: ゲーム中の乱数はすべて rand() を通す(0以上1未満)。種(RNG.s)を決めれば同じ結果を再現できる(自動プレイ・サルベージ・オンライン用)。RNG.seed(数)で種を指定、RNG.s が今の状態(セーブの対象) */
const RNG={s:(Date.now()^Math.floor(Math.random()*4294967296))>>>0,seed(n){this.s=n>>>0},next(){this.s=(this.s+0x6D2B79F5)>>>0;let t=this.s;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const rand=()=>RNG.next();
