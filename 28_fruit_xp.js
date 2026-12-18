/* 果実表FRは src/data/4_system/45_fruit.js */
const frN=k=>(CRS&&CRS.fr&&CRS.fr[k])||0,frM=k=>1+frN(k)*val(FR.k[k].p)/100;   // 持っている個数、倍率
const frD=k=>({hp:'パーティ全員のHP',atk:'パーティ全員の攻撃力',def:'パーティ全員の防御力',sp:'必殺技の威力・バリア・回復量',xp:'獲得するXP'})[k]+' +'+val(FR.k[k].p)+'%(重複は加算)';
const frTxt=()=>Object.keys(FR.k).filter(frN).map(k=>FR.k[k].n.replace('の果実','').replace('強化','')+'+'+frN(k)*val(FR.k[k].p)+'%').join(' ');
const xpGain=n=>{const g=rd(n*frM('xp'));CRS.xp=(CRS.xp||0)+g;return g};
const xpLose=()=>{if(!CRS||CRS.xpPaid)return;CRS.xpPaid=1;const g=rd((CRS.xp||0)*val(FR.lose)/100);GR.xp+=g;G.over+='<div class="lg">遠征XP '+(CRS.xp||0)+'のうち +'+g+' を持ち帰り(所持XP '+GR.xp+')</div>'};
const upIds=()=>[...new Set(CRS.deck.filter(c=>T[c.id].up).map(c=>c.id))];
