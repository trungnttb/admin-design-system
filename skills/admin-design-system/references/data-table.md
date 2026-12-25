# Data table

A table for working through a list: sorting, paging, selecting rows, hiding columns, reordering.

Item: `data-table`

## Imports

- `@/components/data-table`: `DataTableColumn`, `DataTableSort`, `DataTableLabels`, `DataTableProps`, `DataTable`
- `@/components/column-picker`: `ColumnPickerProps`, `ColumnPicker`
- `@/components/selection-bar`: `SelectionBarProps`, `SelectionBar`
- `@/hooks/use-hidden-columns`: `useHiddenColumns`
- `@/components/pagination`: `PaginationLabels`, `PaginationProps`, `Pagination`
- `@/lib/page-numbers`: `pageNumbers`, `readPage`

## Rules

- The table keeps no state: the page holds the sorting, page number and selection, so they can go in the URL.
- Pass `total` when the server pages. `rows` then holds only the rows of this page.
- Always pass `empty`: say why there are no rows and what to do next, such as clearing the filters.
- Numbers are right-aligned. Set `rowHeader` on the column that names the row.
- On a narrow screen the table scrolls sideways in its own frame; the page does not.
- The table has its own border and ground: do not wrap it in a `Card`. `toolbar` shows at its top, above the column heads.
- The checkbox in the head selects the rows of this page only.
- Buttons for the selected rows go in a `SelectionBar`, passed as `toolbar`. With nothing selected it stays and shows `idle`, such as the filter tabs, so the table does not move down at the first selection.
- After adding or editing, pass the ids of those rows as `changed`: their ground turns green and goes back within 1.6 seconds, and the ids need no clearing. Green says that it went well, so leave out rows that were rejected or failed. Still call `notify`: the row may be on another page, and whoever asked their computer for less motion does not see the colour.
- To let people hide columns: `useHiddenColumns("orders.columns")` holds and saves the choice, `ColumnPicker` is the menu, and the table takes `hidden`.
- With checkboxes pass `rowName`, so that a screen reader says the row and not its id. With `total`, a page that no longer exists makes the table ask for the last one through `onPageChange`.

## Example: Basic

```tsx
import { useState } from "react"

import { DataTable, type DataTableColumn, type DataTableSort } from "@/components/data-table"
import { EmptyState } from "@/components/page-states"
import { formatNumber } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

const VENDORS = ["Thép Minh Khoa", "Bao bì Lộc Thịnh", "Điện lạnh Tân Việt Hà", "Hóa chất Đông Lâm"]
const ORDERS = Array.from({ length: 12 }, (_, index) => ({ code: `PO-${1042 + index}`, vendor: VENDORS[index % 4], amount: (index * 37 + 11) * 100_000 }))

const COLUMNS: DataTableColumn<(typeof ORDERS)[number]>[] = [
  { id: "code", label: "Mã đơn", cell: (row) => row.code, compare: (a, b) => a.code.localeCompare(b.code) },
  { id: "vendor", label: "Nhà cung cấp", rowHeader: true, cell: (row) => row.vendor, compare: (a, b) => a.vendor.localeCompare(b.vendor, "vi") },
  { id: "amount", label: "Số tiền", align: "right", cell: (row) => `${formatNumber(row.amount, "vi-VN")} VND`, compare: (a, b) => a.amount - b.amount },
]

export default function Example() {
  const [sort, setSort] = useState<DataTableSort | null>(null)
  const [page, setPage] = useState(0)
  return (
    <DataTable
      label="Đơn mua hàng"
      columns={COLUMNS}
      rows={ORDERS}
      rowId={(row) => row.code}
      sort={sort}
      onSortChange={setSort}
      page={page}
      pageSize={5}
      onPageChange={setPage}
      empty={<EmptyState title="Chưa có đơn nào" />}
      labels={uiLabels.vi.dataTable}
    />
  )
}
```

## Example: Selecting rows

