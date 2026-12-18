/* 敵表ENEMYは src/data/3_enemy/31_enemy.js、報酬RWは 32_reward_rate.js */
Object.values(ENEMY).forEach(e=>{e.pt=V(e.pt)});   // 強さ点ptを可変値にする
const rwBase=()=>{const t=RW.tiers.find(t=>G.pts<val(t.lt))||RW.tiers[RW.tiers.length-1];return val(t.base)};
const rwRate=()=>G.noRw?1:Math.max(val(RW.floor),1-val(RW.step)*Math.max(0,G.turn-rwBase()));
