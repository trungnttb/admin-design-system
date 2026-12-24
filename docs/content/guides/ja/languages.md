コンポーネントのコードには、スクリーンリーダー用のラベルも含めて、文言を直接書いていません。文言はすべて、`labels`や`title`などのpropsで渡します。

## 用意されているラベル

`uiLabels`には、共通のラベルがベトナム語、英語、日本語で入っています。`InlineEdit`、`DateRangePicker`、`PlanTable`と、`FileUpload`の`hint`は内容によって文言が変わるため、プロジェクト側で用意します。

```tsx
import { uiLabels } from "@/lib/labels"

const ui = uiLabels[locale]

<DataTable labels={ui.dataTable} … />
<FilterBar labels={ui.filterBar} … />
```

一部のラベルだけを変えたいときは、そのラベルだけを上書きします。

```tsx
<DataTable labels={{ ...ui.dataTable, selectRow: (code) => `注文${code}を選択` }} … />
```

## ユーザーが言語を切り替えられるようにする

トップバーに[言語メニュー](/components/top-bar)を置きます。言語を切り替えるときは`document.documentElement.lang`も更新してください。ブラウザとスクリーンリーダーがページの言語を正しく判断できます。

## 数値と日付

コンポーネントは`vi-VN`、`en-GB`、`ja-JP`などの`locale`を受け取り、その地域の形式で数値と日付を表示します。

- ベトナム語：186.400.000、22/12/2026
- 日本語：186,400,000、2026/12/22
- `DateInput`と`DateRangePicker`には、カレンダーの表示用に`calendarLocale`も渡します。値は`react-day-picker/locale`からインポートします。

日付には、タイ語、ペルシャ語、アラビア語でも、常に西暦と0〜9の数字を使います。表示されている値をそのまま入力できるようにするためです。26の地域について、表示した日付と数値を読み戻すテストがあります。`MonthCalendar`の週の始まりは、`locale`の地域の習慣に従います。

## 右から左に書く言語

対応していません。アラビア語やヘブライ語でも、レイアウト、矢印、サイドパネルは左から右のままです。

## 日本語のフォント

選択できる3つのフォントには、日本語の文字が含まれていません。ページの`lang`が`ja`のとき、`design-system.css`は日本語の文字を端末にあるフォント（ヒラギノ角ゴ、游ゴシック、Noto Sans JP）で表示します。

## 別の言語を追加する

プロジェクトのコードに、型が`UiLabels`のオブジェクトを作ります。足りないラベルがあれば、TypeScriptがエラーを出します。

```ts
import type { UiLabels } from "@/lib/labels"

export const ko: UiLabels = { … }
```
