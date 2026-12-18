/* ===== カードと敵の生成 ===== */
const mk=(id,o)=>{const t=T[id];return {...t,id,o,uid:++UID,co:V(t.co),pw:(t.pw||[]).map(V),en:[...(t.en||[])],lab:[...(t.lab||[])],rev:t.rev&&V(t.rev),blm:t.blm&&V(t.blm),base:t.base&&V(t.base),mul:(t.mul||[]).map(V),healB:t.heal&&V(t.heal)}};

/* 枚数: 手動調整 > もとの表 */
const dcnt=(o,id)=>{const k=o+':'+id;if(k in ADJ)return ADJ[k];const f=CH[o].cards.find(([i])=>i==id);return f?grCnt(o,id):0};   // 開発者画面の調整(ADJ)が優先。なければ育成で設定した枚数、育成なしは基準の枚数
const cids=o=>[...new Set([...CH[o].cards.map(([id])=>id),...Object.keys(ADJ).filter(k=>k.startsWith(o+':')&&ADJ[k]>0).map(k=>k.slice(k.indexOf(':')+1))])];   // 持ちカード表 + 開発者画面で足したカード
const devIds=()=>Object.keys(T).filter(id=>!Object.values(SP).includes(id));   // 開発者画面に出すカード(必殺技以外)
const ST0=CH.map(c=>({hp:c.hp.b,atk:c.atk.b,def:c.def.b})),STMIN={hp:1,atk:0,def:0};   // ステータスの元の値(リセット用)と下限
const setSt=(o,k,v,el)=>{const n=Number(v);if(String(v).trim()!==''&&Number.isInteger(n)&&n>=STMIN[k])CH[o][k].b=n;if(el)el.value=val(CH[o][k]);const l=document.getElementById('stl');if(l)l.textContent=statStr(o)};   // 不正な入力は無視して元の表示に戻す
const resetSt=()=>{CH.forEach((c,o)=>['hp','atk','def'].forEach(k=>c[k].b=ST0[o][k]));devChars()};
const ctot=o=>cids(o).reduce((a,id)=>a+dcnt(o,id),0);
function buildDeck(){const d=[];PARTY.forEach(o=>cids(o).forEach(id=>{for(let j=0;j<dcnt(o,id);j++)d.push(mk(id,o))}));return d}
