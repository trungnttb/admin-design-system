## 必要なもの

React 19、Tailwind CSS v4、Base UI版のshadcn/uiが必要です。Radix版のshadcn/uiを使っているプロジェクトは、先にBase UI版へ移行してください（[アップデート](/docs/updating)を参照）。新しいプロジェクトでは、次のコマンドを実行します。

```bash
npx shadcn@latest init -t vite -b base
```

## starterをインストールする

`starter`には、どのアプリにも必要なページの枠組み、表、絞り込み、フォーム、メッセージと、3言語のラベルが入っています。プロジェクトのフォルダーで次のコマンドを実行します。

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite
```

`--overwrite`を付けないと、既存のファイルごとに確認を求められて止まります。このURLからは、常に最新のリリースがインストールされます。以前のバージョンを入れる方法は[アップデート](/docs/updating)を参照してください。

## プロジェクトの見た目を決める

`src/appearance-config.ts`を作成します。

```ts
import type { AppearanceConfig } from "@/lib/appearance"

export const appearanceConfig: AppearanceConfig = {
  storageKey: "hr.appearance",
  defaults: { preset: "blue", ground: "tinted" },
}
```

`storageKey`はlocalStorageのキーです。ドメインとポートが同じアプリはlocalStorageを共有するため、アプリごとに別のキーを付けます。同じキーを使うと、別のアプリで選んだ設定が適用されてしまいます。

## アプリに組み込む

ページを開いた直後に色が切り替わって見えないように、`src/main.tsx`で、最初の描画の前に`applyAppearance`を呼び出します。

```tsx
import { createRoot } from "react-dom/client"

import { AppToaster } from "@/components/app-toaster"
import { AppearanceProvider } from "@/components/appearance-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { applyAppearance, loadAppearance } from "@/lib/appearance"
import { uiLabels } from "@/lib/labels"

import App from "./App"
import { appearanceConfig } from "./appearance-config"
import "./index.css"

applyAppearance(loadAppearance(appearanceConfig))

createRoot(document.getElementById("root")!).render(
  <AppearanceProvider config={appearanceConfig}>
    <TooltipProvider>
      <App />
      <AppToaster labels={uiLabels.ja.toaster} />
    </TooltipProvider>
  </AppearanceProvider>
)
```

続いて、[App shell](/components/app-shell)でページの枠組みを作ります。

## コンポーネントを1つだけ追加する

インストールコマンドは各コンポーネントのページにあります。グラフの場合は次のとおりです。

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/charts.json --overwrite
```

## AI向けのドキュメントを追加する

Claude Codeを使う場合は、`ai.json`もインストールすると、これらのコンポーネントを正しく使えるようになります。[AIと使う](/docs/ai)を参照してください。
