# MAP: ゲーム分割版の見取り図

本格版の土台(game_data。game_honの表を src/data に分けた版)。元の1ファイルを分割した版に、タップ操作・画面構成(タイトル→ホーム→出撃…)・2層の敵などを足したものです。`python3 build.py` で index.html が作られます(元の1ファイルとは、もう同じではありません)。作業の前に必ず HANDOFF.md(軽い版。詳細は docs/)を読む。

## 最初にやること
1. このzipを展開する。`MAP.md`(この表)を読む。数値の調整・表への追加だけなら `DATA.md` を読み、`src/data/` だけを触る。名前から場所を探す時は `INDEX.md` を grep する。
2. 作業に関係するJSだけを開く(全文は読まない)。
3. 直したら `python3 build.py`(構文チェック込み)。
4. 公開: index.html を /mnt/user-data/outputs/ に置き、Artifact の publish に url を付ける(各版のURLは HANDOFF.md)。
5. 会話の最後に、最新のzipを必ず出力する(会話ごとに作業フォルダは消えるため)。

## 守ること
- `src/js` は番号順に連結される。表(`src/data`)は `01_values.js` の直後に、フォルダ順・番号順で連結される(表はV()だけに依存する。表の中でコードの関数を呼ばない)。順番を入れ替えない(const は宣言より前では使えない)。`39_boot.js` は必ず最後。
- 新しいファイルを足す時は、依存先より後の番号にする(例: 35_select と 36_status_panel の間なら 35b_xxx.js)。
- 新しい名前(const・function)をつける前に INDEX.md を grep する。同じ名前があると構文エラーになる(PARTY・OWN で実際に起きた)。
- 動作確認: `node smoke.js`(画面なしで戦闘を動かす簡易テスト。使い方は HANDOFF.md)。`build.py` が最後に表の参照チェック(`check_data.js`)も走らせる。動作を変えない整理をした時は `node equiv.js index.html 出力.json` を整理の前後で取って `diff` する(乱数の種を固定した通しテスト+全表の中身)。
- 引き継ぎ資料8章の「守るべきプログラム系統」は、この分割でも同じです。

## 作業 → 開くファイル
| 作業 | 開くファイル |
| --- | --- |
| 数値の調整・表への行追加(キャラ・カード・敵・状態・果実・育成・経済) | `DATA.md` を読み、src/data/ の該当ファイルだけ |
| 戦闘中の操作(選択・対象・2択・長押し) | 35_select、22_battle_view(data-属性)、21_actions(A・take・useCard)、14_ops(pickE・mv・pick) |
| 画面の流れ(タイトル・ホーム・出撃など) | 38_screens(put・NAV)、18_home_team(編成・キャラ詳細・ナチュリファクト装備) |
| チュートリアル(戦闘ごとの列・スタミナ・山札・敵・報酬) | 表は `data/4_system/50_tutorial.js`、流れは `24b_tutorial.js`(終了の分岐は `29_reward_extra.js` の courseEnd、ホームの入口は `38_screens.js`) |
| 敵の特性・敵パーティ | 数値は data/3_enemy/33_traits・34_enemy_party。コードは 23_traits(mkParty・フック)、25_expedition(exEnc・exDraw) |
| カード詳細を直す | 37_card_detail |
| 敵を足す | data/3_enemy/31_enemy(ptも書く)、出す場所は 35_expedition の enc。必要なら23_traits(特性のコード)・14_ops(部品) |
| カードを足す | data/2_card/21_cards(T)・22_labels(LAB)・23_reward_pool(RPOOL)、必要なら14_ops(OPS)・37_card_detail(cdSpd) |
| ダメージ式・状態 | コードは 09_damage、08_status、13_calc。数値は data/4_system/41_battle・42_status・43_level |
| 遠征・マップ(段数・前半後半・イベント)・各層の敵 | data/3_enemy/35_expedition・36_course。コードは 25_expedition(genMapTry・exDraw・exEnc・evUI)、24_course(nextStage) |
| 報酬・商人 | 数値は data/3_enemy/32_reward_rate、data/2_card/23_reward_pool、data/4_system/44_reward_extra・47_shop。コードは 27_reward_card、29_reward_extra、26_shop |
| 果実・XP | data/4_system/45_fruit、コードは 28_fruit_xp |
| 育成 | data/4_system/46_growth、コードは 31_growth |
| ガチャ・ジェム | data/4_system/49_gacha、コードは 32_gacha |
| スカウト・個体 | data/1_chara/15_scout・11_species、コードは 30_scout、02_species |
| 演出 | 11_state_fx |
| セーブ・乱数・図鑑 | 34_save、01_values、33_dex |
| 見た目(色・余白) | src/style.css |
| 画面の骨組み | src/template.html |