```tsx
import { useState } from "react"

import { DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/page-states"
import { SelectionBar } from "@/components/selection-bar"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const ORDERS = [
  { code: "PO-1042", vendor: "Thép Minh Khoa", approved: false },
  { code: "PO-1043", vendor: "Bao bì Lộc Thịnh", approved: false },
  { code: "PO-1044", vendor: "Hóa chất Đông Lâm", approved: true },
]

export default function Example() {
  const [orders, setOrders] = useState(ORDERS)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["PO-1042"]))
  const [changed, setChanged] = useState<ReadonlySet<string>>()
  const approve = () => {
    const before = orders
    setOrders(orders.map((order) => (selected.has(order.code) ? { ...order, approved: true } : order)))
    setChanged(selected)
    setSelected(new Set())
    notify.success(`Đã duyệt ${selected.size} đơn`, { label: "Hoàn tác", onClick: () => setOrders(before) })
  }
  return (
    <DataTable
      label="Đơn mua hàng"
      columns={[
        { id: "code", label: "Mã đơn", cell: (row) => row.code },
        { id: "vendor", label: "Nhà cung cấp", rowHeader: true, cell: (row) => row.vendor },
        { id: "state", label: "Trạng thái", cell: (row) => (row.approved ? "Đã duyệt" : "Chờ duyệt") },
      ]}
      rows={orders}
      rowId={(row) => row.code}
      rowName={(row) => `${row.code}, ${row.vendor}`}
      selection={{ selected, onChange: setSelected, canSelect: (row) => !row.approved }}
      changed={changed}
      toolbar={
        <SelectionBar count={selected.size} onClear={() => setSelected(new Set())} labels={uiLabels.vi.selectionBar}>
          <Button data-testid="orders-approve-selected" onClick={approve}>
            Duyệt {selected.size} đơn
          </Button>
        </SelectionBar>
      }
      sort={null}
      onSortChange={() => {}}
      page={0}
      onPageChange={() => {}}
      empty={<EmptyState title="Chưa có đơn mua hàng nào" />}
      labels={uiLabels.vi.dataTable}
    />
  )
}
```

## Example: Sorted and paged by the server

```tsx
import { useEffect, useState } from "react"

import { DataTable } from "@/components/data-table"
import { EmptyState, ErrorState } from "@/components/page-states"
import { uiLabels } from "@/lib/labels"

interface Answer {
  rows: string[]
  total: number
}

/** Stands in for the server: it sorts, cuts out one page, and takes a moment. */
async function fetchRequests(search: string): Promise<Answer> {
  const query = new URLSearchParams(search)
  const [page, size, desc, total] = [Number(query.get("page")), Number(query.get("size")), query.has("desc"), 48]
  await new Promise((resolve) => setTimeout(resolve, 400))
  const numbers = Array.from({ length: total }, (_, index) => (desc ? total - index : index + 1))
  return { rows: numbers.slice(page * size, (page + 1) * size).map((number) => `YC-${String(number).padStart(3, "0")}`), total }
}

export default function Example() {
  const [{ page, size, desc }, setQuery] = useState({ page: 0, size: 5, desc: false })
  const [attempt, setAttempt] = useState(0)
  const [answer, setAnswer] = useState<Answer & { to?: string; failed?: boolean }>({ rows: [], total: 0 })

  // Text, not an object: the effect runs again only when it says something else. With the filters in the URL it is `params.toString()`.
  const search = new URLSearchParams({ page: String(page), size: String(size), ...(desc && { desc: "" }) }).toString()
  const question = `${search} ${attempt}`
  useEffect(() => {
    let current = true
    fetchRequests(search).then(
      (found) => current && setAnswer({ ...found, to: question }),
      () => current && setAnswer({ rows: [], total: 0, to: question, failed: true })
    )
    return () => {
      current = false
    }
  }, [search, question])

  return (
    <DataTable
      label="Yêu cầu mua hàng"
      columns={[
        { id: "code", label: "Mã yêu cầu", rowHeader: true, sortable: true, cell: (row) => row },
        { id: "dept", label: "Bộ phận", cell: () => "Sản xuất" },
      ]}
      rows={answer.rows}
      total={answer.total}
      loading={answer.to !== question}
      rowId={(row) => row}
      sort={{ id: "code", desc }}
      onSortChange={(next) => setQuery({ page: 0, size, desc: next.desc })}
      page={page}
      pageSize={size}
      pageSizes={{ options: [5, 10, 20], onChange: (next) => setQuery({ page: 0, size: next, desc }) }}
      onPageChange={(next) => setQuery({ page: next, size, desc })}
      empty={
        answer.failed ? (
          <ErrorState title="Không tải được danh sách" description="Kiểm tra kết nối mạng rồi thử lại." retry={{ label: uiLabels.vi.retry, onClick: () => setAttempt(attempt + 1) }} />
        ) : (
          <EmptyState title="Chưa có yêu cầu nào" />
        )
      }
      labels={uiLabels.vi.dataTable}
    />
  )
}
```

