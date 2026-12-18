/* 必殺技の割り当てSP・スライドのptSLIDE_PTは src/data/1_chara/13_special.js */
const isSp=c=>Object.values(SP).includes(c.id);   // 必殺技のカードか
/* ランの状態: 必殺技のLvとpt。戦闘をまたいで持ち越し、マップクリアか敗北で消す(今は敵1体のマップなので、戦闘の終了時に消す) */
const newRun=()=>({sp:Object.fromEntries(Object.keys(SP).map(o=>[o,{lv:0,pt:0}]))});
let RUN=newRun();
const runEnd=()=>{RUN=newRun()};
const spAdd=(o,n)=>{if(TUT)return;const id=SP[o],s=RUN.sp[o];if(!id||!PARTY.includes(o))return;const mx=T[id].need.length;   // 編成にいない・必殺技のないキャラは貯まらない
 for(let k=0;k<n&&s.lv<mx;k++){s.pt++;const need=T[id].need[s.lv];if(s.pt>=need){s.pt-=need;s.lv++;if(s.lv>=mx)s.pt=0}}};   // 超えた分は次のLvへ持ち越し、最大Lvで止まる
