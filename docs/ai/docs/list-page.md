# A complete list page: filters in the URL, bulk action with undo, quick look, all empty states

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

When the server sorts and pages, ask it again whenever the URL changes: make the effect depend on `params.toString()`. An object built while rendering is a new one each time, so an effect that depends on it asks the server without end. [Data table](https://trungnttb.github.io/admin-design-system/components/data-table.md) shows `total` and what to do about an error.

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

## The page

```tsx
import { CircleCheck, CircleX, Package, TriangleAlert } from "lucide-react"
import { useEffect, useState } from "react"
import { useSearchParams } from "react-router"

import { ColumnPicker } from "@/components/column-picker"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { DetailList, DetailPanel } from "@/components/detail-panel"
import { FacetFilter } from "@/components/facet-filter"
import { FilterBar } from "@/components/filter-bar"
import { InlineEdit } from "@/components/inline-edit"
import { PageHeader } from "@/components/page-header"
import { EmptyState, ErrorState } from "@/components/page-states"
import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useHiddenColumns } from "@/hooks/use-hidden-columns"
import { foldText, formatDate, formatNumber } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

interface Item {
  code: string
  name: string
  group: string
  stock: number
  minimum: number
  /** ISO date. */
  received: string
}

const GROUPS = ["Thép", "Bao bì", "Hóa chất"]
const SAMPLE: Item[] = Array.from({ length: 23 }, (_, index) => ({
  code: `VT-${101 + index}`,
  name: `${["Thép tấm", "Thùng carton", "Dung môi"][index % 3]} loại ${index + 1}`,
  group: GROUPS[index % 3],
  stock: (index * 37) % 140,
  minimum: 40,
  received: `2026-12-${String((index % 21) + 1).padStart(2, "0")}`,
}))

/** Stands in for the server. */
const fetchItems = () => new Promise<Item[]>((resolve) => setTimeout(() => resolve(SAMPLE), 400))

const ui = uiLabels.vi
const number = (value: number) => formatNumber(value, "vi-VN")

function StockBadge({ item }: { item: Item }) {
  if (item.stock === 0)
    return (
      <StatusBadge tone="danger" icon={CircleX}>
        Hết hàng
      </StatusBadge>
    )
  if (item.stock < item.minimum)
    return (
      <StatusBadge tone="warning" icon={TriangleAlert}>
        Thiếu {number(item.minimum - item.stock)}
      </StatusBadge>
    )
  return (
    <StatusBadge tone="success" icon={CircleCheck}>
      Đủ hàng
    </StatusBadge>
  )
}

export default function InventoryPage() {
  const [data, setData] = useState<{ state: "loading" | "failed" | "ready"; items: Item[] }>({ state: "loading", items: [] })
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let current = true
    fetchItems().then(
      (items) => current && setData({ state: "ready", items }),
      () => current && setData({ state: "failed", items: [] })
    )
    return () => {
      current = false
    }
  }, [attempt])
  const retry = () => {
    setData({ state: "loading", items: [] })
    setAttempt(attempt + 1)
  }

  // Filters, sorting and page number are in the address, so a link shows the same list.
  const [params, setParams] = useSearchParams()
  const query = params.get("q") ?? ""
  const groups = params.getAll("group")
  const page = Math.max(0, Number(params.get("page") ?? 1) - 1 || 0)
  const sort = { id: params.get("sort") ?? "code", desc: params.has("desc") }
  /** Every change but a change of page goes back to the first page. */
  const change = (edit: (next: URLSearchParams) => void) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current)
        next.delete("page")
        edit(next)
        return next
      },
      { replace: true }
    )
  const setGroups = (values: string[]) =>
    change((next) => {
      next.delete("group")
      for (const value of values) next.append("group", value)
    })
  const clear = () =>
    change((next) => {
      next.delete("q")
      next.delete("group")
    })

  const [hidden, setHidden] = useHiddenColumns("inventory.columns", ["received"])
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  // The record stays while the panel slides out, so its text does not vanish first.
  const [panel, setPanel] = useState<{ open: boolean; code?: string }>({ open: false })
  const shown = data.items.find(({ code }) => code === panel.code)

  const rows = data.items.filter((item) => foldText(`${item.code} ${item.name}`).includes(foldText(query.trim())) && (groups.length === 0 || groups.includes(item.group)))
  const chosen = rows.filter(({ code }) => selected.has(code))
  const setMinimum = (codes: string[], minimum: (item: Item) => number) => setData((current) => ({ ...current, items: current.items.map((item) => (codes.includes(item.code) ? { ...item, minimum: minimum(item) } : item)) }))

  const raiseMinimum = () => {
    // The button is not `disabled`, which would drop the keyboard focus once the selection is cleared.
    if (chosen.length === 0) return
    const before = new Map(chosen.map(({ code, minimum }) => [code, minimum]))
    const codes = [...before.keys()]
    setMinimum(codes, ({ minimum }) => minimum + 10)
    setSelected(new Set())
    notify.success(`Đã tăng mức tối thiểu của ${codes.length} mặt hàng`, { label: "Hoàn tác", onClick: () => setMinimum(codes, ({ code }) => before.get(code)!) })
  }

  const columns: DataTableColumn<Item>[] = [
    { id: "code", label: "Mã", cell: (item) => item.code, compare: (a, b) => a.code.localeCompare(b.code) },
    { id: "name", label: "Mặt hàng", rowHeader: true, cell: (item) => item.name, compare: (a, b) => a.name.localeCompare(b.name, "vi") },
    { id: "group", label: "Nhóm", cell: (item) => item.group },
    { id: "stock", label: "Tồn kho", align: "right", cell: (item) => number(item.stock), compare: (a, b) => a.stock - b.stock },
    { id: "received", label: "Nhập gần nhất", cell: (item) => formatDate(item.received, "vi-VN"), compare: (a, b) => a.received.localeCompare(b.received) },
    { id: "state", label: "Tình trạng", cell: (item) => <StockBadge item={item} /> },
    {
      id: "actions",
      label: "Thao tác",
      hideLabel: true,
      align: "right",
      cell: (item) => (
        <Button data-testid={`items-view-${item.code}`} variant="ghost" aria-label={`Xem ${item.name}`} onClick={() => setPanel({ open: true, code: item.code })}>
          Xem
        </Button>
      ),
    },
  ]

  const empty =
    data.state === "failed" ? (
      <ErrorState title="Không tải được tồn kho" description="Kiểm tra kết nối mạng rồi thử lại." retry={{ label: ui.retry, onClick: retry }} />
    ) : data.items.length === 0 ? (
      <EmptyState title="Kho chưa có mặt hàng nào" description="Thêm mặt hàng đầu tiên để theo dõi tồn kho." />
    ) : (
      <EmptyState title="Không có mặt hàng nào khớp" description="Thử từ khóa khác hoặc bỏ bớt bộ lọc.">
        <Button data-testid="items-clear-filters" variant="outline" onClick={clear}>
          {ui.filterBar.clear}
        </Button>
      </EmptyState>
    )
  const count = (test: (item: Item) => boolean) => (data.state === "ready" ? number(data.items.filter(test).length) : "–")

  return (
    // In an app this is the content of AppShell, which brings the page's edges.
    <div className="grid gap-6 p-6 [&>*]:min-w-0">
      <PageHeader title="Tồn kho" description={data.state === "ready" ? `${number(data.items.length)} mặt hàng` : undefined} actions={<Button data-testid="item-add">Thêm mặt hàng</Button>} />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard icon={TriangleAlert} label="Dưới mức tối thiểu" value={count((item) => item.stock < item.minimum)} hint="Tính cả mặt hàng đã hết" />
        <StatCard icon={Package} label="Hết hàng" value={count((item) => item.stock === 0)} />
      </div>
      <FilterBar
        active={[
          ...(query ? [{ id: "q", label: `Tìm: ${query}`, onRemove: () => change((next) => next.delete("q")) }] : []),
          ...groups.map((group) => ({ id: group, label: `Nhóm: ${group}`, onRemove: () => setGroups(groups.filter((item) => item !== group)) })),
        ]}
        onClear={clear}
        labels={ui.filterBar}
        actions={<ColumnPicker columns={columns} hidden={hidden} onChange={setHidden} labels={ui.columnPicker} />}
      >
        <Input data-testid="items-search"
          type="search"
          aria-label="Tìm mặt hàng"
          placeholder="Tìm mã hoặc tên"
          className="w-full sm:w-64"
          value={query}
          onChange={(event) => change((next) => (event.target.value ? next.set("q", event.target.value) : next.delete("q")))}
        />
        <FacetFilter label="Nhóm" options={GROUPS.map((group) => ({ value: group, label: group }))} value={groups} onChange={setGroups} labels={ui.facetFilter} />
      </FilterBar>
      <DataTable
        label="Tồn kho"
        columns={columns}
        hidden={hidden}
        rows={rows}
        rowId={(item) => item.code}
        loading={data.state === "loading"}
        sort={sort}
        onSortChange={({ id, desc }) =>
          change((next) => {
            next.set("sort", id)
            if (desc) next.set("desc", "")
            else next.delete("desc")
          })
        }
        page={page}
        onPageChange={(to) => change((next) => next.set("page", String(to + 1)))}
        selection={{ selected, onChange: setSelected }}
        toolbar={
          // Only what can be seen: a row chosen earlier may be filtered out now.
          <Button data-testid="items-raise-minimum" variant="outline" aria-disabled={chosen.length === 0} onClick={raiseMinimum}>
            Tăng mức tối thiểu thêm 10 ({chosen.length})
          </Button>
        }
        empty={empty}
        labels={ui.dataTable}
      />
      <DetailPanel open={panel.open} onClose={() => setPanel({ ...panel, open: false })} title={shown?.name ?? ""} description={shown?.code ?? ""} meta={shown && <StockBadge item={shown} />} labels={ui.detailPanel}>
        {shown && (
          <DetailList
            items={[
              { label: "Tồn kho", value: number(shown.stock) },
              {
                label: "Mức tối thiểu",
                value: (
                  <InlineEdit
                    key={shown.code}
                    align="right"
                    value={String(shown.minimum)}
                    validate={(value) => (/^[1-9]\d*$/.test(value) ? null : "Nhập số nguyên lớn hơn 0, ví dụ 40")}
                    onSave={(value) => setMinimum([shown.code], () => Number(value))}
                    labels={{ edit: "Sửa mức tối thiểu", failed: "Chưa lưu được. Thử lại." }}
                  />
                ),
              },
              { label: "Nhập gần nhất", value: formatDate(shown.received, "vi-VN") },
            ]}
          />
        )}
      </DetailPanel>
    </div>
  )
}
```
