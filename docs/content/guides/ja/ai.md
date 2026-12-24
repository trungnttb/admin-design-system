AIは推測で画面を作ると間違えます。既にある表を作り直したり、存在しないpropsを使ったり、カラーコードを直接書いたりします。それを防ぐため、すべてのコンポーネントにAI向けのドキュメントがあります。インポート方法、ルール、動作する例、全propsをまとめています。

## Claude Code：プロジェクトにスキルをインストールする

プロジェクトのフォルダーで次のコマンドを実行します。

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/ai.json --overwrite
```

`.claude/skills/admin-design-system`が作成されます。画面の作成を依頼すると、Claude Codeが自動で読み込みます。まず共通ルールとコンポーネントの一覧を読み、各コンポーネントのドキュメントは必要なときだけ開くので、トークンの使用量を抑えられます。

デザインシステムをアップデートしたら、このコマンドをもう一度実行してください。ドキュメントがインストール済みのバージョンと一致します。

## その他のAIツール

AIツールに、次のいずれかのURLを渡します。

| URL | 内容 |
| --- | --- |
| [`llms.txt`](/llms.txt) | [llmstxt.org](https://llmstxt.org)の形式に沿ったページの一覧 |
| [`llms-full.txt`](/llms-full.txt) | 全ドキュメントを1つにまとめたファイル |
| [`components/data-table.md`](/components/data-table.md) | 1つのコンポーネントのMarkdown。どのコンポーネントも、ページのURLに`.md`を付けると表示できます |

各コンポーネントのページには、チャットに貼り付けるための「AI用にコピー」ボタンがあります。

## ドキュメントの生成元

propsはコンポーネントのTypeScriptから取得し、例はこのサイトで実際に動いているファイルそのものです。`npm run build`を実行すると、すべて再生成されます。AI向けドキュメントがソースより古い場合は、テストが失敗します。
