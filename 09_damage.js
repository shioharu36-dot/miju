/* ===== ダメージ式の箱: 各箱は max(0,1+合計)。ダメージ=基礎×技威力/100×(技補正の箱)×(バフの箱)×(被ダメの箱)。同じ箱の中は足し算、箱どうしは掛け算 ===== */
const lvTop=(o,k)=>((o.st.lv||{})[k]||[]).reduce((m,x)=>x.L>m?x.L:m,0);   // 効くのは一番高いLvだけ
const lvSum=o=>(LVT.up[lvTop(o,'up')]||0)-(LVT.down[lvTop(o,'down')]||0);
const TM=[];   // 技補正の一覧 {when:カード→真偽, v:上乗せ}(ラベル特性のキャラなどがここに足す)
const techSum=c=>c?TM.reduce((a,t)=>t.when(c)?a+t.v:a,0):0;
const mulBox=(o,c)=>Math.max(0,1+(o.st.mult||0)+lvSum(o)+(o===P&&c?nxAdd(c):0))*Math.max(0,1+techSum(c));   // バフの箱×技補正の箱
const takenBox=o=>Math.max(0,1+(o.st.vul||0)+(LVT.ddown[lvTop(o,'ddown')]||0)-(LVT.dred[lvTop(o,'dred')]||0));
const barBox=o=>Math.max(0,1+(LVT.bup[lvTop(o,'bup')]||0)-(LVT.bdown[lvTop(o,'bdown')]||0));   // バリアを得る量の箱(バリア強化・バリア脆化)   // 被ダメの箱
const lvAdd=(o,k,L,t)=>{const l=o.st.lv=o.st.lv||{},a=l[k]=l[k]||[],q=a.find(x=>x.L==L);if(q)q.t+=t;else a.push({L,t})};   // 同じLvはターンを足す
const lvTick=o=>{const l=o.st.lv;if(!l)return;Object.keys(LVN).forEach(k=>{const a=l[k];if(!a)return;const q=a.find(x=>x.L==lvTop(o,k));if(q&&--q.t<=0)a.splice(a.indexOf(q),1);if(!a.length)delete l[k]});if(!Object.keys(l).length)delete o.st.lv};   // 減るのは効いているLvだけ(低いLvは待機)
const lvTxts=o=>Object.keys(LVN).flatMap(k=>[...((o.st.lv||{})[k]||[])].sort((a,b)=>b.L-a.L).map((x,i)=>'Lv'+x.L+LVN[k]+'(残'+x.t+')'+(i?'待機':'')));   // 今かかっている増強・弱化などの一覧(文字の配列)
const lvUI=o=>lvTxts(o).map(t=>'<span>'+t+'</span>').join('');
/* 状態の一覧(文字の配列)。味方・敵どちらにも使う。bl=trueならバリアも先頭に付ける */
const stTxts=(o,bl)=>[...(bl&&o.bl>0?['バリア '+o.bl]:[]),...lvTxts(o),...(o.st.ritual?['ハイ・ヴォルテージ+'+o.st.ritual]:[]),...(o.st.mult?['倍率'+(o.st.mult>0?'+':'')+rd(o.st.mult*100)+'%']:[]),...(o.st.vul?['被ダメ+'+rd(o.st.vul*100)+'%']:[]),...(o.st.stun?['スタン']:[]),...(o.st.taunt?['挑発']:[]),...(o.st.acUp?['オートカウンター強化']:[])];
