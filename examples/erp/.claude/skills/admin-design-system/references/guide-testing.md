# Names of data-testid, and what is left to do for accessibility

Every component has a `data-testid`, and the parts inside it have ids made from it. A test finds what it needs without the words on screen, so it still works in another language.

## How the names are made

| What | Name | Example |
| --- | --- | --- |
| A component | its own name | `data-table` |
| One you named | what you passed | `<DataTable data-testid="orders">` gives `orders` |
| A part | name, then part | `orders-pagination`, `orders-empty`, `confirm-dialog-confirm`, `form-dialog-submit` |
| A part that repeats | name, part, then its id | `orders-row-PO-1042`, `orders-cell-PO-1042-amount` |
| A field in a form | `field-` and its name in the form | `field-name`, `field-name-error` |
| A menu item | `app-shell-nav-` and its address | `app-shell-nav-purchase-orders` |
| A menu item that opens more items | `app-shell-nav-group-` and its address | `app-shell-nav-group-payments` |

Ids come from the data, never from a label. Characters other than letters, digits, `_` and `.` become `-`.

## Name what appears twice

A page with two tables has two times `data-table`. Give each a name of its own:

```tsx
<DataTable data-testid="orders" label="Đơn mua hàng" {...table} />
<Button data-testid="order-add">Tạo đơn</Button>
```

Buttons, inputs and links that you write yourself get one too, named after the thing and what is done to it: `order-add`, `orders-export`. In `renderLink` pass on everything you are given, because the test id is among it.

## An example with Playwright

```ts
await page.getByTestId("orders-select-PO-1042").check()
await page.getByTestId("orders-approve-selected").click()
await expect(page.getByTestId("toast-success")).toBeVisible()
await expect(page.getByTestId("orders-row-PO-1042")).toHaveCount(0)
```

A day in the calendar of `DateInput` or `DateRangePicker` has no test id: use `[data-day="2026-12-22"] button`. Whether something is chosen, open or wrong is in its ARIA attributes: `aria-checked` for a checkbox, a switch or an item in a list, `aria-pressed` for a choice in `SegmentedControl`, `aria-expanded` and `aria-invalid`. A closed select may keep its list on the page, hidden, so check that it is not visible, not that it is gone.

## Accessibility

The components are written to WCAG 2.2 AA and the patterns of the WAI-ARIA Authoring Practices. Before each change is accepted, axe runs on the gallery, the sample screens and every page of this site. Contrast is measured in every preset: 4.5:1 for text and 3:1 for the edge of a field. Windows' contrast themes are checked too.

That is not a certificate: no audit was done, and programs find only part of the problems.

What the project still has to do:

- One `h1` per page, and headings that do not skip a level.
- A name for each table, chart and icon button. TypeScript asks for most of them.
- `lang` on `<html>` follows the language that is shown.
- The words of an error say what to enter.
- Try the main tasks with the keyboard only, and with a screen reader: VoiceOver on a Mac, NVDA on Windows. No program can check that for you.