## Example: A menu for each row

```tsx
import { zodResolver } from "@hookform/resolvers/zod"
import { Ellipsis, Pencil, Trash2 } from "lucide-react"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { DataTable } from "@/components/data-table"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { EmptyState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { requiredText } from "@/lib/form-schema"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

interface Supplier {
  id: string
  name: string
}

const schema = z.object({ name: requiredText("Nhập tên công ty") })

/** Stands in for the server. */
const send = () => new Promise((resolve) => setTimeout(resolve, 500))

function EditDialog({ supplier, open, onSave, onClose }: { supplier: Supplier; open: boolean; onSave: (name: string) => Promise<void>; onClose: () => void }) {
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string>()
  const { control, handleSubmit, formState } = useForm({ resolver: zodResolver(schema), mode: "onTouched", defaultValues: { name: supplier.name } })
  const save = async ({ name }: { name: string }) => {
    setSaving(true)
    setError(undefined)
    try {
      await onSave(name)
    } catch {
      setError("Chưa lưu được. Thử lại.")
    } finally {
      setSaving(false)
    }
  }
  return (
    <FormDialog open={open} title={`Sửa ${supplier.name}`} dirty={formState.isDirty} pending={saving} error={error} onSubmit={() => void handleSubmit(save)()} onClose={onClose} labels={{ ...uiLabels.vi.formDialog, submit: "Lưu thay đổi" }}>
      <FormField control={control} name="name" label="Tên công ty">
        {(props) => <Input {...props} />}
      </FormField>
    </FormDialog>
  )
}

export default function Example() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([
    { id: "NCC-01", name: "Thép Minh Khoa" },
    { id: "NCC-02", name: "Bao bì Lộc Thịnh" },
    { id: "NCC-03", name: "Hóa chất Đông Lâm" },
  ])
  // The supplier stays while a dialog closes, so its name does not vanish first. `opened` starts each edit with a new form.
  const [asked, setAsked] = useState<{ open: "edit" | "delete" | null; supplier?: Supplier; opened: number }>({ open: null, opened: 0 })
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState<string>()
  const { supplier } = asked
  const ask = (open: "edit" | "delete", chosen: Supplier) => setAsked({ open, supplier: chosen, opened: asked.opened + 1 })
  const close = () => {
    setAsked((current) => ({ ...current, open: null }))
    setError(undefined)
  }

  const remove = async (chosen: Supplier) => {
    setDeleting(true)
    setError(undefined)
    try {
      await send()
      setSuppliers((current) => current.filter(({ id }) => id !== chosen.id))
      close()
      notify.success(`Đã xóa ${chosen.name}`)
    } catch {
      setError("Chưa xóa được. Thử lại.")
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <DataTable
        data-testid="suppliers"
        label="Nhà cung cấp"
        rows={suppliers}
        rowId={(row) => row.id}
        columns={[
          { id: "id", label: "Mã", cell: (row) => row.id },
          { id: "name", label: "Tên công ty", rowHeader: true, cell: (row) => row.name },
          {
            id: "actions",
            label: "Thao tác",
            hideLabel: true,
            align: "right",
            cell: (row) => (
              <DropdownMenu>
                <DropdownMenuTrigger render={<Button data-testid={`suppliers-actions-${row.id}`} variant="ghost" size="icon" aria-label={`Thao tác với ${row.name}`} />}>
                  <Ellipsis aria-hidden />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem data-testid={`suppliers-edit-${row.id}`} onClick={() => ask("edit", row)}>
                    <Pencil aria-hidden />
                    Sửa
                  </DropdownMenuItem>
                  <DropdownMenuItem data-testid={`suppliers-delete-${row.id}`} variant="destructive" onClick={() => ask("delete", row)}>
                    <Trash2 aria-hidden />
                    Xóa
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ),
          },
        ]}
        sort={null}
        onSortChange={() => {}}
        page={0}
        onPageChange={() => {}}
        empty={<EmptyState title="Chưa có nhà cung cấp nào" />}
        labels={uiLabels.vi.dataTable}
      />
      {supplier && (
        <>
          <EditDialog
            key={asked.opened}
            supplier={supplier}
            open={asked.open === "edit"}
            onClose={close}
            onSave={async (name) => {
              await send()
              setSuppliers((current) => current.map((item) => (item.id === supplier.id ? { ...item, name } : item)))
              close()
              notify.success(`Đã lưu ${name}`)
            }}
          />
          <ConfirmDialog
            open={asked.open === "delete"}
            tone="danger"
            title={`Xóa ${supplier.name}?`}
            description="Thông tin liên hệ và điều khoản đã lưu sẽ mất, không lấy lại được."
            labels={{ confirm: "Xóa nhà cung cấp", cancel: "Giữ lại" }}
            pending={deleting}
            error={error}
            onCancel={close}
            onConfirm={() => void remove(supplier)}
          />
        </>
      )}
    </>
  )
}
```

