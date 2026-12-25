import { Download, PanelRightOpen, Plus, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router"

import { DataTable, type DataTableColumn } from "@/components/data-table"
import { DateRangePicker } from "@/components/date-range-picker"
import { FilterBar, type ActiveFilter } from "@/components/filter-bar"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { SegmentedControl } from "@/components/segmented-control"
import { SelectionBar } from "@/components/selection-bar"
import { Button, buttonVariants } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useI18n } from "@/i18n/use-i18n"
import { isIsoDate } from "@/lib/form-values"
import { PAGE_SIZES, useFilters } from "@/lib/use-filters"

import {
  addDays,
  flagOf,
  inRange,
  inTab,
  matchesQuery,
  ORDER_TABS,
  type OrderTab,
  SAMPLE_TODAY,
} from "./logic"
import { OrderBadge } from "./order-badge"
import { OrderQuickLook } from "./order-quick-look"
import { RejectDialog } from "./reject-dialog"
import { DEPARTMENTS, type PurchaseOrder } from "./types"
import { useOrders } from "./use-orders"
import { cn } from "@/lib/utils"

/** Vietnamese collation, so Đ sorts after D instead of after Z. ISO dates and codes sort correctly as text too. */
const byText =
  (field: "code" | "vendor" | "requester" | "dueAt") =>
  (a: PurchaseOrder, b: PurchaseOrder) =>
    a[field].localeCompare(b[field], "vi")

function downloadCsv(orders: PurchaseOrder[]) {
  const fields = [
    "code",
    "vendor",
    "department",
    "requester",
    "amount",
    "currency",
    "createdAt",
    "dueAt",
    "status",
  ] as const
  // A leading = + - @ would run as a formula when the file is opened in Excel.
  const cell = (value: unknown) =>
    `"${String(value)
      .replace(/^[=+\-@]/, "'$&")
      .replaceAll('"', '""')}"`
  const rows = [
    fields.join(","),
    ...orders.map((order) =>
      fields.map((field) => cell(order[field])).join(",")
    ),
  ]
  // Excel needs the byte order mark to read Vietnamese as UTF-8.
  const url = URL.createObjectURL(
    new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv" })
  )
  const link = Object.assign(document.createElement("a"), {
    href: url,
    download: "purchase-orders.csv",
  })
  link.click()
  URL.revokeObjectURL(url)
}

