/* ===== 【キャラ系 1/5】種族表 SPECIES =====
   調整: hp/atk/def=基準ステータス(HP・攻撃力・防御力)。cards=[[カードID,枚数],...]=持ちカードと基準の枚数(育成で±される)。
   追加: 行を1つ足す(n=名前)。省略した項目は SPECIES_DEF の値になる(big=大ラベル rank=ランク plus=必ず出るカード minus=出ないカード)。
         キャラ番号=この表の上から0始まり。必殺技は 13_special.js の SP に「キャラ番号:技ID」を足す。
   触らない: mkSpecies(表の行を可変値V付きの形にする部品。スカウトで増える新種族も同じ部品で作る) */
/* キャラ表: HP・攻撃力・防御力と、持ちカードの枚数(すべて可変値)。総HPは4体のHPの合計 */
/* 種族の表: 名前・ラベル・持ちカード・基本ステータス(必殺技はSP表)。個体差は入らない */
const SPECIES_DEF={big:['試作'],rank:1,plus:[],minus:[],hp:100,atk:15,def:15};   // 行で省略した項目の既定値(スカウトで増える新種族もこの値)
const mkSpecies=r=>{const c={...SPECIES_DEF,...r};return {...c,big:[...c.big],plus:[...c.plus],minus:[...c.minus],rank:V(c.rank),hp:V(c.hp),atk:V(c.atk),def:V(c.def),cards:c.cards.map(([id,n])=>[id,V(n)])}};
const SPECIES=[
 {n:'A',hp:100,atk:15,def:15,cards:[['poke',5],['brace',3],['dfS',5],['dfL',1],['inspire',1],['crash',0]]},
 {n:'B',hp:100,atk:15,def:15,cards:[['poke',5],['dfS',5],['dfL',1],['tackle',2],['taunt',0]]},
 {n:'C',hp:100,atk:15,def:15,cards:[['poke',2],['inspire',2],['dfS',2],['thunderUp',3]]},
 {n:'D',hp:100,atk:15,def:15,cards:[['poke',2],['dfS',3],['dfL',1],['bilaster',2]]},
 {n:'E',hp:100,atk:15,def:15,cards:[['poke',3],['dfS',2],['dfL',1]]},
 {n:'F',hp:100,atk:15,def:15,cards:[['poke',2],['brace',2],['dfS',3],['dfL',1]]},
 {n:'A’',hp:100,atk:15,def:15,cards:[['poke',6],['dfS',6],['focus',2],['flip',3]]}
].map(mkSpecies);
