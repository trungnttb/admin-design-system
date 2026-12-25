すべてのコンポーネントに`data-testid`があり、中の各部分にはそこから作ったidが付いています。テストは画面の文言に頼らずに要素を見つけられるので、表示言語を変えてもそのまま動きます。

## 命名規則

| 対象 | 名前 | 例 |
| --- | --- | --- |
| コンポーネント | コンポーネント名 | `data-table` |
| 自分で名前を付けたもの | 渡した名前 | `<DataTable data-testid="orders">`なら`orders` |
| 中の部分 | 名前と部分名 | `orders-pagination`、`orders-empty`、`confirm-dialog-confirm`、`form-dialog-submit` |
| 繰り返し現れる部分 | 名前、部分名、その項目のid | `orders-row-PO-1042`、`orders-cell-PO-1042-amount` |
| フォームの入力欄 | `field-`とフォーム内での名前 | `field-name`、`field-name-error` |
| メニュー項目 | `app-shell-nav-`とURL | `app-shell-nav-purchase-orders` |
| 下位の項目を開くメニュー項目 | `app-shell-nav-group-`とURL | `app-shell-nav-group-payments` |

idはデータから作り、ラベルからは作りません。英数字、`_`、`.`以外の文字は`-`に置き換えられます。

## 同じものが2つあるときは名前を付ける

表が2つあるページには、`data-table`も2つあります。それぞれに別の名前を付けてください。

```tsx
<DataTable data-testid="orders" label="Đơn mua hàng" {...table} />
<Button data-testid="order-add">Tạo đơn</Button>
```

自分で書いたボタン、入力欄、リンクにも、対象と操作を表す名前を付けます。例：`order-add`、`orders-export`。`renderLink`では、受け取ったpropsをすべてリンクに渡してください。テスト用のidもその中に含まれています。

## Playwrightの例

```ts
await page.getByTestId("orders-select-PO-1042").check()
await page.getByTestId("orders-approve-selected").click()
await expect(page.getByTestId("toast-success")).toBeVisible()
await expect(page.getByTestId("orders-row-PO-1042")).toHaveCount(0)
```

`DateInput`と`DateRangePicker`のカレンダーの日付にはテスト用のidがないので、`[data-day="2026-12-22"] button`で探します。選択中か、開いているか、エラーかは、ARIA属性で確認できます。チェックボックス、スイッチ、リストの項目は`aria-checked`、`SegmentedControl`の選択肢は`aria-pressed`、そのほかに`aria-expanded`と`aria-invalid`があります。セレクトは閉じた後もリストが非表示のままDOMに残ることがあるため、要素が存在しないことではなく、表示されていないことを確認してください。

## アクセシビリティ

コンポーネントは、WCAG 2.2 AAとWAI-ARIA Authoring Practicesのパターンに沿って作られています。変更を取り込む前に、ギャラリー、サンプル画面、このサイトの全ページに対してaxeを実行します。コントラスト比もすべてのプリセットで測定し、文字は4.5:1以上、入力欄の枠線は3:1以上であることを確認します。Windowsのコントラストテーマでの表示も確認しています。

ただし、これは適合を証明するものではありません。専門家による監査は受けておらず、自動チェックで見つかるのは問題の一部だけです。

次の点は、プロジェクト側で対応してください。

- `h1`は1ページに1つにし、見出しのレベルを飛ばさない。
- 表、グラフ、アイコンだけのボタンに名前を付ける。ほとんどはTypeScriptが必須項目として求めます。
- `<html>`の`lang`を表示中の言語に合わせる。
- エラーの文章で、何を入力すべきかを伝える。
- 主な作業を、キーボードだけの操作とスクリーンリーダーで試す。MacではVoiceOver、WindowsではNVDAを使います。この確認は、プログラムでは代替できません。
