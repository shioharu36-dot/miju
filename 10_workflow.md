# 10 作業の流れ・公開・確認

## 流れ
1. zipを展開 → `HANDOFF.md` → `docs/00_rules.md` → 必要なファイルだけ開く(`MAP.md` の「作業→開くファイル」)。
2. 質問(必要なら)→ 🟥 を待つ → 実装。
3. `python3 build.py`(構文チェック+表の参照チェック込み)。
4. 確認: `node tools/unittest.js` と `node smoke.js`(画面なしの通しテスト。見たい戦闘は `smoke.js` 内の `FIGHT.xx={es:[...]}; init('xx')` を書き換える)。
5. 公開: `index.html` を `/mnt/user-data/outputs/` に置き、Artifact の publish に url を付けて更新する(別版は別Artifact)。小さな直しは `edit`(old_str/new_str)が速い。
6. zipを作って出す(`zip -r game_data.zip game_data`)。公開ページを変えていない整理だけの作業(説明書の更新など)は、公開を更新しなくてよい。

## 確認ツール(フォルダ直下と tools/)
| ツール | 使い方 | 何を確かめるか |
| --- | --- | --- |
| `build.py` | `python3 build.py` | JSの連結・構文チェック・`check_data.js` の呼び出し |
| `check_data.js` | build.py が自動で実行 | 表のIDの書き間違い(存在しない敵・カードなど) |
| `smoke.js` | `node smoke.js` | 戦闘が最後まで動くか(乱数は固定しない) |
| `equiv.js` | `node equiv.js index.html 出力.json` | 全表の中身と、乱数の種を固定した通しシナリオ。整理の前後で `diff` する(動作を変えない整理用。調整で値を変えた後は差が出て当然) |
| `tools/maptest.js` | `node tools/maptest.js` | 遠征マップを1・2層×1500通り生成し、段数・前半後半・商人/強敵の数・イベント数・敵の組み合わせなどの仕様を検証 |
| `tools/unittest.js` | `node tools/unittest.js` | 個別の検証48件(バランス調整の数値、技の袋方式、スポットの遅延抽選と回数による優先、補充、総攻撃の表示と状態の反映、まねきネコ・養貨3倍など)。NGがあれば終了コード1。新しい仕様を足したら、ここにも検証を足す |
| `tools/tuttest.js` | `node tools/tuttest.js` | チュートリアルの通しテスト27件(1戦目の設定・炎の刃角の威力・負けでやり直し・勝ちで報酬・2戦目・ホームで元に戻る・本編に混ざらない)。 |
| node tools/texttest.js | カードの説明文(面・詳細)・新カードの仕組みの検証 |
| `tools/flowtest.js` | `node tools/flowtest.js` | イベントスポットの画面遷移と、敵3体などの戦闘 |

## 編集のコツ
- Pythonで「置換前の文字列がちょうど1回出ること」を assert して直す(`rep()` 方式)と安全。
- 表の値を変えたら、変わった結果を実際に動かして確かめる(今までの例: 値を書き換えて、動作が変わることを8項目で確認)。
- 公開ページの制限: 外部通信・外部画像は不可、スクリプトの外部読み込みは決められたホストのみ。ゲームは自己完結のままにする。
- 新しいファイルを足す時は、依存先より後の番号にする。`39_boot.js` は必ず最後。
