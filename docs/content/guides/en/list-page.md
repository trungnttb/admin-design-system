Most admin pages are lists: filter, sort, act on several rows, look at one. The example has all of it in one file. Copy it and put in your own data. Besides `starter` it needs `detail-panel`, `inline-edit` and the package `react-router`, with a router around the app.

## The order of the parts

1. `PageHeader`: title, count, one main button.
2. `StatCard`: two to four figures that need attention, if there are any.
3. `FilterBar`, then `DataTable`.
4. A chart, if there is one, goes after the table. On a dashboard it is the other way round: charts first, then the table.

`DetailPanel` can go anywhere in the JSX, such as at the end. It places itself at the right edge of the window and needs no room in the layout.

## Where the state is

- **In the URL**: search, filters, sorting, page number. Use `replace`, so that the back button does not go through every letter typed. Changing a filter goes back to page 1.
- **In the page**: the selected rows and the open panel.
- **In the browser**: the hidden columns. `useHiddenColumns` saves them itself; give it a key of its own for each table.

When the server sorts and pages, ask it again whenever the URL changes: make the effect depend on `params.toString()`. An object built while rendering is a new one each time, so an effect that depends on it asks the server without end. [Data table](/components/data-table) shows `total` and what to do about an error.

## Four reasons for a table without rows

`DataTable` has one `empty` prop, so the page chooses what fits the reason:

| When | Show |
| --- | --- |
| Loading | Set `loading`: the table shows grey rows by itself |
| Loading failed | `ErrorState` with a retry button |
| No data yet | `EmptyState` that says how to create the first record |
| Nothing matches | `EmptyState` with a button that clears the filters |

## Easy to get wrong

- The checkbox in the table's head selects the rows of this page only. People may select rows and then change the filter, so act only on selected rows that still match it.
- When the panel closes, keep the record and change only `open`. If the record goes at once, the text vanishes before the panel has slid out.
- `DataTable` has its own border and ground. Do not wrap it in a `Card`.
