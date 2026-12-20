# 別の資格の教材を作る

[Quick Quiz](../README.md) は分野の一覧を問題データから自動で作ります。分野を増やすだけなら [quiz.js](../quiz.js) だけを編集します。

## 1. 問題を入れ替える

次は2問で動く最小限の例です。別の作業コピーで quiz.js 全体を置き換え、UTF-8 で保存します。

```js
window.quiz = {
  id: "arithmetic-practice",
  title: "計算の基礎",
  color: "#5135cf",
  questions: [
    {
      subject: "割合",
      question: "800円の25%はいくらですか？",
      choices: ["100円", "200円", "400円", "600円"],
      answer: "200円",
      explanation: "25%は4分の1なので、800÷4＝200円です。"
    },
    {
      subject: "平均",
      question: "4、8、12の平均はいくつですか？",
      choices: ["4", "6", "8", "12"],
      answer: "8",
      explanation: "合計24を個数の3で割ります。"
    }
  ]
}
```

- **id** は履歴を区別するキーです。別資格には新しい値を使い、同じ資格を更新するときは維持します。
- **subject** は分野名と集計キーを兼ねます。表記を変えると過去の回答が別分野扱いになるので、同じ分野は同じ名前にそろえます。
- **choices** は重複しない2件以上の文字列で、**answer** はそのうち1件と完全に一致させます。問題は登録順に出題されます。
- **color** は白い文字が読みやすい濃い色を指定します。

quiz.js は実行可能な JavaScript です。取り込む教材の中身を確認してください。正解と解説は配布物にも含まれます。

## 2. ブラウザで確認する

index.html を開き、「全分野」が2問、「割合」「平均」が各1問になることを確認します。全分野を解いたら成績表を開き、分野別の件数と解説が想定どおりか確認します。

## 3. Android で別アプリにする

[AndroidManifest.xml](../android/AndroidManifest.xml) の package を固有の値（例：jp.tkwebse.quickquiz.arithmetic）に、android:label を端末上の表示名に変更します。activity の android:name は既存の Java クラスを指すためそのままにします。

[アイコン](../art/README.md)を設定して[ビルド](../android/README.md)します。出力名は資格にかかわらず QuickQuiz-FE.apk です。複数の資格を作るときは、次のビルドの前に成果物を別名で保存してください。
