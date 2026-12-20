# Android 版のビルドと更新

[Quick Quiz](../README.md) は Android 標準の WebView で同梱の HTML と JavaScript を開き、成績を SQLite に保存します。対象は Android 9（API 28）以上です。新しい Android System WebView を推奨します。

## Windows で試用 APK を作る

PowerShell 7、JDK 21、Android SDK Platform 35、Build Tools 35.0.1 を用意します。リポジトリのルートで次を実行します。

```powershell
# ANDROID_HOME が未設定で、SDK が標準の場所にある場合
if (-not $env:ANDROID_HOME) {
    $env:ANDROID_HOME = "$env:USERPROFILE\AppData\Local\Android\Sdk"
}
./android/build.ps1
```

[build.ps1](build.ps1) は Android Studio 同梱の JDK を使います。別の場所にある場合は `./android/build.ps1 -Jdk "D:\Tools\jdk-21"` のように JDK のルートを指定します。

署名検証が完了すると **build/QuickQuiz-FE.apk** に出力されます。スクリプトは毎回新しい作業ディレクトリを build 内に作ります。ビルドが失敗すると以前の APK が残ることがあるので、終了結果も確認してください。

## インストールと更新

1. APK を USB や本人限定のストレージで端末へ転送し、ダウンロードしたファイルを開きます。
2. 同じアプリの更新時は、同じパッケージ名と署名鍵を使い、[マニフェスト](AndroidManifest.xml) の versionCode を増やします。教材の id も維持します。
3. 更新後に成績表を開いて、前の履歴が残っているか確認します。アンインストールすると履歴は削除されます。

既定の署名鍵は `$env:USERPROFILE\.android\debug.keystore` です。このスクリプトはデバッグ署名専用です。鍵と APK はコミットしません。

## 実機確認リスト

- [ ] 機内モードで起動し、画像・問題・解説が表示される。
- [ ] 数学を選び、再タップで数学3問だけが始まる。
- [ ] 回答後も問題文の位置が変わらず、解答用の絵に切り替わる。
- [ ] 途中で戻ると確認が出る。続行と終了の両方を試し、中断した回は記録されない。
- [ ] 画面消灯から復帰し、経過時間と回答状態を確認する。
- [ ] 最終回答後の再起動と APK の上書き更新を試し、履歴に欠落や重複がない。
- [ ] 別資格版を同時にインストールし、両方の履歴が独立している。
