function init(fid){
 P={hp:CRS?CRS.hp:maxHp(),bl:0,st:{}};
 G={turn:0,en:0,pend:0,over:0,msg:'',
  es:[],sc:{},q:[]};
 Z={deck:[],lane:Array.from({length:val(CFG.cols)},()=>[]),up:Array.from({length:val(CFG.cols)},()=>[]),hand:[],disc:[],gone:[]};
 (CRS?CRS.deck.map(c=>mk(c.id,c.o)):buildDeck()).forEach(c=>move(c,'deck'));sh(Z.deck);
 for(let r=0;r<val(CFG.rows);r++)Z.lane.forEach((_,l)=>{if(Z.deck.length)move(Z.deck[Z.deck.length-1],'lane',l)});
 FIGHT[fid].es.forEach(id=>G.es.push(mkE(id)));G.pts=G.es.reduce((a,e)=>a+(e.ptv!=null?e.ptv:val(ENEMY[e.id].pt)),0);{const sl=CRS?SPT[stT()].lab:[];G.es.forEach(e=>e.lab=sl);G.noRw=sl.length?1:0}   // 強敵・ボスは報酬減少なし
 G.es.forEach(e=>[e,...(e.members||[])].forEach(m=>dexAdd('enemy',m.id,CRS?(SPT[stT()]||{}).n||'戦闘':'戦闘','seen')));emit('battleStart');roll();start();render()}
const roll1=e=>{if(e.nx){e.act=e.acts.find(x=>x.id==e.nx)||e.act;e.nx=null;return}   // nx=前の行動が指定した「次は必ずこの行動」
 if(!e.fired){e.fired=1;const f=e.acts.find(a=>a.first);if(f){e.act=f;return}}   // 1ターン目の行動(袋は引かない)
 const sp=e.acts.find(a=>a.p&&rand()<a.p);if(sp){e.act=sp;return}   // 確率で出る行動(敵パーティの特殊行動 p=確率)
 let fresh=0;if(!(e.bag&&e.bag.length)){e.bag=e.acts.flatMap(a=>Array(a.times!=null?a.times:1).fill(a));fresh=1}   // 袋=1周ぶんの行動(times回ずつ)。空になったら入れ直す
 let c=e.bag;if(fresh&&e.last){const o=c.filter(a=>a!==e.last);if(o.length)c=o}   // 周の変わり目は、直前と同じ技を避ける(他に選べる技があるときだけ)
 const a=c.length?c[rand()*c.length|0]:e.acts[0];if(e.bag.length)e.bag.splice(e.bag.indexOf(a),1);e.act=a},roll=()=>rollAll();   // 袋方式: 袋からランダムに1つ引いて取り除く
function start(){G.turn++;P.bl=0;(G.later||[]).splice(0).forEach(q=>gain(P,q.v));G.p3=0;G.polDone=0;P.pb=(P.pb||[]).map(q=>({...q,t:q.t-1})).filter(q=>q.t>0);G.en=Math.max(0,val(CFG.en)-(P.st.enNx||0));P.st.enNx=0;emit('turnStart');if(G.sf){G.sf=0;doShuffle()}
 if(SHUF.mode=='btn')G.pend=0;
 else if(G.pend==2)G.pend=1;
 else if(G.pend==1){[...Z.disc].forEach(c=>move(c,'deck'));sh(Z.deck);emit('shuffle');
  Z.lane.forEach((L,j)=>fillLane(j));
  G.pend=Z.lane.some(L=>L.length<val(CFG.rows))?1:0}}
