/* ===== 敵の動きの接続: ハイ・ヴォルテージ(攻撃力が毎ターン上がる)・倍率上昇(防御を使うと上がる)・毎ターンのバリア ===== */
const eatk=(e,a)=>pow(e.atk,a.pw,mulBox(e,null),e.xa||0);   // (元の攻撃力+ハイ・ヴォルテージの上昇)×倍率上昇
on('enemyAfter',e=>{e.last=e.act;e.xa=(e.xa||0)+(e.st.ritual||0);const t=ENEMY[e.id].turnBlock;if(t)e.bl=t});
on('battleStart',()=>G.es.forEach(e=>{const t=ENEMY[e.id].turnBlock;if(t)e.bl=t}));
on('used',c=>{if(c.k=='df')G.es.forEach(e=>{const d=ENEMY[e.id].onDefPlayed;if(d&&!e.dead)addSt(e,d[0],d[1])})});
