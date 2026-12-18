/* 状態表ST・付与表ENCHは src/data/4_system/42_status.js */
const addSt=(o,id,n=1)=>{const s=ST[id].stack;o.st[id]=s=='add'?(o.st[id]||0)+n:s=='set'?n:1};
/* 「次のn回のプレイに〇〇の効果」の表: when=対象になるカード, mul=威力への上乗せ倍率。カード側は ['nx','効果ID',回数] と書くだけ */
const TGI={hit:1,block:1,st:3};   // 部品ごとの「対象」引数の位置
const tagsOf=op=>{const n=op[0],t=op[TGI[n]];return [...(n=='hit'?['攻撃',t=='敵全体'?'全体攻撃':t=='敵ランダム'?'ランダム攻撃':'単体攻撃']:[]),...(n=='hit'&&nv(op[2])>1?['複数回攻撃']:[]),...(t?[t]:[])]};   // 部品が持つタグ(攻撃・単体攻撃・全体攻撃・ランダム攻撃と、対象の言葉)。カードは持つ部品のタグを引き継ぐ。pickの条件にも使える
const NEXT={focus:{n:'盟約',tag:['バフ'],when:c=>!isSp(c)&&(c.ops||[]).some(op=>tagsOf(op).includes('攻撃')),mul:CFG.focus}};   // 必殺技は対象外
const nxAdd=c=>Object.keys(P.st.nx||{}).reduce((m,id)=>NEXT[id].when(c)?m+val(NEXT[id].mul):m,0);   // 「次のn回」の上乗せ(バフの箱に足す)
const nxUse=c=>{const q=P.st.nx;if(!q)return;Object.keys(q).forEach(id=>{if(NEXT[id].when(c)&&--q[id]<=0)delete q[id]});if(!Object.keys(q).length)delete P.st.nx};   // 使うたびに残り回数を1減らし、0で消す
