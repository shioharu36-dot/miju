const sh=a=>{for(let i=a.length-1;i>0;i--){const j=rand()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* 敵の生成(召喚も同じ部品を使う) */
const mkE=id=>{if(id=='party')return mkParty();const E=ENEMY[id];G.sc[id]=(G.sc[id]||0)+1;return {uid:++UID,id,n:E.n+(E.multi?G.sc[id]:''),hp:E.hp,mhp:E.hp,atk:V(E.atk),def:V(E.def),bl:E.startBl?pow(V(E.def),V(E.startBl)):0,st:{},die:E.die||[],elite:E.elite,tr:E.tr||[],acts:E.acts.map(a=>({...a,pw:a.pw&&V(a.pw)}))}};
const FIGHT={buta:{n:'ブタルカン(2体)',es:['buta','buta']},A:{n:'敵A(デバッグ用・2体)',es:['A','A']},B:{n:'ケチャラガー(2体)',es:['B','B']},cult:{n:'エクストリー(2体)',es:['cult','cult']},slime:{n:'サイボート(1体)',es:['slime']},sw:{n:'メイシアコウ(1体)',es:['sw']},boss:{n:'ノースリーバー(1体)',es:['boss']}};
