/* ナチュリファクト表NRは src/data/1_chara/14_naturifact.js */
const hasNR=id=>!!CRS&&(CRS.nr||[]).includes(id),nrv=id=>hasNR(id)?val(NR.find(r=>r.id==id).v):0;
const statv=(o,k)=>Math.round((val(CH[o][k])+((CRS&&CRS.sb&&CRS.sb[o]&&CRS.sb[o][k])||0))*frM(k));   // 果実の倍率は最後にかける
const maxHp=()=>PARTY.reduce((a,o)=>a+statv(o,'hp'),0);
