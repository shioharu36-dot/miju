/* ラベル表: 細ラベル→大ラベル(1行ずつ)。キャラは大ラベル(big)とランク(rank)と例外(plus=必ず出る/minus=出ない)を持つ。カードは細ラベル(lab)と任意のランク(rk、省略=1)。
   出現(報酬・ボタマーチャ共通): 例外 → 細ラベルの紐付け先をキャラが持つ → カードのランクがキャラのランク以下。紐付けのあるラベルが無いカード(初期カード・強化後)は出ない。「試作」は仮の細ラベル/大ラベル */
const appear=(id,o)=>{const t=T[id],c=CH[o];if(t.tut)return false;if(c.minus.includes(id))return false;if(t.all)return true;if(c.plus.includes(id))return true;return (t.lab||[]).some(l=>LAB[l]&&c.big.includes(LAB[l]))&&(t.rk||1)<=val(c.rank)};