## ファイル一覧(コード合計 108.5KB)
| ファイル | 行 | 大きさ | 内容 | 引き継ぎ章 |
| --- | --- | --- | --- | --- |
| 01_values.js | 8 | 0.8KB | 基盤: 固定値BASE・可変値V・乱数RNG/rand(設定CFGは表へ移動) | 8章 P章 |
| 02_species.js | 6 | 0.8KB | キャラの組み立て: 個体UNITS・mkCH・CH・編成PARTY(種族表・最初の編成は表へ) | G章 |
| 03_labels.js | 3 | 0.7KB | 出現判定appear(ラベル表LABは表へ) | C章 |
| 04_naturifact.js | 4 | 0.4KB | hasNR・nrv・ステータスstatv・maxHp(NR表は表へ) | E章 |
| 05_enemies.js | 4 | 0.4KB | 強さ点ptを可変値にする処理・報酬率rwBase/rwRate(敵表ENEMY・RWは表へ) | L章 D章 |
| 06_cards.js | 2 | 0.2KB | 枚数調整ADJ(カード表Tは表へ) | L章 |
| 07_special.js | 8 | 0.8KB | 必殺技の判定isSp・ラン状態RUN・spAdd(SP・SLIDE_PTは表へ) | — |
| 08_status.js | 8 | 1.4KB | addSt・NEXT・tagsOf(状態ST・付与ENCHは表へ) | A章 |
| 09_damage.js | 13 | 2.0KB | ダメージ式の箱mulBox・増強弱化lvTick・状態表示stTxts(LVT・LVNは表へ) | A章 |
| 10_events.js | 13 | 1.4KB | 通知H/on/emitと、各種イベント登録 | — |
| 11_state_fx.js | 7 | 1.2KB | 戦闘状態G・演出FX/beat/fxSpeed | M章 |
| 12_field.js | 10 | 1.4KB | 場のカードの居場所と移動(move・fillLane・refill) | B章 |
| 13_calc.js | 9 | 1.1KB | コストcost・技威力pow・被ダメージrecv | A章 |
| 14_ops.js | 48 | 7.5KB | 対象選択pickE・効果部品OPS・run(eheal・skipは23_traitsで追加) | L章 |
| 15_deck.js | 12 | 1.6KB | カードとデッキの生成(mk・buildDeck・dcnt) | — |
| 16_dev.js | 33 | 7.4KB | 開発専用画面(カード・必殺技・キャラ・育成・ジェム・演出速度・開発者モード) | — |
| 17_enemy_gen.js | 4 | 0.8KB | 敵の生成mkE・開発用戦闘FIGHT・混ぜ関数sh | L章 |
| 18_home_team.js | 46 | 5.3KB | メニュー・編成teamUI(4列グリッド・入れ替えモード)・キャラ詳細charaUI・ナチュリファクト装備natuOpen(ダミー)・個体名 | G章 |
| 19_shuffle.js | 13 | 2.0KB | シャッフルボタン(SHUF・doShuffle) | B章 |
| 20_battle_init.js | 16 | 1.5KB | 戦闘開始init/start・敵のターンroll1(社会派・パーティはrollAll) | — |
| 21_actions.js | 54 | 5.0KB | 操作の入口A・useCard・take(mode)・useHand・useSp・endTurn(敵パーティはメンバーごとに行動) | — |
| 22_battle_view.js | 46 | 5.9KB | 戦闘画面render(data-sel/data-slot/data-lp/data-en)・fx・showT・actTxt | P章 |
| 23_enemy_hooks.js | 5 | 0.6KB | 敵の特殊動作(ハイ・ヴォルテージ等)の接続 | — |
| 23_traits.js | 23 | 3.2KB | 敵特性のコード: 非アタック性ダメージndmg・eviews・敵パーティmkParty・社会派rollAll・eNext(ETR・EPT・PSPは表へ) | — |
| 24_course.js | 10 | 1.3KB | スポットの流れnextStage(戦闘・休憩・商人・イベント)・旧コース(CRS・panel・休憩所)(SPT・MAP・POOL・REST_RATEは表へ) | H章 |
| 25_expedition.js | 51 | 8.8KB | 遠征: genMap(前半・後半・イベントスポット)・exHalf・mapUI・exGo・evUI・courseFin・スポット詳細(EXPは表へ) | H章 P章 |
| 26_shop.js | 16 | 2.9KB | ボタマーチャmkShop・shopUI・buyShop(SHOPは表へ) | E章 |
| 27_reward_card.js | 4 | 0.9KB | カード報酬mkRew・rewSets・rareP(RPOOL・RARE・R2は表へ) | D章 |
| 28_fruit_xp.js | 7 | 0.9KB | 果実の計算frM・xpGain・xpLose(FRは表へ) | I章 |
| 29_reward_extra.js | 16 | 3.7KB | 別の3択mkRew2・applyOpt・courseEnd・報酬画面 | D章 |
| 30_scout.js | 19 | 4.2KB | スカウトrollInd(敵パーティは星が出やすい)・spOf・gainInd・scoutScr(SCOUTは表へ) | G章 |
| 31_growth.js | 23 | 4.6KB | 育成gr〜・growHome・growUnit・devGr(GRは表へ) | J章 |
| 32_gacha.js | 14 | 2.7KB | ガチャgachaRoll・gachaUI・OWN(GEM・GACHAは表へ) | K章 |
| 33_dex.js | 11 | 1.3KB | 図鑑DEX・dexAdd・dexRun・deckAdd(先頭の1行コメントは35_selectの見出しの置き忘れ) | P章 |
| 34_save.js | 19 | 1.6KB | セーブSAVE_V・saveAll・loadAll・saveText・loadText | P章 |
| 35_select.js | 79 | 7.2KB | タップ選択の操作: 選択SEL2・敵の押し離しTP・2択pair2・拡大big・長押し詳細・afterRender | P章 |
| 36_status_panel.js | 14 | 2.3KB | 状況パネルの部品withP・RES・uiHp・uiParty・uiBuff・uiRes・uiFr・uiNR | P章 |
| 36b_card_text.js | 90 | 8KB | カードの説明文の型(面・詳細で共通): ef・hitP・lvP・lvGroup・polF・centiOn | P章 |
| 37_card_detail.js | 59 | 9.2KB | カード詳細KWD・cdSpd・cdBuild・cdHtml・cdOpen | P章 |
| 38_screens.js | 14 | 1.9KB | タイトル・ホーム・出撃・チーム・アイテム・ミッションの画面。put・NAV=演出/SEの差し込み口 | — |
| 38_status_tabs.js | 16 | 2.5KB | 状況パネルのタブ・uiDeck・uiSkills・stOpen | P章 |
| 39_boot.js | 1 | 0.0KB | 起動: titleStart() を呼ぶ(必ず最後) | — |

