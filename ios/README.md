# Quick Quiz for iOS

iOS 16 以上の iPhone と iPad が対象です。SwiftUI のネイティブアプリに WKWebView を組み込みます。bundle.sh が共通画面、教材、画像と CSS をビルド時にコピーします。実行時はファイルだけを開き、WebKit のルールで HTTP(S) と WebSocket を遮断します。

成績と設定には WKWebView の既定の永続ストアにある localStorage を使います。Android の SQLite や Safari とは同期しません。アンインストールやデータ削除で記録を失う場合があります。設問 ID と教材 ID を保ってください。音と戻る操作はビルド時点の共通画面に従います。終了確認は iOS のアラートで表示します。

## ビルド

macOS と Xcode 16 以上、[XcodeGen 2.44.1](https://github.com/yonaskolb/XcodeGen/releases/tag/2.44.1) を用意し、ios ディレクトリで実行します。

```sh
xcodegen generate
xcodebuild -scheme QuickQuiz -configuration Debug -destination 'generic/platform=iOS Simulator' CODE_SIGNING_ALLOWED=NO build
open QuickQuiz.xcodeproj
```

Xcode からシミュレーターを選んで起動します。設定は project.yml で管理します。CI では署名なしのビルドと同梱物を確認し、使い捨てのシミュレーターで sample.js の合成教材に差し替えた画面を撮影します。

Playwright 導入後、リポジトリ直下で `python ios/test_bundle.py` を実行すると、一時コピーでオフライン Chromium の誤答、解説、再読み込み、苦手再挑戦、履歴2件を検査します。実機では機内モード起動、再起動と上書き更新後の成績、VoiceOver、消音設定、確認アラート、縦横画面を別途検証してください。

実機インストールには固有の Bundle ID、開発チームと署名設定が必要です。TestFlight 配布には Apple Developer Program、App Store Connect 登録、配布アイコン、署名などの準備が別途必要です。契約・課金・配信は行いません。
