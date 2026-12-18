/* 種族表SPECIES・既定値SPECIES_DEF・最初の編成START_PARTYは src/data/1_chara/ にある。ここは、個体UNITS・CHの組み立て */
/* 個体の表: sp=種族の番号, n=名前, mul=ステータスの個体差(倍率), tr=持ち味。今は種族と1対1で、個体差なし。戦闘・編成・育成はこの表から作ったCHを使う */
const UNITS=SPECIES.map((s,i)=>({sp:i,n:s.n,mul:{hp:1,atk:1,def:1},tr:[],star:0}));   // star=⭐︎の合計(0〜9。HP・攻撃力・防御力の星0〜3の合計)
const mkCH=u=>{const s=SPECIES[u.sp],m=u.mul;return {...s,n:u.n,tr:u.tr,star:u.star||0,hp:V(Math.round(val(s.hp)*m.hp)),atk:V(Math.round(val(s.atk)*m.atk)),def:V(Math.round(val(s.def)*m.def))}};
const CH=UNITS.map(mkCH);
let PARTY=[...START_PARTY],SEL=[];   // 編成(CHの番号4つ)