## Example: Drag to reorder

```tsx
import { useState } from "react"

import { DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/page-states"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [vendors, setVendors] = useState(["Thép Minh Khoa", "Bao bì Lộc Thịnh", "Hóa chất Đông Lâm", "Kestrel Tooling"])
  return (
    <DataTable
      label="Thứ tự ưu tiên"
      columns={[{ id: "name", label: "Nhà cung cấp ưu tiên", rowHeader: true, cell: (row) => row }]}
      rows={vendors}
      rowId={(row) => row}
      reorder={{
        rowName: (row) => row,
        onMove: (id, to) => setVendors((all) => all.filter((row) => row !== id).toSpliced(to, 0, id)),
      }}
      sort={null}
      onSortChange={() => {}}
      page={0}
      onPageChange={() => {}}
      empty={<EmptyState title="Chưa có nhà cung cấp nào" />}
      labels={uiLabels.vi.dataTable}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Sorts and pages the rows it is given, or shows one page from a server. State stays with the caller, so it can live in the URL. */
<DataTable> {
  label: string
  columns: DataTableColumn<Row>[]
  /** Ids of columns left out, from a ColumnPicker. */
  hidden?: ReadonlySet<string>
  /** Every row, or with `total` only the rows of this page. */
  rows: Row[]
  /** The number of rows on the server. The server then sorts and pages, and the table shows `rows` as they are. */
  total?: number
  rowId: (row: Row) => string
  /** The row in words, for a screen reader at its checkbox. Without it the id is read out. */
  rowName?: (row: Row) => string
  sort: DataTableSort | null
  onSortChange: (sort: DataTableSort) => void
  /** Zero-based. Past the end it shows the last page; with `total` it asks for that page through onPageChange. */
  page: number
  pageSize?: number // default 10
  onPageChange: (page: number) => void
  /** Offers a choice of page length. */
  pageSizes?: { options: number[]; onChange: (size: number) => void }
  selection?: { selected: ReadonlySet<string>; onChange: (selected: ReadonlySet<string>) => void; canSelect?: (row: Row) => boolean }
  /** The rows have an order of their own, which people change by dragging or with the arrow keys. Leave it out while the rows are sorted or filtered, and when they come from a server page by page. */
  reorder?: { rowName: (row: Row) => string; onMove: (id: string, to: number) => void }
  /** Marks rows that need attention. The colour only repeats it: a cell of the row says why in words. */
  rowTone?: (row: Row) => "success" | "warning" | "danger" | undefined
  /** Ids of rows that were just added or changed. They light up in green once and fade, so leave out what was rejected or failed. Keep the Set in state, and set a new one together with the new rows. A message still has to say what happened. */
  changed?: ReadonlySet<string>
  /** At the top of the table. For actions on selected rows, a SelectionBar. */
  toolbar?: ReactNode
  /** Shown when there are no rows: an EmptyState, or an ErrorState when loading them failed. */
  empty: ReactNode
  /** Without rows it shows grey ones in the final layout. With rows it keeps them, dimmed, so nothing jumps. */
  loading?: boolean // default false
  labels: DataTableLabels
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Chooses which columns a DataTable shows. Goes beside the filters; pass the same `hidden` to the table. */
<ColumnPicker> {
  /** The table's columns. The one that names the row and columns of buttons are always shown, so they are not listed. */
  columns: readonly { id: string; label: string; rowHeader?: boolean; hideLabel?: boolean }[]
  hidden: ReadonlySet<string>
  onChange: (hidden: ReadonlySet<string>) => void
  labels: { columns: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** What can be done with the selected rows. Goes in the `toolbar` of a DataTable and stays there without a selection, so the table never moves. */
<SelectionBar> {
  /** How many rows are selected. From 1 on, the bar shows the actions. */
  count: number
  /** Empties the selection. */
  onClear: () => void
  /** Shown while nothing is selected, such as the filter tabs. Without it the bar says that nothing is selected. */
  idle?: ReactNode
  /** The buttons that act on the selected rows, the main one last. */
  children: ReactNode
  labels: { selected: (count: number) => string; clear: string; none?: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Chooses a page of a list. A DataTable has it already. */
<Pagination> {
  /** Counted from 0. */
  page: number
  count: number
  onChange: (page: number) => void
  labels: PaginationLabels
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Remembers in this browser which columns a table hides. Until the user changes something, `defaults` applies. */
useHiddenColumns(storageKey: string, defaults: readonly string[] = []): readonly [ReadonlySet<string>, (next: ReadonlySet<string>) => void]

/** The page buttons to show, counted from 0, with "gap" for the pages left out. From eight pages on there are always seven places, so the buttons do not move under the pointer. */
pageNumbers(current: number, count: number): (number | "gap")[]

/** What someone typed to go to, counted from 1, as a page counted from 0. Past the end is the last page. Null for no number. */
readPage(text: string, count: number): number | null

interface DataTableColumn<Row> {
  id: string
  label: string
  /** Keeps the label for screen readers only, for a column of buttons. */
  hideLabel?: boolean
  /** The column that names the row. Set it on one. */
  rowHeader?: boolean
  cell: (row: Row) => ReactNode
  /** Sorts the rows in the browser. Leave out for a column that cannot be sorted. */
  compare?: (a: Row, b: Row) => number
  /** With `total`: the server can sort by this column. */
  sortable?: boolean
  align?: "left" | "right"
}

interface DataTableSort {
  id: string
  desc: boolean
}

interface DataTableLabels {
  sortBy: (column: string) => string
  selectPage: string
  selectRow: (id: string) => string
  range: (from: number, to: number, total: number) => string
  /** Needed with pageSizes. */
  pageSize?: string
  /** "10 / trang", each choice of page length. */
  perPage?: (size: number) => string
  /** Needed with reorder. `reorder` names the handle and says that the arrow keys work. */
  order?: string
  reorder?: (name: string, position: number) => string
  /** Read out after a move. */
  reordered?: (name: string, position: number, total: number) => string
  previous: string
  next: string
  /** Names the group of page buttons. */
  pages?: string
  /** "Trang 3" */
  page?: (page: number) => string
  /** "3 trên 12", where the buttons do not fit. */
  pageOf?: (page: number, count: number) => string
  /** "Đến trang", before the box to type a page in. Without it there is no such box. */
  goTo?: string
}

interface PaginationLabels {
  previous: string
  next: string
  /** Names the group of page buttons. */
  pages?: string
  /** "Trang 3" */
  page?: (page: number) => string
  /** "3 trên 12", where the buttons do not fit. */
  pageOf?: (page: number, count: number) => string
  /** "Đến trang", before the box to type a page in. Without it there is no such box. */
  goTo?: string
}
```
