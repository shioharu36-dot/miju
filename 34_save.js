/* セーブ: 保存する状態を1つの表にまとめる(バージョン付き)。数値の表(敵・カード・設定値など)は保存しない=コードの表が正。
   保存できるのは「ホーム」と「遠征のマップ画面」だけ(戦闘・報酬・スカウト・商人・休憩所の途中は null を返す)。
   saveText()=文字列に書き出す / loadText(文字列)=読み込む(成功で true)。バージョンが違うものは読まない */
const SAVE_V=1,SP_N0=SPECIES.length;
const saveAll=()=>{if(G||(CRS&&!(CRS.ex&&CRS.ex.scr=='map')))return null;
 return JSON.parse(JSON.stringify({v:SAVE_V,rng:RNG.s,party:PARTY,adj:ADJ,species:SPECIES.slice(SP_N0),units:UNITS,grXp:GR.xp,gem:GEM.n,own:OWN,run:RUN,crs:CRS,dex:DEX}))};
function loadAll(o){if(!o||o.v!==SAVE_V)return false;   // 将来、古い版はここで新しい形に変換する
 RNG.seed(o.rng);PARTY=o.party;SEL=[...PARTY];ADJ=o.adj;
 SPECIES.length=SP_N0;SPECIES.push(...o.species);
 UNITS.length=0;UNITS.push(...o.units);CH.length=0;ST0.length=0;
 UNITS.forEach(u=>{const c=mkCH(u);CH.push(c);ST0.push({hp:c.hp.b,atk:c.atk.b,def:c.def.b})});
 UNITS.forEach((_,i)=>grApply(i));
 GR.xp=o.grXp;GEM.n=o.gem;Object.keys(OWN).forEach(k=>delete OWN[k]);Object.assign(OWN,o.own);
 RUN=o.run;CRS=o.crs;if(CRS&&CRS.nr)CRS.nr=CRS.nr.filter(id=>NR.some(r=>r.id==id));G=null;GRES=null;DEX=o.dex||newDex();   // 図鑑が無い古いセーブは空で読む

 UID=Math.max(UID,...((CRS&&CRS.deck)||[]).map(c=>c.uid||0));
 if(CRS)mapUI();else home();return true}
const saveText=()=>{const o=saveAll();return o?JSON.stringify(o):null};
const loadText=t=>{try{return loadAll(JSON.parse(t))}catch(e){return false}};
