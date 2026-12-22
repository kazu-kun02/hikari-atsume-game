# ひかりあつめゲーム

Google Apps Script（GAS）とGoogleスプレッドシートでランキングを保存する版です。
ゲーム本体とランキング用サーバーコードは [`gas/`](gas/) にあります。

## セットアップ

1. [script.google.com](https://script.google.com/) でスタンドアロンのApps Scriptプロジェクトを作成します。
2. [`gas/README.md`](gas/README.md) の手順に沿って `gas/Code.gs` と `gas/Index.html` を追加します。
3. Apps Scriptエディタで `setupLeaderboard()` を一度実行して権限を許可します。ランキング用スプレッドシートが自動作成されます。
4. ウェブアプリとしてデプロイします（「次のユーザーとして実行: 自分」「アクセスできるユーザー: 全員」）。

詳細、注意点、更新方法は [`gas/README.md`](gas/README.md) を参照してください。