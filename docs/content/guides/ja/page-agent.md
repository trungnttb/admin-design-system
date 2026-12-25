AIがWebアプリを操作するときは、ページ全体を読み、1か所を押し、またページ全体を読むのが普通です。`page-agent`を使うと、ボタンや入力欄の名前の一覧と、複数の操作をまとめて実行するツールをAIに渡せます。AIは利用者と同じボタンや入力欄を使うので、アプリの入力チェックやメッセージもそのまま働きます。

新しく小さな機能です。まずは社内向けのアプリで試してください。

## インストール

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/page-agent.json --overwrite
```

`src/lib/page-agent.ts`が1つ追加されます。パッケージは増えません。アプリの枠組みで一度だけ呼び出します。

```ts
import { useEffect } from "react"

import { createPageAgent, offerPageAgent } from "@/lib/page-agent"

export function usePageAgent() {
  useEffect(() => offerPageAgent(createPageAgent({ allow: ({ reason }) => window.confirm(`AIに次の操作を許可しますか：${reason}`) })), [])
}
```

`offerPageAgent`は[WebMCP](https://github.com/webmachinelearning/webmcp)を使います。これは、ページがブラウザーのAIにツールを渡すための仕様案です。対応していないブラウザーでは何も起こりません。独自のアシスタントを作る場合は、`createPageAgent()`の`look`、`read`、`act`を直接呼び出せます。

## AIが使えるツール

| ツール | 内容 |
| --- | --- |
| `page_look` | ボタンや入力欄の名前と値、表の行、メッセージを一覧にします |
| `page_read` | ページ、または開いているダイアログの文章を読みます |
| `page_act` | 複数の操作を順番に実行し、失敗した時点で止まり、変わった部分を返します |

1回の呼び出しで、フォームの入力から送信まで行えます。

```json
{ "steps": [
  { "id": "field-vendor", "value": "Thép Minh Khoa" },
  { "id": "field-department", "value": "production" },
  { "id": "order-form-submit" }
] }
```

`id`は[自動テスト](/docs/testing)で説明している`data-testid`です。自動テストができるページなら、AIも操作できます。

## 人に確認する操作

重要なボタンには`data-agent-confirm`を付け、何をするボタンかを書きます。空にすると、ボタンの文字を使います。

```tsx
<Button data-testid="orders-approve-selected" data-agent-confirm="">3件を承認</Button>
```

- `ConfirmDialog`の確認ボタンには、最初から付いています。
- `allow`を渡さない場合、印の付いた操作はすべて拒否されます。
- 確認には`window.confirm`のような、ページの外にあるものを使ってください。ページ内のダイアログでは、AIが自分で許可のボタンを押せてしまいます。
- `data-agent-secret`を付けた値は、AIが読むことも入力することもできません。パスワード、カード番号、ワンタイムコード、`SecretValue`の値は最初から対象です。
- `data-agent-hidden`を付けた部分は、AIにはまったく見えません。

これらの印が効くのは、上のツールを使うAIだけです。ブラウザー全体を操作できるAIは、どのボタンも押せます。利用者の場合と同じように、サーバーですべてのリクエストの権限を確認してください。

## 測定結果

[ERPのサンプル](https://github.com/trungnttb/admin-design-system/tree/main/examples/erp)で2つの作業を3回ずつ行いました。2026年12月25日に、Claude Code CLIからClaude Sonnetを使って測定した中央値です。作業後のページを読み取って確認し、12回すべて正しく完了していました。

| 作業 | 方法 | 呼び出し回数 | トークン | 秒 | 費用 |
| --- | --- | --- | --- | --- | --- |
| 注文を入力して送信 | ブラウザー操作ツール | 11 | 207,600 | 24.2 | 0.141 USD |
| 注文を入力して送信 | `page-agent` | 2 | 14,331 | 7.5 | 0.021 USD |
| 24件のうち2件を承認 | ブラウザー操作ツール | 5 | 79,443 | 12.3 | 0.093 USD |
| 24件のうち2件を承認 | `page-agent` | 3 | 22,724 | 7.4 | 0.027 USD |

ブラウザー操作ツールは、この測定のために作った簡単なものです。ページ構造の取得、クリック、文字入力、キー操作があり、毎回新しいページ構造を返します。別のツールでは結果が変わります。トークンにはキャッシュから読み取った分も含みます。ツールは直接呼び出しており、WebMCPに対応したブラウザーではまだ試していません。もう一度測定するには`examples/erp/scripts/measure-agent.mjs`を実行します。

## できないこと

- ファイルの選択、ドラッグ、カレンダーでの日付の選択。日付は入力欄に直接入力します。
- バックグラウンドのタブで`Select`を開くこと。ブラウザーが画面を描画しないため、一覧が開きません。その場合は理由を返します。
- 顧客が書いたメモなど、AIに命令しようとする文章を防ぐこと。ツールは内容が信頼できないことをAIに伝えますが、それだけに頼らないでください。
