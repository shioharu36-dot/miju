# DATA: 数値の表(調整・追加は src/data だけで完結する)

調整は「数値を書き換える」、追加は「行を足す」だけです。`src/js`(コード)は触らない。各ファイルの先頭に、その表の調整・追加の書き方があります。
`python3 build.py` で、表は `01_values.js` の直後に(フォルダ順・番号順で)連結されます。ビルドの最後に `check_data.js` が、表に書いたIDが実在するか(例: 種族の持ちカードが技表にあるか)を調べ、間違いがあれば「要確認」と出します。

## 表の一覧(1表=1ファイル)
### 1_chara(キャラ系)
| ファイル | 表 | 決めること |
| --- | --- | --- |
| 11_species.js | SPECIES_DEF・SPECIES | 種族のHP・攻撃力・防御力、持ちカードと基準の枚数、大ラベル・ランク。キャラ番号=上から0始まり |
| 12_party.js | START_PARTY | 最初の編成(キャラ番号4つ) |
| 13_special.js | SP・SLIDE_PT | 必殺技の割り当て(キャラ番号→技ID)、スライドで入る必殺技pt |
| 14_naturifact.js | NR | ナチュリファクトの効果の数値と説明 |
| 15_scout.js | SCOUT | ボックスの数、星0〜3の出やすさと上振れ% |

### 2_card(カード系)
| ファイル | 表 | 決めること |
| --- | --- | --- |
| 21_cards.js | T | 全カード(技)。コスト・威力・必殺技のLv表・効果の部品・ラベル・強化先(up)。ビリビリ(biri)もここ |
| 22_labels.js | LAB | 細ラベル→大ラベルの紐付け(出現判定) |
| 23_reward_pool.js | RPOOL・RARE | レアの報酬セット、レア率の基礎・上乗せ・上限 |

### 3_enemy(敵系)
| ファイル | 表 | 決めること |
| --- | --- | --- |
| 31_enemy.js | HIT・ENEMY | 敵のHP・攻撃力・防御力・強さ点pt・行動(技は袋方式。`times`=1周で出る回数)・特性。1行=1体 |
| 32_reward_rate.js | RW | 報酬率の下がり方・段階、報酬の選択肢の数(n・nLow)、養貨係数 |
| 33_traits.js | ETR | 敵の特性の数値(オートカウンター・再生など) |
| 34_enemy_party.js | EPT・PSP | 敵パーティの強化倍率・組み合わせ・特殊行動 |
| 35_expedition.js | EXP | 遠征の層・段数・マップの大きさ・商人/強敵の数・イベントの割合、層ごとの通常戦闘の敵(前半後半の組み合わせ enc / 枠方式 pick・cnt) |
| 36_course.js | SPT・MAP・POOL・COURSE_N | スポットの種類(イベントスポットを含む)、旧コースの順、ランダムの敵候補、通常戦闘の敵の数 |

### 4_system(状態・果実・育成・経済系)
| ファイル | 表 | 決めること |
| --- | --- | --- |
| 41_battle.js | CFG | スタミナ・ストック数・列/段の数・バリア倍率・盟約の上乗せ・全シャッフルの条件 |
| 42_status.js | ST・ENCH | 状態の重ね方・消え方、カードの付与(消滅・維持など) |
| 43_level.js | LVT・LVN | 増強・弱化・防御DOWNのLvごとの% |
| 44_reward_extra.js | R2・UPG | 別の3択の確率・数・種類の重み、強化できる同名カードの最大枚数 |
| 45_fruit.js | FR | 果実の倍率、XP係数、層クリアXP、敗北時の持ち帰り割合 |
| 46_growth.js | GR | 育成の伸び・上限pt・必要XPの表・入るpt |
| 47_shop.js | SHOP | 商人の枠の数・値段・ばらつき・レア/アンコモンの確率 |
| 48_rest.js | REST_RATE | 休憩所の回復量 |
| 49_gacha.js | GEM・GACHA | ガチャの値段・確率・ラインナップ(中身はダミー) |
| 50_tutorial.js | TUTD | チュートリアルの戦闘ごとの設定(出すキャラ・列数・スタミナ・シャッフル上限・敵・山札・報酬・ナチュリファクト) |

## 「こうしたい」→ どの表か
| したいこと | 書き換える所 |
| --- | --- |
| 敵を強く/弱く | 31_enemy の hp・atk・def・pt(ptは報酬の段階にも効く) |
| 敵を足す | 31_enemy に1行(ptも書く)。出す場所は 35_expedition の enc / pick か 36_course の POOL |
| 層・前半後半ごとの敵の出現を変える | 35_expedition の enc(`enc[層].f`=前半、`.b`=後半。1つの[...]=1パターン、全パターン同じ確率)。枠方式の層は `pick[層]={n:枠数,pool:[敵ID]}`(違う種類をn枠ぶん抽選)と `cnt={敵ID:1枠の体数}` |
| マップの段数・前半後半・商人/強敵の数・イベントの割合 | 35_expedition の floors・rest・shop・sw・swFrom・evRate・evFrom |
| 報酬(養貨・選択肢の数・レア率) | 32_reward_rate、23_reward_pool、44_reward_extra |
| カードの威力・コスト | 21_cards の pw・co(必殺技は base・mul・need) |
| カードを足す | 21_cards に1行。キャラに持たせる→11_species の cards。報酬に出す→ラベルか all:1(レアは RPOOL も) |
| キャラの強さ・持ちカードの枚数 | 11_species |
| 必殺技の溜まり方 | 21_cards の need、13_special の SLIDE_PT |
| 回復・休憩・商人の値段 | 48_rest、47_shop、(ナチュリファクト)14_naturifact |
| 育成の重さ | 46_growth |
| 敵パーティの強さ | 34_enemy_party の EPT(`ease`=強化の効き。強化倍率kを 1+(k-1)×ease にする) |
| 1ターンのスタミナ・ストックの数・フィールドの大きさ | 41_battle の CFG |
| バフ/デバフの強さ | 43_level(増強・弱化)、41_battle(盟約) |

## IDの参照関係(消す・名前を変える時は一緒に直す)
- SPECIES.cards / RPOOL / SP / T の add・put → T のID
- ENEMY の tr → ETR のID。EXP.enc[層].f / .b → ENEMY のID。ENEMY の add → T、summon → ENEMY
- POOL / EPT.pool / EPT.l1ids / PSP → ENEMY のID
- MAP → SPT のID
- T の lab → キャラ側の大ラベル(SPECIES.big)と LAB で紐付く

## 表に入っていないもの(コードの中)
- ダメージ式の形(基礎×技威力/100×各箱)、各カード効果の中身(14_ops.js の OPS)、各特性・状態の動作
- 演出の長さ(11_state_fx.js の FX.dur)、画面の見た目(src/style.css)、長押しの秒数
- マップ生成の試行回数や、報酬抽選の上限回数のような内部の安全装置

## 触らない値
GR.xp・GR.from(所持XPと画面の戻り先)、GEM.n(所持ジェム)は、遊んでいる間に変わる値。初期値は0。調整対象ではない。