## 表のファイル一覧(src/data/、合計 29.3KB。調整・追加はここだけ。詳しくは DATA.md)
| ファイル | 行 | 大きさ | 表 |
| --- | --- | --- | --- |
| 1_chara/11_species.js | 18 | 1.9KB | SPECIES_DEF, SPECIES |
| 1_chara/12_party.js | 3 | 0.3KB | START_PARTY |
| 1_chara/13_special.js | 6 | 0.7KB | SP, SLIDE_PT |
| 1_chara/14_naturifact.js | 5 | 1.1KB | NR |
| 1_chara/15_scout.js | 3 | 0.5KB | SCOUT |
| 2_card/21_cards.js | 51 | 7.4KB | T |
| 2_card/22_labels.js | 3 | 0.2KB | LAB |
| 2_card/23_reward_pool.js | 5 | 0.9KB | RPOOL, RARE |
| 3_enemy/31_enemy.js | 22 | 3.9KB | HIT, ENEMY |
| 3_enemy/32_reward_rate.js | 5 | 0.7KB | RW |
| 3_enemy/33_traits.js | 8 | 1.0KB | ETR |
| 3_enemy/34_enemy_party.js | 5 | 1.0KB | EPT, PSP |
| 3_enemy/35_expedition.js | 15 | 2.3KB | EXP |
| 3_enemy/36_course.js | 5 | 0.9KB | SPT, MAP, COURSE_N |
| 4_system/41_battle.js | 4 | 0.5KB | CFG |
| 4_system/42_status.js | 11 | 1.5KB | ST, ENCH |
| 4_system/43_level.js | 4 | 0.5KB | LVT, LVN |
| 4_system/44_reward_extra.js | 6 | 0.7KB | R2, UPG |
| 4_system/45_fruit.js | 4 | 0.8KB | FR |
| 4_system/46_growth.js | 8 | 1.5KB | GR |
| 4_system/47_shop.js | 4 | 0.7KB | SHOP |
| 4_system/48_rest.js | 3 | 0.2KB | REST_RATE |
| 4_system/49_gacha.js | 6 | 1.1KB | GEM, GACHA |

## 操作系の変更点(タップ版。ドラッグ版は別フォルダ game_drag で保留中)
- 35_select: 選択(黄枠)・置き場所のタップ・敵の押し離し決定・長押し詳細・2択・拡大表示をまとめた方式。旧「使う/詳細/やめる」は廃止。
- 21_actions: take(l,mode) が 'u'使う/'h'ストック/['q',i]2択 を受け取る。useCard は PLAYING を記録。A は第3・4引数(mode, back)。
- 22_battle_view: 各カードに data-sel / data-slot / data-lp、敵に data-en を付与。render 末尾で afterRender()。
- 14_ops: pickE と mv/pick の選択を新方式(tpEnemy/tpCard)に差し替え。
