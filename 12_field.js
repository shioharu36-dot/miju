const loc=c=>c.z=='lane'?Z.lane[c.col]:c.z=='up'?Z.up[c.col]:Z[c.z];   // up=レーンの上に隠れた列(スライドで下がると戻る)
function move(c,to,col){const a=c.z&&loc(c);if(a)a.splice(a.indexOf(c),1);c.z=to;c.col=col;loc(c).push(c);emit('moved',{c,to})}
const hasE=(c,f)=>(c.en||[]).some(k=>ENCH[k][f]),cd=c=>(c.en||[]).reduce((a,k)=>a+(ENCH[k].cd||0),0);
const fillLane=j=>{const L=Z.lane[j];while(L.length<val(CFG.rows)){if(Z.up[j].length)move(Z.up[j][0],'lane',j);else if(Z.deck.length)move(Z.deck[Z.deck.length-1],'lane',j);else break}};   // 補充: 隠れ列が先、なければ山札
const isLab=(c,l)=>(c.lab||[]).includes(l);   // カードが指定のラベルを持つか(例: '妨害')
const toDisc=c=>move(c,hasE(c,'dv')?'gone':'disc');   // スライド・身構えで捨てる(消滅付きは消える)
const toUsed=c=>move(c,hasE(c,'ex')?'gone':'disc');   // 使ったあと(使い捨て付きは消滅)
const snap=()=>({z:Object.fromEntries(Object.entries(Z).map(([k,a])=>[k,k=='lane'||k=='up'?a.map(x=>[...x]):[...a]])),p:G.pend});
function restore(s){Z=s.z;G.pend=s.p;Z.lane.forEach((a,i)=>a.forEach(c=>{c.z='lane';c.col=i}));Z.up.forEach((a,i)=>a.forEach(c=>{c.z='up';c.col=i}));['deck','hand','disc','gone'].forEach(k=>Z[k].forEach(c=>{c.z=k}))}
function refill(l){if(Z.up[l].length)move(Z.up[l][0],'lane',l);else if(Z.deck.length)move(Z.deck[Z.deck.length-1],'lane',l);else{G.pend=1;emit('vacancy',l)}}
function fillVac(){const R=val(CFG.rows);for(;;){const a=[];Z.lane.forEach((L,j)=>{if(L.length<R&&(Z.up[j].length||Z.deck.length))a.push(j)});if(!a.length)break;refill(a[rand()*a.length|0])}if(!Z.lane.some(L=>L.length<R))G.pend=0}   // 空き枠のある列へ、ランダムに1枚ずつ補充(山札・隠れ列の在庫がある間)
