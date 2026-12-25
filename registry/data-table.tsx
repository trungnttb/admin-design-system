import { ArrowDown, ArrowUp, ArrowUpDown, GripVertical } from "lucide-react"
import { useEffect, useRef, useState, type ReactNode } from "react"

import { DragGhost, moveGhost } from "@/components/drag-ghost"
import { Pagination, type PaginationLabels } from "@/components/pagination"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { startPointerDrag } from "@/lib/pointer-drag"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface DataTableColumn<Row> {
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

export interface DataTableSort {
  id: string
  desc: boolean
}

export interface DataTableLabels extends PaginationLabels {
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
}

export interface DataTableProps<Row> extends TestIdProps {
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
  pageSize?: number
  onPageChange: (page: number) => void
  /** Offers a choice of page length. */
  pageSizes?: { options: number[]; onChange: (size: number) => void }
  selection?: {
    selected: ReadonlySet<string>
    onChange: (selected: ReadonlySet<string>) => void
    canSelect?: (row: Row) => boolean
  }
  /** The rows have an order of their own, which people change by dragging or with the arrow keys. Leave it out while the rows are sorted or filtered, and when they come from a server page by page. */
  reorder?: {
    rowName: (row: Row) => string
    /** Puts the row at this place among all rows, counted from 0. */
    onMove: (id: string, to: number) => void
  }
  /** Marks rows that need attention. The colour only repeats it: a cell of the row says why in words. */
  rowTone?: (row: Row) => "success" | "warning" | "danger" | undefined
  /** Ids of rows that were just added or changed. They light up in green once and fade, so leave out what was rejected or failed. Keep the Set in state, and set a new one together with the new rows. A message still has to say what happened. */
  changed?: ReadonlySet<string>
  /** At the top of the table. For actions on selected rows, a SelectionBar. */
  toolbar?: ReactNode
  /** Shown when there are no rows: an EmptyState, or an ErrorState when loading them failed. */
  empty: ReactNode
  /** Without rows it shows grey ones in the final layout. With rows it keeps them, dimmed, so nothing jumps. */
  loading?: boolean
  labels: DataTableLabels
  className?: string
}

/** Sorts and pages the rows it is given, or shows one page from a server. State stays with the caller, so it can live in the URL. */
export function DataTable<Row>({
  label,
  columns: allColumns,
  hidden,
  rows,
  total,
  rowId,
  rowName,
  sort,
  onSortChange,
  page,
  pageSize = 10,
  onPageChange,
  pageSizes,
  selection,
  reorder,
  rowTone,
  changed,
  toolbar,
  empty,
  loading = false,
  labels,
  className,
  "data-testid": test = "data-table",
}: DataTableProps<Row>) {
  const columns = allColumns.filter((column) => column.rowHeader || column.hideLabel || !hidden?.has(column.id))
  const remote = total !== undefined
  const count = total ?? rows.length
  const compare = remote ? undefined : allColumns.find((column) => column.id === sort?.id)?.compare
  const sorted = compare ? rows.toSorted((a, b) => (sort?.desc ? compare(b, a) : compare(a, b))) : rows
  const lastPage = Math.max(0, Math.ceil(count / pageSize) - 1)
  const current = Math.min(lastPage, Math.max(0, page))
  const visible = remote ? rows : sorted.slice(current * pageSize, (current + 1) * pageSize)

  const selectable = selection ? visible.filter((row) => selection.canSelect?.(row) ?? true).map(rowId) : []
  const chosen = selectable.filter((id) => selection?.selected.has(id)).length

  const table = useRef<HTMLElement>(null)
  const refocus = useRef<string | null>(null)
  const [announcement, setAnnouncement] = useState("")
  /** The row being dragged and the gap it would go into, both counted on this page. */
  const [drag, setDrag] = useState<{ from: number; gap: number; start: { x: number; y: number } } | null>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const moves = drag !== null && drag.gap !== drag.from && drag.gap !== drag.from + 1
  const extra = (selection ? 1 : 0) + (reorder ? 1 : 0)

  // A row moved with the keyboard is drawn again elsewhere, maybe on the next page: its handle keeps the focus.
  useEffect(() => {
    if (refocus.current === null) return
    table.current?.querySelector<HTMLElement>(`[data-handle="${CSS.escape(refocus.current)}"]`)?.focus()
    refocus.current = null
  })

  // The row with the focus is gone, for example after the list was loaded again: the table takes it, or a keyboard starts at the top of the page.
  const focused = useRef<Element | null>(null)
  useEffect(() => {
    if (!focused.current || focused.current.isConnected) return
    focused.current = null
    if (document.activeElement === document.body) table.current?.querySelector<HTMLElement>("[data-slot=table-container]")?.focus({ preventScroll: true })
  })

  // Set by hand and not while rendering: a row that comes back from another page must not light up again.
  useEffect(() => {
    for (const line of table.current?.querySelectorAll<HTMLElement>("tr[data-row]") ?? []) {
      if (!changed?.has(line.dataset.row!)) continue
      delete line.dataset.changed
      // Reading the size makes the browser start the animation again for a row that is still lit.
      void line.offsetWidth
      line.dataset.changed = ""
    }
  }, [changed])

  // The last row of the last page was deleted, or a link names a page that is no longer there. Asked for once per last page.
  const pastEnd = remote && !loading && count > 0 && page > lastPage
  const asked = useRef(-1)
  useEffect(() => {
    if (!pastEnd) asked.current = -1
    else if (asked.current !== lastPage) {
      asked.current = lastPage
      onPageChange(lastPage)
    }
  })

  function move(row: Row, to: number) {
    if (!reorder || to < 0 || to >= count) return
    refocus.current = rowId(row)
    reorder.onMove(rowId(row), to)
    if (Math.floor(to / pageSize) !== current) onPageChange(Math.floor(to / pageSize))
    setAnnouncement(labels.reordered?.(reorder.rowName(row), to + 1, count) ?? "")
  }

  /** The gap between two rows that is nearest to the pointer, or null away from the table. */
  function gapAt(x: number, y: number) {
    const over = document.elementFromPoint(x, y)?.closest<HTMLElement>("tr[data-index]")
    if (!over || !table.current?.contains(over)) return null
    const box = over.getBoundingClientRect()
    return Number(over.dataset.index) + (y > box.top + box.height / 2 ? 1 : 0)
  }

  function toggle(ids: string[], on: boolean) {
    const next = new Set(selection?.selected)
    for (const id of ids) {
      if (on) next.add(id)
      else next.delete(id)
    }
    selection?.onChange(next)
  }

  return (
    <section
      ref={table}
      onFocus={(event) => {
        if (event.currentTarget.contains(event.target)) focused.current = event.target
      }}
      onBlur={({ target }) =>
        queueMicrotask(() => {
          // Gone together with its row, or its own menu has the focus now: a choice there may remove the row.
          const menu = document.activeElement?.closest("[role=menu]")
          if (!target.isConnected || (menu && target.id && menu.getAttribute("aria-labelledby") === target.id)) return
          if (focused.current === target) focused.current = null
        })
      }
      data-testid={test} aria-busy={loading} className={cn("@container/table overflow-hidden rounded-xl border bg-card text-card-foreground", className)}>
      {toolbar && <div data-testid={testId(test, "toolbar")} className="flex min-h-14 flex-wrap items-center gap-2 border-b px-3 py-2">{toolbar}</div>}
      {/* Takes the focus itself: with no control in it, a keyboard could not scroll it sideways. */}
      <div data-slot="table-container" role="group" aria-label={label} tabIndex={0} className="relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        <table data-slot="table" aria-label={label} data-testid={testId(test, "table")} className="w-full caption-bottom text-sm">
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {reorder && (
                <TableHead className="w-8 pr-0 pl-2">
                  <span className="sr-only">{labels.order}</span>
                </TableHead>
              )}
              {selection && (
                <TableHead className="w-10 px-3">
                  <SelectBox
                    test={testId(test, "select-page")}
                    label={labels.selectPage}
                    checked={selectable.length > 0 && chosen === selectable.length}
                    mixed={chosen > 0 && chosen < selectable.length}
                    disabled={selectable.length === 0}
                    onChange={(on) => toggle(selectable, on)}
                  />
                </TableHead>
              )}
              {columns.map((column) => {
                const direction = sort?.id === column.id ? (sort.desc ? "descending" : "ascending") : undefined
                const Icon = direction === "ascending" ? ArrowUp : direction === "descending" ? ArrowDown : ArrowUpDown
                return (
                  <TableHead
                    key={column.id}
                    data-testid={testId(test, "column", column.id)}
                    aria-sort={direction}
                    className={cn("px-3 text-muted-foreground", column.align === "right" && "text-right")}
                  >
                    {(remote ? column.sortable : column.compare) ? (
                      <button
                        type="button"
                        data-testid={testId(test, "sort", column.id)}
                        title={labels.sortBy(column.label)}
                        className={cn(
                          "inline-flex items-center gap-1 rounded-sm hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring",
                          direction && "text-foreground"
                        )}
                        onClick={() => onSortChange({ id: column.id, desc: direction === "ascending" })}
                      >
                        {column.label}
                        <Icon aria-hidden className={cn("size-3.5", !direction && "opacity-50")} />
                      </button>
                    ) : (
                      <span className={column.hideLabel ? "sr-only" : undefined}>{column.label}</span>
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          </TableHeader>
          <TableBody className={loading ? "opacity-60" : undefined}>
            {visible.map((row, index) => {
              const id = rowId(row)
              const checked = selection?.selected.has(id) ?? false
              const tone = rowTone?.(row)
              return (
                <TableRow
                  key={id}
                  data-testid={testId(test, "row", id)}
                  data-index={index}
                  data-row={id}
                  // Sorting moves the row in the page, which would start a finished animation again.
                  onAnimationEnd={({ target, currentTarget }) => {
                    if (target === currentTarget) delete currentTarget.dataset.changed
                  }}
                  data-tone={tone}
                  data-state={checked ? "selected" : undefined}
                  className={cn(
                    tone && { success: "bg-success-soft/40 [&>*:first-child]:shadow-[inset_3px_0_0_var(--success)]", warning: "bg-warning-soft/40 [&>*:first-child]:shadow-[inset_3px_0_0_var(--warning)]", danger: "bg-danger-soft/40 [&>*:first-child]:shadow-[inset_3px_0_0_var(--danger)]" }[tone],
                    drag?.from === index && "opacity-40",
                    // No line where letting go would leave the row in its place.
                    moves && drag.gap === index && "[&>*]:shadow-[inset_0_3px_0_var(--primary)]",
                    moves && drag.gap === visible.length && index === visible.length - 1 && "[&>*]:shadow-[inset_0_-3px_0_var(--primary)]"
                  )}
                >
                  {reorder && (
                    <TableCell className="py-0 pr-0 pl-2">
                      <button
                        type="button"
                        data-handle={id}
                        data-testid={testId(test, "move", id)}
                        aria-label={labels.reorder?.(reorder.rowName(row), current * pageSize + index + 1)}
                        className="grid size-7 cursor-grab touch-none place-items-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                        onPointerDown={(event) => {
                          let gap: number | null = index
                          startPointerDrag(event, {
                            onStart: (x, y) => setDrag({ from: index, gap: index, start: { x, y } }),
                            onMove: (x, y) => {
                              moveGhost(ghost.current, x, y)
                              const next = gapAt(x, y)
                              if (next !== gap) setDrag((current) => current && { ...current, gap: next ?? current.from })
                              gap = next
                              return next !== null
                            },
                            onDrop: () => {
                              setDrag(null)
                              if (gap === null) return
                              const to = gap > index ? gap - 1 : gap
                              if (to !== index) move(row, current * pageSize + to)
                            },
                            onCancel: () => setDrag(null),
                          })
                        }}
                        onKeyDown={(event) => {
                          const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
                          if (step === undefined) return
                          event.preventDefault()
                          move(row, current * pageSize + index + step)
                        }}
                      >
                        <GripVertical aria-hidden className="size-4" />
                      </button>
                    </TableCell>
                  )}
                  {selection && (
                    <TableCell className="px-3 py-0">
                      <SelectBox
                        test={testId(test, "select", id)}
                        label={labels.selectRow(rowName?.(row) ?? id)}
                        checked={checked}
                        disabled={!(selection.canSelect?.(row) ?? true)}
                        onChange={(on) => toggle([id], on)}
                      />
                    </TableCell>
                  )}
                  {columns.map((column) =>
                    column.rowHeader ? (
                      <th key={column.id} scope="row" data-testid={testId(test, "cell", id, column.id)} className="h-(--row-height) px-3 text-left font-medium whitespace-nowrap">
                        {column.cell(row)}
                      </th>
                    ) : (
                      <TableCell
                        key={column.id}
                        data-testid={testId(test, "cell", id, column.id)}
                        className={cn("h-(--row-height) px-3 py-0", column.align === "right" && "text-right tabular-nums")}
                      >
                        {column.cell(row)}
                      </TableCell>
                    )
                  )}
                </TableRow>
              )
            })}
            {loading &&
              visible.length === 0 &&
              Array.from({ length: pageSize }, (_, index) => (
                <TableRow key={index} className="hover:bg-transparent">
                  {reorder && <TableCell />}
                  {selection && <TableCell className="px-3 py-0" />}
                  {columns.map((column) => (
                    <TableCell key={column.id} className="h-(--row-height) px-3 py-0">
                      <Skeleton className={cn("h-4 w-24", column.align === "right" && "ml-auto")} />
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            {!loading && visible.length === 0 && (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length + extra} data-testid={testId(test, "empty")} className="h-48 text-center">
                  {empty}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </table>
      </div>
      {count > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2">
          <span data-testid={testId(test, "range")} className="text-sm text-muted-foreground tabular-nums">
            {labels.range(current * pageSize + 1, Math.min(count, (current + 1) * pageSize), count)}
          </span>
          <div className="flex flex-wrap items-center gap-3">
            {pageSizes && (
              <Select items={pageSizes.options.map((size) => ({ value: String(size), label: labels.perPage?.(size) ?? size }))} value={String(pageSize)} onValueChange={(size) => pageSizes.onChange(Number(size))}>
                <SelectTrigger data-testid={testId(test, "page-size")} aria-label={labels.pageSize}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {pageSizes.options.map((size) => (
                    <SelectItem key={size} data-testid={testId(test, "page-size-option", size)} value={String(size)}>
                      {labels.perPage?.(size) ?? size}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            {(pageSizes || lastPage > 0) && <Pagination data-testid={testId(test, "pagination")} page={current} count={lastPage + 1} onChange={onPageChange} labels={{ ...labels, pages: labels.pages ? `${labels.pages}: ${label}` : label }} />}
          </div>
        </div>
      )}
      {reorder && (
        <p aria-live="polite" className="sr-only">
          {announcement}
        </p>
      )}
      {reorder && drag && visible[drag.from] !== undefined && (
        <DragGhost ref={ghost} start={drag.start} offset={{ x: 14, y: -18 }} className="w-max max-w-72 truncate px-3 py-2 font-medium">
          {reorder.rowName(visible[drag.from])}
        </DragGhost>
      )}
    </section>
  )
}

interface SelectBoxProps {
  test: string
  label: string
  checked: boolean
  mixed?: boolean
  disabled: boolean
  onChange: (on: boolean) => void
}

/** Native, because the browser draws and announces the partly selected state by itself. */
function SelectBox({ test, label, checked, mixed = false, disabled, onChange }: SelectBoxProps) {
  return (
    <input
      type="checkbox"
      data-testid={test}
      aria-label={label}
      className="block size-4 cursor-pointer accent-primary disabled:cursor-not-allowed"
      checked={checked}
      disabled={disabled}
      ref={(input) => {
        if (input) input.indeterminate = mixed
      }}
      onChange={(event) => onChange(event.target.checked)}
    />
  )
}
