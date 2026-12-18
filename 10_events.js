/* ===== 通知(イベント) ===== */

const H={},on=(e,f)=>(H[e]=H[e]||[]).push(f),emit=(e,x)=>(H[e]||[]).forEach(f=>f(x));
Object.keys(ST).forEach(id=>(ST[id].end||[]).forEach(e=>on(e,()=>[P,...G.es].forEach(o=>delete o.st[id]))));
on('turnEnd',()=>lvTick(P));   // 敵側は、敵の行動が終わった後に進む(endTurn)
on('killed',e=>{G.msg=e.n+'を倒した';e.die.forEach(d=>G.q.push(d))});   // 撃破時の効果は、技の処理が終わってから実行
on('used',c=>{if(c.k=='df')addSt(P,'defUsed');nxUse(c)});   // 防御カードを使った枚数を数える
on('used',c=>{if(isLab(c,'通常攻撃'))spAdd(0,1)});   // ほのお: 通常攻撃を使うごとに1pt(誰の通常攻撃でも)
// みず: スライドで1枚以上退場したら2pt(endTurn側で数える)。「退場」=捨て札へ行く・消滅する(使った後は含めない)
on('effDisc',c=>spAdd(1,1));   // みず: カードの効果で退場して1枚につき1pt(消滅・妨害も対象)
on('spUsed',o=>{if(o!=4)spAdd(4,1)});   // 呻る大斧(E): 他キャラが必殺技を使うごとに1pt
on('used',c=>{if(c.once){c.once.forEach(({v,m})=>{const i=v.m.indexOf(m);if(i>=0)v.m.splice(i,1)});c.once=null}});   // 一回限りの威力変更を戻す
on('killed',e=>spAdd(3,e.elite||(e.lab||[]).includes('強敵')?3:1));   // いやし: 敵を1体倒すごとに1pt(強敵は3pt。召喚された敵も数える)
