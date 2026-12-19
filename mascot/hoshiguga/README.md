# Quick Quiz / 星ぐがちゃん素材

| 画面 | PNG | 動き |
| --- | --- | --- |
| 問題文 | assets/question.png | 小さく左右にゆれる（ループ） |
| 正解 | assets/correct.png | ○の札を持ってぴょん（1回） |
| 不正解 | assets/incorrect.png | ×の札を持って小さく左右に振る（1回） |
| 解説 | assets/explanation.png | かるくうなずく（1回） |
| 成績表 | assets/results.png | おじぎ（1回） |
| アプリアイコン | assets/icon.png | QQの静止画 |

## Webで使う場合

`guga-motion.css` を読み込み、表示中の状態に応じて PNG と `data-state` を一緒に切り替えます。

```html
<link rel="stylesheet" href="guga-motion.css">
<img class="qq-guga" data-state="correct" src="assets/correct.png" alt="">
```

同じ結果が続いても反応を再生するには、問題ID＋状態をキーにして画像要素を作り直します。これらの動きは画像全体にかける軽いCSS演出で、ペットのスプライトアニメーションとは別です。正誤や得点は画像だけに任せず、画面のテキストでも伝えます。OSの「視差効果を減らす」等に従って動きをオフにします。
