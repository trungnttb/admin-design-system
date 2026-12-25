ERP、人事、レポートなどの管理画面を作るための共通の土台です。色はプロジェクトごとに変えられますが、レイアウト、状態の表示、操作方法は共通です。1つのアプリに慣れた人は、別のアプリもすぐに使えます。

## 含まれるもの

- **色と見た目**：ライト、ダーク、8つのプリセットと、プロジェクトのブランドカラー用のプリセット。スタイルは標準とmacOSの2種類です。ユーザーは[Theme Customizer](/components/appearance)で変更できます。
- **コンポーネント**：ページの枠組み、表、フォームからグラフまで48種類。[一覧はこちら](/components)。
- **ベトナム語、英語、日本語のラベル**：コンポーネントに渡すラベルを用意しています。[多言語対応](/docs/languages)を参照してください。
- **サンプル画面32種類**：リポジトリの`screens/`フォルダーにあります。作りたい画面に近いものをコピーして使います。
- **完成したアプリ**：[ERP Admin](/examples/erp/)では、発注、仕入先、在庫、シフトの管理をサンプルデータで試せます。ソースは`examples/erp/`にあります。

## 仕組み

これはshadcnのレジストリで、npmパッケージではありません。インストールコマンドがソースをプロジェクトにコピーするので、コードをすべて読むことができ、実行時に外部のサーバーに依存することもありません。

コピーされたファイルは編集しないでください。次のアップデートで上書きされます。小さな調整には`className`を渡します。大きく変える場合は、インストールしたコンポーネントを包む独自のコンポーネントをプロジェクト側に作ります。

## 採用する前に確認すること

- Viteなどで作る、ブラウザ側で描画するアプリを対象にしています。サーバーでの描画もテストで確認していますが、Next.jsのApp Routerで使った実績はありません。使う場合は、先頭に`"use client"`を書いたファイルから呼び出してください。
- 左から右に書く言語だけに対応しています。
- 検索できる選択欄は、すべての選択肢をメモリに読み込みます。数百件なら快適ですが、5,000件では1文字入力するたびに1秒近くかかります。サーバーで検索する選択欄はまだありません。`DataTable`はサーバー側のページ分割に対応しています。
- 自動チェックはChromeだけで行っています。Safari、Firefox、スクリーンリーダーでは確認していません。

## どのコンポーネントを使うか

| やりたいこと | 使うもの |
| --- | --- |
| 一覧を処理する | [Filters](/components/filters)と、その下に[Data table](/components/data-table) |
| 1行の内容をすぐに確認する | [Detail panel](/components/detail-panel) |
| 1件のデータを表示する | [Page header](/components/page-header)、[Steps](/components/steps)、[Activity timeline](/components/activity-timeline) |
| データを入力する | [Form](/components/form)。項目が10個程度までなら[Form dialog](/components/form-dialog) |
| 数値を見せる | [Stat card](/components/stat-card)、続けて[Charts](/components/charts) |
| 操作の結果を伝える | [Toast](/components/feedback) |
| 元に戻せない操作の前に確認する | [Confirm dialog](/components/confirm-dialog) |
| メールや会話 | [Split view](/components/split-view)と[Chat](/components/chat) |

例の中の文章はサンプルデータなので、このサイトの表示言語を変えてもベトナム語のままです。
