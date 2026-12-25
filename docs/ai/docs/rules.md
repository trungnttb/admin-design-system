# Admin Design System 0.2.0-dev

Components are copied into this project's source by the shadcn CLI. Read the reference of a component before using it: the
props are strict, and several are required.

## Steps

1. Find the parts of the screen in the table below. Read `https://trungnttb.github.io/admin-design-system/components/<id>.md` for each one you will use: import paths, a working example, rules and every prop.
2. The table lists everything there is, not what this project has. Compare the import paths with `ls src/components src/hooks src/lib`, and install what is missing (see Installing).
3. Build the page from those parts. Write new markup only for what no part covers.
4. Finish with “When you are done” below.

## Rules

- **Use the component that exists.** A list is `DataTable`, not a `<table>`. A state is `StatusBadge`, not a coloured `<span>`. Nothing to show is `EmptyState`. A message after an action is `notify`, not `alert`.
- **Never edit an installed file** (the ones named in the references, and `src/components/ui`). The next update replaces them. Pass `className` for layout, or wrap the component in one of the project's own.
- **No words inside components.** Common labels come from `uiLabels[locale].<key>`; `https://trungnttb.github.io/admin-design-system/docs/languages.md` lists the keys, and the example of each component shows its own. The project's own words come from its dictionary. Do not write a second set of labels.
- **Colours are tokens**: `bg-card`, `text-muted-foreground`, `border`, `bg-primary`. Never `bg-blue-500`, a hex value, or a `dark:` colour. States use `success`, `warning`, `danger`, `neutral`, only through `StatusBadge` and the like.
- **The page holds the state.** Filters, sorting and page number go in the URL, selection in the page. Most examples use `useState` to stay short; `https://trungnttb.github.io/admin-design-system/docs/list-page.md` shows the URL. Two things save themselves in the browser: `useHiddenColumns` and the appearance.
- **Changing a token in the project** takes `!important`: `:root { --success: … !important }`. Without it nothing happens. `https://trungnttb.github.io/admin-design-system/docs/theming.md` says why.
- **`renderLink` returns the router's link**: `renderLink={({ href, ...rest }) => <Link to={href} {...rest} />}`. Spread `rest`: it carries the class, `aria-current` and `data-testid`. To write it once: `import type { RenderLink } from "@/lib/link"`.
- **Everything a person can press or fill in has a `data-testid`.** Components bring their own. Name a component that appears twice on a page (`<DataTable data-testid="orders">`), and every `Button`, `Input` and link of the page itself after the thing and the action: `order-add`, `orders-export`, `` `orders-view-${order.code}` ``. Build it from ids, never from a label. `https://trungnttb.github.io/admin-design-system/docs/testing.md` says how the names are made.
- **WCAG 2.2 AA** is the aim. One `h1` per page and no skipped heading level. A real `<button>` or `<a>`, never a `<div onClick>`. An icon button has an `aria-label`. Everything works with the keyboard alone, and colour never carries a meaning by itself.
- **`@/components/ui` is shadcn on Base UI**, not Radix. Most examples on the web and in your memory are for Radix, and some of their mistakes compile. `https://trungnttb.github.io/admin-design-system/docs/base-ui.md` has the differences; read it before writing a menu, a select, a toggle group or a dialog by hand.
- **Dates are ISO text** (`"2026-12-22"`), numbers are numbers. Format them for display with `formatDate` and `formatNumber` from `@/lib/form-values` and an Intl tag such as `"vi-VN"`.
- **Every list has an empty, a loading and an error state.** Say why it is empty and what to do next. While data loads: `loading` on `DataTable`, `StatCard` and `ChartCard`; for every other component its shape from `skeletons` inside a `LoadingGroup`. For `lazy` code: the matching shape from `skeletons` as the `Suspense` fallback, never a spinner over the whole page.
- **One primary button per screen.** The others are `variant="outline"` or `"ghost"`. Labels are a verb with its object: "Duyệt 3 đơn", not "OK".
- **A row's actions** go in a `DropdownMenu`; see “A menu for each row” in `https://trungnttb.github.io/admin-design-system/components/data-table.md`. A dialog opened from it gives the focus back by itself.
- **Show that it is saving with `pending`** on `ConfirmDialog` and `FormDialog`. On a button of the page use `aria-disabled` and ignore the press: `disabled` drops the keyboard focus.
- **An app with `@/lib/page-agent` lets an AI use its pages.** Mark a button whose step matters with `data-agent-confirm`, and a value that must not be read with `data-agent-secret`. See `https://trungnttb.github.io/admin-design-system/docs/page-agent.md`.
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

