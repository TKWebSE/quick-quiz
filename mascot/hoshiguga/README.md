# ほしぐがちゃんの素材と動作

[Quick Quiz](../../README.md) の画面上部には横長の画像を使います。タップすると星が広がります。

| 場面 | 素材 | 動作 |
| --- | --- | --- |
| 分野選択 | [morning.png](assets/morning.png) | 朝の机でお出迎え |
| 出題 | [day.png](assets/day.png) | 「？」のカードを持つ |
| 回答後 | [answer.png](assets/answer.png) | 黒板の前で解説。問題文と選択肢の位置を維持 |
| 正誤・解説 | [correct.png](assets/correct.png)・[incorrect.png](assets/incorrect.png)・[explanation.png](assets/explanation.png) | 判定と解説のテキストの横に表示 |
| 今回の結果 | [score0.png](assets/score0.png)・[score1.png](assets/score1.png)・[sunset.png](assets/sunset.png) | 正答率で切り替え |
| 成績表 | [night.png](assets/night.png) | 夜の机で採点 |

## 結果の11種類

score0.png と score1.png はそれぞれ上から順に5場面を収めた縦長画像です。前者は0〜40％台、後者は50〜90％台に対応します。例えば3問中2問正解なら表示は67％、画像は60％台のものです。全問正解のときだけ sunset.png を使います。

## ダンスの15種類

| 素材 | ポーズ |
| --- | --- |
| [dance0.png](assets/dance0.png)・[dance1.png](assets/dance1.png)・[dance2.png](assets/dance2.png) | ジャンプ、左右の揺れ、ステップ |
| [encore.png](assets/encore.png) | チア、ダブ、フラ、マラカス、ブレイクダンス、ボーカル |
| [festival.png](assets/festival.png) | 盆踊り、ヒップホップ、フラメンコ、スケート、ギター、マジック |

出題中は下に60px以上の空きがある場合に踊ります。2.4秒ごとに自動でポーズが変わり、タップすると星が広がって次のポーズに進みます。回答時にダンスを終了し、その場所に正誤と解説を表示します。

[app.js](../../app.js) の dance が画像を選び、[guga-motion.css](guga-motion.css) が動きを指定します。encore.png と festival.png は横3列・縦2行の透過画像です。差し替えるときは各マスの内側に全身を収めます。端末から動きを減らす設定が通知されると、自動ダンスと星の演出を止め、タップによるポーズ切り替えだけを残します。
