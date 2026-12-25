import { Ellipsis, Pencil, Plus, Power, PowerOff, Search } from "lucide-react"
import { useMemo, useState } from "react"
import { Link } from "react-router"

import { ColumnPicker } from "@/components/column-picker"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { FilterBar, type ActiveFilter } from "@/components/filter-bar"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { SegmentedControl } from "@/components/segmented-control"
import { TagList } from "@/components/tag-list"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useHiddenColumns } from "@/hooks/use-hidden-columns"
import { useI18n } from "@/i18n/use-i18n"
import { PAGE_SIZES, useFilters } from "@/lib/use-filters"
import { useOrders } from "@/orders/use-orders"

import { matchesSupplier, ordersBySupplier } from "./logic"
import { SupplierBadge } from "./supplier-badge"
import { SupplierFormDialog } from "./supplier-form-dialog"
import { CATEGORIES, type Supplier } from "./types"
import { useSuppliers } from "./use-suppliers"

const TABS = ["active", "inactive", "all"] as const

const byText =
  (field: "code" | "name" | "contact") => (a: Supplier, b: Supplier) =>
    a[field].localeCompare(b[field], "vi")

export function SuppliersPage() {
  const { t, ui, money, number } = useI18n()
  const { suppliers, setActive } = useSuppliers()
  const { orders } = useOrders()
  const filters = useFilters()
  const setFilter = filters.set
  const [hidden, setHidden] = useHiddenColumns("erp.suppliers.columns", [
    "taxId",
    "email",
    "currency",
    "paymentDays",
    "pending",
  ])
  // The code outlives closing, so the title does not change while the dialog fades out.
  const [form, setForm] = useState<{ open: boolean; code?: string }>({
    open: false,
  })

  const tab = TABS.find((name) => name === filters.text("tab")) ?? "active"
  const category =
    CATEGORIES.find((name) => name === filters.text("category")) ?? "all"
  const query = filters.text("q")
  const [sortId, sortDirection] = (filters.text("sort") || "name.asc").split(
    "."
  )

  const scoped = useMemo(
    () =>
      suppliers.filter(
        (supplier) =>
          (category === "all" || supplier.categories.includes(category)) &&
          matchesSupplier(supplier, query)
      ),
    [suppliers, category, query]
  )
  const inTab = (supplier: Supplier, name: (typeof TABS)[number]) =>
    name === "all" || supplier.status === name
  const rows = scoped.filter((supplier) => inTab(supplier, tab))
  const totals = useMemo(() => ordersBySupplier(orders), [orders])
  const pendingOf = (supplier: Supplier) =>
    totals.get(supplier.code)?.pending ?? 0

  const active: ActiveFilter[] = []
  if (query)
    active.push({
      id: "q",
      label: query,
      onRemove: () => setFilter({ q: null }),
    })
  if (category !== "all")
    active.push({
      id: "category",
      label: `${t("suppliers.categories")}: ${t(`category.${category}`)}`,
      onRemove: () => setFilter({ category: null }),
    })

  const columns: DataTableColumn<Supplier>[] = [
    {
      id: "code",
      label: t("suppliers.code"),
      compare: byText("code"),
      cell: (supplier) => supplier.code,
    },
    {
      id: "name",
      label: t("suppliers.name"),
      rowHeader: true,
      compare: byText("name"),
      cell: (supplier) => (
        <Link
          data-testid={`suppliers-open-${supplier.code}`}
          className="underline-offset-4 hover:underline"
          to={`/suppliers/${supplier.code}`}
        >
          {supplier.name}
        </Link>
      ),
    },
    {
      id: "categories",
      label: t("suppliers.categories"),
      cell: (supplier) => (
        <TagList
          data-testid={`suppliers-categories-${supplier.code}`}
          label={`${t("suppliers.categories")}: ${supplier.name}`}
          tags={supplier.categories.map((name) => ({
            id: name,
            label: t(`category.${name}`),
          }))}
          labels={ui.tagList}
        />
      ),
    },
    {
      id: "taxId",
      label: t("suppliers.taxId"),
      cell: (supplier) => supplier.taxId ?? "–",
    },
    {
      id: "contact",
      label: t("suppliers.contact"),
      compare: byText("contact"),
      cell: (supplier) => supplier.contact,
    },
    {
      id: "phone",
      label: t("suppliers.phone"),
      cell: (supplier) => (
        <span className="tabular-nums">{supplier.phone}</span>
      ),
    },
    {
      id: "email",
      label: t("suppliers.email"),
      cell: (supplier) => supplier.email ?? "–",
    },
    {
      id: "currency",
      label: t("suppliers.currency"),
      cell: (supplier) => supplier.currency,
    },
    {
      id: "paymentDays",
      label: t("suppliers.paymentDays"),
      align: "right",
      compare: (a, b) => a.paymentDays - b.paymentDays,
      cell: (supplier) =>
        t("suppliers.daysCount", { count: number(supplier.paymentDays) }),
    },
    {
      id: "pending",
      label: t("suppliers.pending"),
      align: "right",
      compare: (a, b) => pendingOf(a) - pendingOf(b),
      cell: (supplier) => number(pendingOf(supplier)),
    },
    {
      id: "approved",
      label: t("suppliers.approved"),
      align: "right",
      cell: (supplier) =>
        totals
          .get(supplier.code)
          ?.approved.map((sum) => money(sum.amount, sum.currency))
          .join(" + ") || "–",
    },
    {
      id: "status",
      label: t("suppliers.status"),
      cell: (supplier) => <SupplierBadge status={supplier.status} />,
    },
    {
      id: "actions",
      label: t("suppliers.actions"),
      hideLabel: true,
      align: "right",
      cell: (supplier) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                data-testid={`suppliers-actions-${supplier.code}`}
                variant="ghost"
                size="icon-sm"
                aria-label={t("suppliers.actionsFor", { name: supplier.name })}
              />
            }
          >
            <Ellipsis aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-auto min-w-44">
            <DropdownMenuItem
              data-testid={`suppliers-edit-${supplier.code}`}
              onClick={() => setForm({ open: true, code: supplier.code })}
            >
              <Pencil aria-hidden />
              {t("suppliers.editShort")}
            </DropdownMenuItem>
            {supplier.status === "active" ? (
              <DropdownMenuItem
                data-testid={`suppliers-deactivate-${supplier.code}`}
                onClick={() => setActive(supplier.code, false)}
              >
                <PowerOff aria-hidden />
                {t("suppliers.deactivate")}
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem
                data-testid={`suppliers-activate-${supplier.code}`}
                onClick={() => setActive(supplier.code, true)}
              >
                <Power aria-hidden />
                {t("suppliers.activate")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("suppliers.title")}
        description={t("suppliers.activeCount", {
          count: suppliers.filter((item) => item.status === "active").length,
        })}
        actions={
          <Button
            data-testid="supplier-add"
            onClick={() => setForm({ open: true })}
          >
            <Plus aria-hidden data-icon="inline-start" />
            {t("suppliers.add")}
          </Button>
        }
      />

      <FilterBar
        active={active}
        onClear={() => setFilter({ q: null, category: null })}
        labels={ui.filterBar}
        actions={
          <ColumnPicker
            columns={columns}
            hidden={hidden}
            onChange={setHidden}
            labels={ui.columnPicker}
          />
        }
      >
        <div className="relative w-full sm:w-96">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            data-testid="suppliers-search"
            type="search"
            className="pl-8"
            aria-label={t("common.search")}
            placeholder={t("suppliers.searchPlaceholder")}
            value={query}
            onChange={(event) => setFilter({ q: event.target.value })}
          />
        </div>
        <Select
          items={{
            all: t("suppliers.allCategories"),
            ...Object.fromEntries(
              CATEGORIES.map((name) => [name, t(`category.${name}`)])
            ),
          }}
          value={category}
          onValueChange={(value) =>
            setFilter({ category: value === "all" ? null : value })
          }
        >
          <SelectTrigger
            data-testid="suppliers-category"
            aria-label={t("suppliers.categories")}
            className="min-w-44"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem data-testid="suppliers-category-all" value="all">
              {t("suppliers.allCategories")}
            </SelectItem>
            {CATEGORIES.map((name) => (
              <SelectItem
                data-testid={`suppliers-category-${name}`}
                key={name}
                value={name}
              >
                {t(`category.${name}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FilterBar>

      <DataTable
        data-testid="suppliers"
        label={t("suppliers.title")}
        columns={columns}
        hidden={hidden}
        rows={rows}
        rowId={(supplier) => supplier.code}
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
        toolbar={
          <SegmentedControl
            data-testid="suppliers-tab"
            label={t("suppliers.status")}
            options={TABS.map((name) => ({
              value: name,
              label:
                name === "all"
                  ? t("orders.tab.all")
                  : t(`suppliers.status.${name}`),
              count: scoped.filter((supplier) => inTab(supplier, name)).length,
            }))}
            value={tab}
            onChange={(value) => setFilter({ tab: value })}
          />
        }
        empty={
          <EmptyState
            title={t("suppliers.empty")}
            description={t("suppliers.emptyHint")}
          >
            <Button
              data-testid="suppliers-clear-filters"
              variant="outline"
              onClick={() => setFilter({ q: null, category: null, tab: "all" })}
            >
              {ui.filterBar.clear}
            </Button>
          </EmptyState>
        }
        labels={ui.dataTable}
      />

      <SupplierFormDialog
        open={form.open}
        supplier={suppliers.find((item) => item.code === form.code)}
        onClose={() => setForm((current) => ({ ...current, open: false }))}
      />
    </div>
  )
}