Start from `https://trungnttb.github.io/admin-design-system/docs/list-page.md`: `PageHeader` (title, one main action), `StatCard`s if there are figures, `FilterBar`,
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

| For | Component | Read |
| --- | --- | --- |
| The frame of every admin screen: sidebar, top bar and content. Works with any router. | App shell | [app-shell](https://trungnttb.github.io/admin-design-system/components/app-shell.md) |
| A panel where each person sets the style, colour, light or dark, font, text size and row height. Saved in the browser. | Theme Customizer | [appearance](https://trungnttb.github.io/admin-design-system/components/appearance.md) |
| The top of every page: title, one line of context, a status and the actions. | Page header | [page-header](https://trungnttb.github.io/admin-design-system/components/page-header.md) |
| The sections of one record, each with its own address. | Page tabs | [page-tabs](https://trungnttb.github.io/admin-design-system/components/page-tabs.md) |
| Two menus for the top bar: the language and the branch. | Top bar menus | [top-bar](https://trungnttb.github.io/admin-design-system/components/top-bar.md) |
| Quick search for pages and records, from the top bar or with Ctrl+K (⌘K on a Mac). | Command palette | [command-palette](https://trungnttb.github.io/admin-design-system/components/command-palette.md) |
| A table for working through a list: sorting, paging, selecting rows, hiding columns, reordering. | Data table | [data-table](https://trungnttb.github.io/admin-design-system/components/data-table.md) |
| The filter row above a list, what is being filtered by, a date range and a filter with several choices. | Filters | [filters](https://trungnttb.github.io/admin-design-system/components/filters.md) |
| The state of a record: an icon, words and one of four tones. | Status badge | [status-badge](https://trungnttb.github.io/admin-design-system/components/status-badge.md) |
| An avatar with initials, a name and one more line. | Person | [person](https://trungnttb.github.io/admin-design-system/components/person.md) |
| A short list inside a card, such as the five latest orders. | Item list | [item-list](https://trungnttb.github.io/admin-design-system/components/item-list.md) |
| A quick look at one record beside its list, without leaving the page. | Detail panel | [detail-panel](https://trungnttb.github.io/admin-design-system/components/detail-panel.md) |
| Cards by stage, moved by dragging or from a menu. | Kanban | [kanban](https://trungnttb.github.io/admin-design-system/components/kanban.md) |
| Choose from groups inside groups: products, accounts, departments. | Tree view | [tree-view](https://trungnttb.github.io/admin-design-system/components/tree-view.md) |
| A list at the left and the open item at the right: mail, conversations, tickets. | Split view | [split-view](https://trungnttb.github.io/admin-design-system/components/split-view.md) |
| Messages, a box to write in, and following the newest one. | Chat | [chat](https://trungnttb.github.io/admin-design-system/components/chat.md) |
| A month of events. In a narrow place it becomes a list by day. | Month calendar | [month-calendar](https://trungnttb.github.io/admin-design-system/components/month-calendar.md) |
| Where a record is in a fixed process, such as an approval. | Steps | [steps](https://trungnttb.github.io/admin-design-system/components/steps.md) |
| What happened to a record, oldest first. | Activity timeline | [activity-timeline](https://trungnttb.github.io/admin-design-system/components/activity-timeline.md) |
| Change one value where it is shown. | Inline edit | [inline-edit](https://trungnttb.github.io/admin-design-system/components/inline-edit.md) |
| Fields with label, hint and error; numbers, dates and searchable lists; sections and a save bar. Built on react-hook-form and zod. | Form | [form](https://trungnttb.github.io/admin-design-system/components/form.md) |
| A short form in a dialog, over the list it belongs to. | Form dialog | [form-dialog](https://trungnttb.github.io/admin-design-system/components/form-dialog.md) |
| Drop or choose files, with progress, retry and removal. | File upload | [file-upload](https://trungnttb.github.io/admin-design-system/components/file-upload.md) |
| One setting per row, applied at once. | Settings | [settings](https://trungnttb.github.io/admin-design-system/components/settings.md) |
| One number that needs attention, linked to the list behind it. | Stat card | [stat-card](https://trungnttb.github.io/admin-design-system/components/stat-card.md) |
| Lines, bars, shares, and a card that can show the numbers as a table. | Charts | [charts](https://trungnttb.github.io/admin-design-system/components/charts.md) |
| Busy and quiet spots: the stronger the colour, the higher the number. | Heatmap | [heatmap](https://trungnttb.github.io/admin-design-system/components/heatmap.md) |
| A short message about what just happened, with undo if needed. | Toast | [feedback](https://trungnttb.github.io/admin-design-system/components/feedback.md) |
| Asks before a step that cannot be undone. | Confirm dialog | [confirm-dialog](https://trungnttb.github.io/admin-design-system/components/confirm-dialog.md) |
| When there is nothing to show: empty, failed, loading, or a whole page in error. | Page states | [page-states](https://trungnttb.github.io/admin-design-system/components/page-states.md) |
| Grey shapes that keep the place while data or lazy code loads. As high as the real component, so the page does not jump. | Skeletons | [skeletons](https://trungnttb.github.io/admin-design-system/components/skeletons.md) |
| The bell in the top bar and the list of what waits for this person. | Notification center | [notification-center](https://trungnttb.github.io/admin-design-system/components/notification-center.md) |
| The frame for pages before signing in, a password field and a code field. | Sign-in pages | [auth](https://trungnttb.github.io/admin-design-system/components/auth.md) |
| Price cards and a table that compares the plans. | Plans | [plans](https://trungnttb.github.io/admin-design-system/components/plans.md) |
| A large button or link for what people come to a page to do. | Action tile | [action-tile](https://trungnttb.github.io/admin-design-system/components/action-tile.md) |
| A notice inside the page that stays until its reason is gone. | Callout | [callout](https://trungnttb.github.io/admin-design-system/components/callout.md) |
| Says when the figures on the page were taken, with a button to load them again. | Live status | [live-status](https://trungnttb.github.io/admin-design-system/components/live-status.md) |
| One choice out of a few, all in view: a status filter, a period, or a choice per row of a table. | Segmented control | [segmented-control](https://trungnttb.github.io/admin-design-system/components/segmented-control.md) |
| A bar for how much of an amount is used, and a list of bars that compares a few things. | Meter | [meter](https://trungnttb.github.io/admin-design-system/components/meter.md) |
| Several short values in one cell. What does not fit is behind “+3”. | Tag list | [tag-list](https://trungnttb.github.io/admin-design-system/components/tag-list.md) |
| A week by time slot: shifts, classes, rooms. Moved, cancelled and special entries have their own icon and word. | Week schedule | [week-schedule](https://trungnttb.github.io/admin-design-system/components/week-schedule.md) |
| A card with a picture for products, courses and events. Thumbnail is the small picture for tables and lists. | Media card | [media-card](https://trungnttb.github.io/admin-design-system/components/media-card.md) |
| Buttons to go one week, month or year back or forward, and one back to the current period. | Period stepper | [period-stepper](https://trungnttb.github.io/admin-design-system/components/period-stepper.md) |
| One choice out of a few, each with a line that explains it. | Choice cards | [choice-cards](https://trungnttb.github.io/admin-design-system/components/choice-cards.md) |
| One picture for a record, seen at once, with progress, change and remove. | Image upload | [image-upload](https://trungnttb.github.io/admin-design-system/components/image-upload.md) |
| Lines within a form that can be added and removed: the goods of an order, the shifts of a week. | Line items | [line-items](https://trungnttb.github.io/admin-design-system/components/line-items.md) |
| An amount or a private detail that starts hidden and shows on request. | Secret value | [secret-value](https://trungnttb.github.io/admin-design-system/components/secret-value.md) |
| Copies a code, a link or an answer. The icon turns into a tick for two seconds. | Copy button | [copy-button](https://trungnttb.github.io/admin-design-system/components/copy-button.md) |

## Guides

- [A complete list page: filters in the URL, bulk action with undo, quick look, all empty states](https://trungnttb.github.io/admin-design-system/docs/list-page.md)
- [Base UI, not Radix: links, triggers, menus, selects, focus. Read before using components/ui directly](https://trungnttb.github.io/admin-design-system/docs/base-ui.md)
- [Set up a project](https://trungnttb.github.io/admin-design-system/docs/installation.md)
- [Colours, presets and a brand colour](https://trungnttb.github.io/admin-design-system/docs/theming.md)
- [Labels, numbers and dates in another language](https://trungnttb.github.io/admin-design-system/docs/languages.md)
- [Names of data-testid, and what is left to do for accessibility](https://trungnttb.github.io/admin-design-system/docs/testing.md)
- [Let an AI use the pages of the running app, with steps that ask a person](https://trungnttb.github.io/admin-design-system/docs/page-agent.md)
- [Bring in a new version](https://trungnttb.github.io/admin-design-system/docs/updating.md)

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
