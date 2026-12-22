# ひかりあつめゲーム

このリポジトリ直下の `index.html` は、Supabaseランキング対応のゲーム本体です。
`delete-save.html` は同じサイトに配置するセーブデータ削除ツール、
`supabase_leaderboard_setup.sql` はランキングテーブルのセットアップ・移行用SQLです。

## Supabase版のセットアップ

1. Supabaseでプロジェクトを用意します。
2. `supabase_leaderboard_setup.sql` の全体をSupabase Dashboardの **SQL Editor** で実行します。
   既存テーブルがある場合は行を保持して移行し、再実行にも対応しています。
3. `index.html` 内の `SUPABASE_URL` と `SUPABASE_ANON_KEY` がプロジェクトのProject URLと
   **publishable key** になっていることを確認します。現在の設定値はこのゲーム用です。
4. `index.html` を静的ウェブホストに配置します。削除ツールを使う場合は
   `delete-save.html` も同じオリジン（URLのschemeとホスト）に配置します。

ブラウザ用HTMLに `service_role` / secret keyを設定しないでください。

## GAS版

Apps ScriptとGoogleスプレッドシートでランキングを保存する別版は [`gas/`](gas/) にあります。
セットアップ手順は [`gas/README.md`](gas/README.md) を参照してください。

## 注意

- セーブはブラウザのlocalStorageに保存されます。ゲームと削除ツールは同じオリジンから開いてください。
- 削除ツールが削除するのはゲーム内セーブのみです。Supabaseに登録したランキング行は残ります。
- 匿名の公開ランキングであり、player IDやクライアント上の点数の複製・改変を防止しません。
- `player_id`が未設定の既存ランキング行はそのまま残ります。新しいセーブからの記録は、そのIDで更新されます。