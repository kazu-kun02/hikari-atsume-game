# Supabase版セットアップ

このフォルダには、Supabaseランキングに対応した最新のゲーム本体、ランキング用SQL、セーブデータ削除ツールがあります。

## ランキングのセットアップ

1. Supabaseでプロジェクトを作成します。
2. `supabase_leaderboard_setup.sql` の全体をSupabase Dashboardの **SQL Editor** に貼り付けて実行します。既存テーブルがある場合は行を保持しながら移行します。再実行もできます。
3. `index.html` の `SUPABASE_URL` と `SUPABASE_ANON_KEY` が自分のプロジェクトのProject URLと **publishable key** になっていることを確認します。この版には、現在のゲーム用Project URLとユーザー提供のpublishable keyを設定済みです。
4. `index.html` を静的ウェブホストに配置して公開します。
5. 必要なら `delete-save.html` も同じウェブサイト上に配置します。ゲーム本体と削除ツールは同じオリジン（URLのschemeとホスト）から開いてください。

ブラウザに置くのはpublishable keyだけです。`service_role` / secret keyをHTMLに入れないでください。

## セーブデータ削除ツール

`delete-save.html` は現在のゲームのlocalStorageセーブ（`hikari-atsume-game-v4`）だけを消します。Supabaseに登録済みのランキング行は削除されません。削除前に確認し、保存領域にアクセスできない場合はエラーを表示します。

## 注意

- セーブデータはブラウザのlocalStorageに保存されます。削除ツールとゲームのURLはschemeとホストを一致させてください。
- ランキングは公開・匿名投稿のカジュアルな仕組みです。player IDやクライアント上の点数は複製・改変できるため、強い本人確認やチート防止にはなりません。
- `player_id`が未設定の既存ランキング行は移行後もそのまま残ります。新しいゲームセーブからの記録は、そのセーブのIDで上書きされます。
