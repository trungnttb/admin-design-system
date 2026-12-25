`components/ui`のファイルは、[Base UI](https://base-ui.com)版のshadcn/uiです。0.1まではRadix版でした。Web上の例やAIが記憶で書くコードの多くは、今もRadix向けです。このデザインシステムのコンポーネントは以下の点にすべて対応済みなので、`components/ui`を直接使うときだけ注意してください。

## ボタンの見た目をしたリンク

リンクにボタンのクラスを付けます。`Button`の中には入れないでください。別のページを開くリンクなのに、スクリーンリーダーがボタンと読み上げてしまいます。

```tsx
<Link to="/orders/new" data-testid="order-add" className={cn(buttonVariants({ variant: "outline" }))}>
  {t.newOrder}
</Link>
```

`cn()`は必須です。バリアントで置き換えられるクラスを取り除きます。

## フォームを送信するボタン

`type="submit"`を必ず書きます。`type`のない`Button`は普通のボタンになりました。コンパイルは通りますが、押してもフォームは送信されません。

## 別のコンポーネントをトリガーにする

`asChild`はありません。要素を`render`に渡し、中身はchildrenに書きます。

```tsx
<DropdownMenuTrigger render={<Button data-testid="order-actions" variant="ghost" size="icon" aria-label={t.actions} />}>
  <MoreHorizontal aria-hidden />
</DropdownMenuTrigger>
```

## メニュー

```tsx
<DropdownMenuContent>
  <DropdownMenuGroup>
    <DropdownMenuLabel>{t.order}</DropdownMenuLabel>
    <DropdownMenuItem data-testid="order-delete" onClick={remove}>{t.delete}</DropdownMenuItem>
  </DropdownMenuGroup>
</DropdownMenuContent>
```

- 項目の処理は`onClick`に書きます。`onSelect`はコンパイルは通りますが、実行されません。
- `DropdownMenuLabel`は`DropdownMenuGroup`の中に置きます。外に置くと、メニューを開いたときにReactがエラーになり、ページが真っ白になります。
- チェックボックスとラジオの項目を選んでも、メニューは開いたままです。閉じるには`closeOnClick`を付けます。

## セレクトとトグルグループ

```tsx
<Select items={options} value={value || null} onValueChange={(next) => setValue(next ?? "")}>
```

- `items`（`{ value, label }[]`）がないと、閉じたセレクトにはラベルではなく値が表示されます。`SelectInput`は対応済みです。
- `ToggleGroup`は、1つだけ選ぶ場合も配列を受け取り、配列を返します。少数の選択肢から1つ選ぶなら`SegmentedControl`を使います。

## フォーカスと閉じる操作

- コンテンツの`initialFocus`と`finalFocus`で、開いたときと閉じたときのフォーカスの移動先を指定します。
- `onOpenChange`は閉じる理由も受け取り、閉じるのを取り消せます。

```tsx
<Dialog
  open={open}
  onOpenChange={(next, details) => {
    if (details.reason === "escape-key" && dirty) return details.cancel()
    setOpen(next)
  }}
>
```

## カレンダー

Base UI版のshadcnの`Calendar`では、矢印キーを押しても日付の間をフォーカスが移動しません。`DateInput`と`DateRangePicker`は対応済みです。`Calendar`を直接使うときは、これらと一緒にインストールされる`CalendarDay`を渡してください。

```tsx
<Calendar mode="single" components={{ DayButton: CalendarDay }} … />
```

## 状態に応じたスタイル

状態は属性の有無で表されます。`data-open:`、`data-checked:`、`data-pressed:`、`data-active:`、`data-disabled:`を使います。`data-[state=open]:`は効きません。トリガーの幅は`var(--anchor-width)`です。