export function OrdersPage() {
  const { t, ui, money, date, calendarLocale, intlTag } = useI18n()
  const { orders, left, approve } = useOrders()
  const filters = useFilters()
  const setUrl = filters.set
  const [selection, setSelection] = useState<ReadonlySet<string>>(new Set())
  const [changed, setChanged] = useState<ReadonlySet<string>>()
  const [rejecting, setRejecting] = useState<string[] | null>(null)
  const [viewing, setViewing] = useState<string | null>(null)

  const tab =
    ORDER_TABS.find((name) => name === filters.text("tab")) ?? "pending"
  const department =
    DEPARTMENTS.find((name) => name === filters.text("department")) ?? "all"
  const query = filters.text("q")
  const from = filters.text("from")
  const to = filters.text("to")
  const due = useMemo(
    () => (isIsoDate(from) && isIsoDate(to) ? { from, to } : null),
    [from, to]
  )
  const [sortId, sortDirection] = (filters.text("sort") || "dueAt.asc").split(
    "."
  )

  /** Also drops the selection, so hidden rows are never acted on. */
  function setFilter(changes: Record<string, string | null>) {
    setSelection(new Set())
    setUrl(changes)
  }

  const scoped = useMemo(
    () =>
      orders.filter(
        (order) =>
          (department === "all" || order.department === department) &&
          matchesQuery(order, query) &&
          inRange(order.dueAt, due)
      ),
    [orders, department, query, due]
  )
  const rows = useMemo(
    () => scoped.filter((order) => inTab(order, tab, left)),
    [scoped, tab, left]
  )
  const counts = useMemo(
    () =>
      Object.fromEntries(
        ORDER_TABS.map((name) => [
          name,
          scoped.filter((order) => inTab(order, name, left)).length,
        ])
      ),
    [scoped, left]
  ) as Record<OrderTab, number>

  const duePresets = [
    {
      label: t("filter.past"),
      range: { from: "2026-01-01", to: addDays(SAMPLE_TODAY, -1) },
    },
    {
      label: t("filter.today"),
      range: { from: SAMPLE_TODAY, to: SAMPLE_TODAY },
    },
    {
      label: t("filter.week"),
      range: { from: SAMPLE_TODAY, to: addDays(SAMPLE_TODAY, 6) },
    },
  ]
  const active: ActiveFilter[] = []
  if (query)
    active.push({
      id: "q",
      label: query,
      onRemove: () => setFilter({ q: null }),
    })
  if (department !== "all") {
    active.push({
      id: "department",
      label: `${t("orders.department")}: ${t(`dept.${department}`)}`,
      onRemove: () => setFilter({ department: null }),
    })
  }
  if (due) {
    const preset = duePresets.find(
      ({ range }) => range.from === due.from && range.to === due.to
    )
    active.push({
      id: "due",
      label: `${t("orders.due")}: ${preset?.label ?? `${date(due.from)} – ${date(due.to)}`}`,
      onRemove: () => setFilter({ from: null, to: null }),
    })
  }

  const columns: DataTableColumn<PurchaseOrder>[] = [
    {
      id: "code",
      label: t("orders.code"),
      compare: byText("code"),
      cell: (order) => (
        <Link
          data-testid={`orders-open-${order.code}`}
          className="font-medium underline-offset-4 hover:underline"
          to={`/purchase-orders/${order.code}`}
        >
          {order.code}
        </Link>
      ),
    },
    {
      id: "vendor",
      label: t("orders.vendor"),
      compare: byText("vendor"),
      rowHeader: true,
      cell: (order) => order.vendor,
    },
    {
      id: "department",
      label: t("orders.department"),
      compare: (a, b) =>
        t(`dept.${a.department}`).localeCompare(
          t(`dept.${b.department}`),
          "vi"
        ),
      cell: (order) => t(`dept.${order.department}`),
    },
    {
      id: "requester",
      label: t("orders.requester"),
      compare: byText("requester"),
      cell: (order) => order.requester,
    },
    {
      id: "amount",
      label: t("orders.amount"),
      align: "right",
      // Amounts in different currencies are not comparable, so they sort within their own currency.
      compare: (a, b) =>
        a.currency.localeCompare(b.currency) || a.amount - b.amount,
      cell: (order) => money(order.amount, order.currency),
    },
    {
      id: "dueAt",
      label: t("orders.due"),
      compare: byText("dueAt"),
      cell: (order) => (
        <span className="tabular-nums">{date(order.dueAt)}</span>
      ),
    },
    {
      id: "status",
      label: t("orders.status"),
      cell: (order) => <OrderBadge flag={flagOf(order, left)} />,
    },
    {
      id: "view",
      label: t("quick.column"),
      hideLabel: true,
      align: "right",
      cell: (order) => (
        <Button
          data-testid={`orders-quick-look-${order.code}`}
          variant="ghost"
          size="icon-sm"
          aria-label={t("quick.open", { code: order.code })}
          title={t("quick.open", { code: order.code })}
          onClick={() => setViewing(order.code)}
        >
          <PanelRightOpen aria-hidden />
        </Button>
      ),
    },
  ]

  const selected = [...selection]
  const filtered = active.length > 0 || tab !== "all"

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("orders.title")}
        description={t("orders.waiting", {
          count: orders.filter((order) => order.status === "pending").length,
        })}
        actions={
          <Link
            data-testid="order-add"
            to="/purchase-orders/new"
            className={cn(buttonVariants())}
          >
            <Plus aria-hidden data-icon="inline-start" />
            {t("new.create")}
          </Link>
        }
      />

      <FilterBar
        active={active}
        onClear={() =>
          setFilter({ q: null, department: null, from: null, to: null })
        }
        labels={ui.filterBar}
        actions={
          <Button
            data-testid="orders-export"
            variant="outline"
            disabled={rows.length === 0}
            onClick={() => downloadCsv(rows)}
          >
            <Download aria-hidden data-icon="inline-start" />
            {t("orders.export")}
          </Button>
        }
      >
        <div className="relative w-full sm:w-96">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            data-testid="orders-search"
            type="search"
            className="pl-8"
            aria-label={t("common.search")}
            placeholder={t("orders.searchPlaceholder")}
            value={query}
            onChange={(event) => setFilter({ q: event.target.value })}
          />
        </div>
        <Select
          items={{
            all: t("orders.allDepartments"),
            ...Object.fromEntries(
              DEPARTMENTS.map((name) => [name, t(`dept.${name}`)])
            ),
          }}
          value={department}
          onValueChange={(value) =>
            setFilter({ department: value === "all" ? null : value })
          }
        >
          <SelectTrigger
            data-testid="orders-department"
            aria-label={t("orders.department")}
            className="min-w-44"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem data-testid="orders-department-all" value="all">
              {t("orders.allDepartments")}
            </SelectItem>
            {DEPARTMENTS.map((name) => (
              <SelectItem
                data-testid={`orders-department-${name}`}
                key={name}
                value={name}
              >
                {t(`dept.${name}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DateRangePicker
          value={due}
          onChange={(range) =>
            setFilter({ from: range?.from ?? null, to: range?.to ?? null })
          }
          presets={duePresets}
          locale={intlTag}
          calendarLocale={calendarLocale}
          labels={{ name: t("orders.due"), any: t("filter.anyDue") }}
        />
      </FilterBar>

      <DataTable
        data-testid="orders"
        label={t("orders.title")}
        columns={columns}
        rows={rows}
        rowId={(order) => order.code}
        sort={{ id: sortId, desc: sortDirection === "desc" }}
        onSortChange={(sort) =>
          setFilter({ sort: `${sort.id}.${sort.desc ? "desc" : "asc"}` })
        }
        page={filters.page}
        onPageChange={(page) => setFilter({ page: String(page + 1) })}
        pageSize={filters.pageSize}
        pageSizes={{
          options: PAGE_SIZES,
          onChange: (size) => setFilter({ size: String(size) }),
        }}
        selection={{
          selected: selection,
          onChange: setSelection,
          canSelect: (order) => order.status === "pending",
        }}
        toolbar={
          <SelectionBar
            data-testid="orders-selection"
            count={selected.length}
            onClear={() => setSelection(new Set())}
            labels={{
              ...ui.selectionBar,
              selected: (count) => t("orders.selected", { count }),
            }}
            idle={
              <SegmentedControl
                data-testid="orders-tab"
                label={t("orders.status")}
                options={ORDER_TABS.map((name) => ({
                  value: name,
                  label: t(`orders.tab.${name}`),
                  count: counts[name],
                }))}
                value={tab}
                onChange={(value) => setFilter({ tab: value })}
              />
            }
          >
            <Button
              data-testid="orders-reject-selected"
              variant="outline"
              onClick={() => setRejecting(selected)}
            >
              {t("orders.rejectCount", { count: selected.length })}
            </Button>
            <Button
              data-testid="orders-approve-selected"
              data-agent-confirm=""
              onClick={() => {
                approve(selected)
                setChanged(selection)
                setSelection(new Set())
              }}
            >
              {t("orders.approveCount", { count: selected.length })}
            </Button>
          </SelectionBar>
        }
        changed={changed}
        empty={
          <EmptyState
            title={t("orders.empty")}
            description={filtered ? t("orders.emptyHint") : undefined}
          >
            {filtered && (
              <Button
                data-testid="orders-clear-filters"
                variant="outline"
                onClick={() =>
                  setFilter({
                    q: null,
                    department: null,
                    from: null,
                    to: null,
                    tab: "all",
                  })
                }
              >
                {ui.filterBar.clear}
              </Button>
            )}
          </EmptyState>
        }
        labels={{
          ...ui.dataTable,
          selectPage: t("orders.selectPage"),
          range: (from, to, total) => t("orders.range", { from, to, total }),
        }}
      />

      <OrderQuickLook
        order={orders.find((order) => order.code === viewing)}
        onClose={() => setViewing(null)}
        onReject={(code) => setRejecting([code])}
      />
      <RejectDialog
        codes={rejecting ?? []}
        open={rejecting !== null}
        onOpenChange={(open) => !open && setRejecting(null)}
        onDone={() => setSelection(new Set())}
      />
    </div>
  )
}
