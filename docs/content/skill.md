---
name: admin-design-system
description: Builds and changes screens of an admin app with the Admin Design System (React, Tailwind CSS v4, shadcn/ui on Base UI) - which component to use, its props, working examples and the rules for colours, labels and states. Use before writing or editing any UI in this project - a page, table, filter, form, dialog, chart, dashboard, settings, sign-in page, toast, empty or error state. Dùng khi người dùng nói "làm màn hình", "thêm trang", "thêm bảng", "làm form", "thêm bộ lọc", "vẽ biểu đồ", "sửa giao diện", "đổi màu", "dashboard".
---

# Admin Design System {{version}}

Components are copied into this project's source by the shadcn CLI. Read the reference of a component before using it: the
props are strict, and several are required.

## Steps

1. Find the parts of the screen in the table below. Read `references/<id>.md` for each one you will use: import paths, a working example, rules and every prop.
2. The table lists everything there is, not what this project has. Compare the import paths with `ls src/components src/hooks src/lib`, and install what is missing (see Installing).
3. Build the page from those parts. Write new markup only for what no part covers.
4. Finish with “When you are done” below.

## Rules

- **Use the component that exists.** A list is `DataTable`, not a `<table>`. A state is `StatusBadge`, not a coloured `<span>`. Nothing to show is `EmptyState`. A message after an action is `notify`, not `alert`.
- **Never edit an installed file** (the ones named in the references, and `src/components/ui`). The next update replaces them. Pass `className` for layout, or wrap the component in one of the project's own.
- **No words inside components.** Common labels come from `uiLabels[locale].<key>`; `references/guide-languages.md` lists the keys, and the example of each component shows its own. The project's own words come from its dictionary. Do not write a second set of labels.
- **Colours are tokens**: `bg-card`, `text-muted-foreground`, `border`, `bg-primary`. Never `bg-blue-500`, a hex value, or a `dark:` colour. States use `success`, `warning`, `danger`, `neutral`, only through `StatusBadge` and the like.
- **The page holds the state.** Filters, sorting and page number go in the URL, selection in the page. Most examples use `useState` to stay short; `references/guide-list-page.md` shows the URL. Two things save themselves in the browser: `useHiddenColumns` and the appearance.
- **Changing a token in the project** takes `!important`: `:root { --success: … !important }`. Without it nothing happens. `references/guide-theming.md` says why.
- **`renderLink` returns the router's link**: `renderLink={({ href, ...rest }) => <Link to={href} {...rest} />}`. Spread `rest`: it carries the class, `aria-current` and `data-testid`. To write it once: `import type { RenderLink } from "@/lib/link"`.
- **Everything a person can press or fill in has a `data-testid`.** Components bring their own. Name a component that appears twice on a page (`<DataTable data-testid="orders">`), and every `Button`, `Input` and link of the page itself after the thing and the action: `order-add`, `orders-export`, `` `orders-view-${order.code}` ``. Build it from ids, never from a label. `references/guide-testing.md` says how the names are made.
- **WCAG 2.2 AA** is the aim. One `h1` per page and no skipped heading level. A real `<button>` or `<a>`, never a `<div onClick>`. An icon button has an `aria-label`. Everything works with the keyboard alone, and colour never carries a meaning by itself.
- **`@/components/ui` is shadcn on Base UI**, not Radix. Most examples on the web and in your memory are for Radix, and some of their mistakes compile. `references/guide-base-ui.md` has the differences; read it before writing a menu, a select, a toggle group or a dialog by hand.
- **Dates are ISO text** (`"2026-12-22"`), numbers are numbers. Format them for display with `formatDate` and `formatNumber` from `@/lib/form-values` and an Intl tag such as `"vi-VN"`.
- **Every list has an empty, a loading and an error state.** Say why it is empty and what to do next. While data loads: `loading` on `DataTable`, `StatCard` and `ChartCard`; for every other component its shape from `skeletons` inside a `LoadingGroup`. For `lazy` code: the matching shape from `skeletons` as the `Suspense` fallback, never a spinner over the whole page.
- **One primary button per screen.** The others are `variant="outline"` or `"ghost"`. Labels are a verb with its object: "Duyệt 3 đơn", not "OK".
- **A row's actions** go in a `DropdownMenu`; see “A menu for each row” in `references/data-table.md`. A dialog opened from it gives the focus back by itself.
- **Show that it is saving with `pending`** on `ConfirmDialog` and `FormDialog`. On a button of the page use `aria-disabled` and ignore the press: `disabled` drops the keyboard focus.
- **An app with `@/lib/page-agent` lets an AI use its pages.** Mark a button whose step matters with `data-agent-confirm`, and a value that must not be read with `data-agent-secret`. See `references/guide-page-agent.md`.
- **Undo instead of asking**: a step that can be undone runs at once with an undo in the toast. `ConfirmDialog` is for what cannot be undone.

