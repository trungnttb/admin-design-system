コンポーネントの色は、すべてCSS変数です。プリセットやライト / ダークを切り替えると変数の値が変わりますが、コンポーネント自体は変わりません。

## 初期設定と、ユーザーが選べる項目

`src/appearance-config.ts`で指定します。

```ts
export const appearanceConfig: AppearanceConfig = {
  storageKey: "erp.appearance",
  defaults: { style: "macos", preset: "blue" },
  presets: ["neutral", "blue", "coffee", "midnight"],
}
```

| 項目 | 値 |
| --- | --- |
| `style` | `default`、`macos` |
| `preset` | `brand`、`neutral`、`teal`、`blue`、`plum`、`forest`、`amber`、`coffee`、`midnight` |
| `mode` | `light`、`dark`、`system` |
| `ground` | `plain`：ページの背景がカードと同じ色。`tinted`：グレーの背景に白いカード。標準スタイルでのみ有効 |
| `glass`、`motion` | `on`、`off`。macOSスタイルでのみ有効 |
| `font` | `inter`、`be-vietnam-pro`、`ibm-plex-sans` |
| `scale` | `sm`、`md`、`lg` |
| `radius` | `none`、`sm`、`md`、`lg` |
| `density` | `comfortable`、`compact` |
| `layout` | `centered`、`full` |
| `navbar` | `sticky`、`floating`、`static` |
| `sidebarVariant` | `sidebar`、`inset`、`floating` |
| `sidebarMode` | `expanded`、`icon`、`hidden` |

`coffee`と`midnight`は、背景、線、文字の色も変えます。他のプリセットで変わるのは、主にメインカラーです。

## ブランドカラーを使う

プロジェクトの`index.css`で3つの変数を指定し、`presets`に`"brand"`を追加します。

```css
:root {
  --brand: oklch(0.5 0.14 35);
  --brand-dark: oklch(0.78 0.12 40);
  --brand-hue: 35;
}
```

`--brand`は、ボタンの文字を読めるように、白とのコントラスト比を4.5:1以上にします。`--brand-dark`は、ダークモード用の明るめの色です。`--brand-hue`は、背景にわずかに混ぜる色相です。

最初からこの色で表示するには、`defaults.preset`も`"brand"`にします。

3つとも指定してください。`--brand-hue`がないと背景がわずかに青みを帯び、`--brand`がないとメインカラーは黒になります。

プロジェクト独自の色を設定できるのは`brand`だけで、プリセットの一覧は固定です。新しいプリセットは、プロジェクトではなくデザインシステムに追加します。

## 変数を1つだけ変える

プロジェクトの`index.css`に、ライト用とダーク用の値を`!important`付きで書きます。

```css
:root {
  --success: oklch(0.45 0.13 150) !important;
  --border: oklch(0.88 0.01 250) !important;
}
.dark {
  --success: oklch(0.84 0.14 150) !important;
  --border: oklch(1 0 0 / 14%) !important;
}
```

`!important`がないと、値は変わりません。同じファイルにshadcnが作る`:root`の指定で上書きされないように、デザインシステムは詳細度の高いセレクターで変数を設定しているためです。`--radius`や`--row-height`を変えると、ユーザーがTheme Customizerで選んだ値も効かなくなります。その場合は、該当する項目を`hide`で非表示にしてください。

文字と背景のコントラスト比は4.5:1以上、入力欄の枠線（`--field`）は3:1以上にします。プロジェクトで決めた色は、自動ではチェックされません。

独自のフォントも、インポートしたうえで同じように指定します。

```css
:root { --app-font: "Source Sans 3 Variable" !important; }
```

## プロジェクトのコードで色を使う

カラーコードは書かず、変数名に対応するクラスを使います。

```tsx
<p className="text-muted-foreground">5分前に更新</p>
<div className="rounded-xl border bg-card p-4">…</div>
```

- `primary`は、主要ボタンと選択中の項目に使います。画面の大部分は、背景、文字、線の色にします。
- `success`、`warning`、`danger`、`neutral`は状態を表す色で、どのプリセットでも同じです。
- `chart-1`は実績、`chart-2`は比較対象に使います。異なるグループには`series-1`〜`series-5`を使います。

## macOSスタイル

カプセル型のボタン、半透明のメニュー、何層にも重ねた影、短いスプリングアニメーションが特徴です。半透明になるのは、サイドバー、トップバー、メニュー、ダイアログ、メッセージなど、他の内容の上に重なるものだけです。ガラス効果とアニメーションは、ユーザーがそれぞれオフにできます。