## Wrong and right

```tsx
// Wrong: own table, colour codes, words that exist already
<table className="w-full"><tr className="bg-gray-100">…</tr></table>
<span className="rounded bg-red-100 text-red-700">Quá hạn</span>
<DataTable labels={{ previous: "Trang trước", next: "Trang sau" }} … />

// Right
<DataTable label="Đơn mua hàng" labels={uiLabels.vi.dataTable} empty={<EmptyState title="Chưa có đơn nào" />} … />
<StatusBadge tone="danger" icon={Clock}>Quá hạn 2 ngày</StatusBadge>
```

```tsx
// Wrong: a field without its label, hint and error
<Input {...register("price")} />

// Right: FormField wires up the id, error and aria attributes
<FormField control={control} name="price" label="Đơn giá">
  {(props) => <NumberInput {...props} locale="vi-VN" unit="VND" />}
</FormField>
```

## A typical list page

Start from `references/guide-list-page.md`: `PageHeader` (title, one main action), `StatCard`s if there are figures, `FilterBar`,
`DataTable`. A quick look at a row opens `DetailPanel`; adding a record with up to about ten fields opens `FormDialog`. Leave `gap-6`
between these blocks. Own panels are `rounded-xl border bg-card p-4`; `DataTable`, `ChartCard` and `StatCard` bring their own.
All of it is inside `AppShell`, which the project sets up once in its layout.

```tsx
// Wrong: Radix. asChild does not exist, and an onSelect on a menu item never runs
<Button asChild><Link to="/orders/new">Tạo đơn</Link></Button>
<DropdownMenuItem onSelect={remove}>Xóa</DropdownMenuItem>

// Right: Base UI. A link takes the classes of a button and stays a link
<Link to="/orders/new" data-testid="order-add" className={cn(buttonVariants())}>Tạo đơn</Link>
<DropdownMenuItem data-testid="order-delete" onClick={remove}>Xóa</DropdownMenuItem>
```

`Button`, `Input`, `Card`, `Switch` and the rest of `@/components/ui` are shadcn's own, unchanged. An icon in a button takes
`data-icon="inline-start"` and no size class.

## Components

{{components}}

## Guides

{{guides}}

## When you are done

1. **Type-check, lint and test** with the project's own scripts. When `tsconfig.json` has `"files": []` and `references`, `tsc --noEmit` checks nothing: run `tsc -b`.
2. **Write or extend a test** for what the screen does, if the project has tests. Find controls by `data-testid`, never by their words.
3. **Open the page and use it**: light and dark, 400px wide, with the keyboard alone, and in its empty, loading and error states. Open every menu and dialog once, because some mistakes compile and show only then.
4. **Read your own diff.** Nothing changed under the installed files, and no colour code, `any` or text that is not in the dictionary is left in it.
5. **Report** each command you ran and its result, what you could not check, and anything here that was wrong or missing. Never say that something works when you have not run it.

When a component itself seems wrong, do not edit the installed file. Work around it in the page, say so in the report, and offer to open an issue at https://github.com/trungnttb/admin-design-system/issues. Open it only after a yes.

## Installing

From the project's folder:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/<id>.json --overwrite
```

The command never deletes a file: the changelog names those to remove. `--overwrite` replaces shadcn's files in `src/components/ui` too. Commit first, and look at `git diff` afterwards.
