import { zodResolver } from "@hookform/resolvers/zod"
import {
  Activity,
  CircleCheck,
  CircleDashed,
  Coins,
  Ellipsis,
  Pencil,
  Percent,
  Plus,
  ShoppingCart,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react"
import { useEffect, useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { Link } from "react-router"
import { z } from "zod"

import { ChartCard, ShareChart, TrendChart } from "@/components/charts"
import { ColumnPicker } from "@/components/column-picker"
import {
  DataTable,
  type DataTableColumn,
  type DataTableSort,
} from "@/components/data-table"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { Item, ItemList } from "@/components/item-list"
import { LiveStatus } from "@/components/live-status"
import { Meter } from "@/components/meter"
import { NumberInput } from "@/components/number-input"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { SegmentedControl } from "@/components/segmented-control"
import { SelectInput } from "@/components/select-input"
import { SelectionBar } from "@/components/selection-bar"
import { StatCard } from "@/components/stat-card"
import { StatusBadge } from "@/components/status-badge"
import { Button, buttonVariants } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { PurchasingOverview } from "@/dashboard/purchasing-overview"
import { useHiddenColumns } from "@/hooks/use-hidden-columns"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { PRODUCTS, REVENUE_PARTS, SALES_BY_MONTH, VISITS } from "./data/figures"
import { PEOPLE } from "./data/people"
import { SECTION_KINDS, type Section } from "./data/work"
import { RecentPayments } from "./payments"
import { useAppData } from "./state"
import { dashboardText } from "./text/dashboards"
import { shellText } from "@/app/shell-text"
import { cn } from "@/lib/utils"

/** A figure and the one before it, with how much it changed. */
export function useStat() {
  const { format } = useApp()
  return (
    now: number,
    before: number,
    show: (value: number) => string,
    hint: (value: string) => string,
    moreIsGood = true
  ) => ({
    value: show(now),
    hint: hint(show(before)),
    change: {
      value: format.change(now / before - 1),
      direction: now >= before ? ("up" as const) : ("down" as const),
      tone: now >= before === moreIsGood ? ("good" as const) : ("bad" as const),
    },
  })
}

export function OverviewPage() {
  const t = useText(dashboardText)
  const { pages } = useText(shellText)
  const { format, share, ui } = useApp()
  const stat = useStat()
  const [days, setDays] = useState<7 | 30 | 90>(90)
  const visits = useMemo(
    () =>
      VISITS.slice(-days).map((item) => ({
        day: item.day,
        web: Math.round(item.web * share),
        phone: Math.round(item.phone * share),
      })),
    [days, share]
  )

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader title={pages["/"]} description={t.overviewHint} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          data-testid="stat-revenue"
          icon={Coins}
          label={t.revenue}
          {...stat(
            2_610_000_000 * share,
            2_320_000_000 * share,
            (value) => format.money(value),
            t.before
          )}
        />
        <StatCard
          data-testid="stat-new-customers"
          icon={UserPlus}
          label={t.newCustomers}
          {...stat(1234 * share, 1542 * share, format.number, t.before)}
        />
        <StatCard
          data-testid="stat-active-accounts"
          icon={Users}
          label={t.activeAccounts}
          {...stat(45_678 * share, 40_602 * share, format.number, t.before)}
        />
        <StatCard
          data-testid="stat-growth"
          icon={Activity}
          label={t.growth}
          {...stat(0.125, 0.113, format.percent, t.before)}
        />
      </div>
      <PurchasingOverview />
      <ChartCard
        data-testid="chart-visits"
        title={t.visits}
        description={t.visitsHint}
        table={{
          rows: visits,
          labels: ui.chartCard,
          columns: [
            {
              key: "day",
              label: t.day,
              format: (value) => format.date(String(value)),
            },
            {
              key: "web",
              label: t.web,
              format: (value) => format.number(Number(value)),
            },
            {
              key: "phone",
              label: t.phone,
              format: (value) => format.number(Number(value)),
            },
          ],
        }}
        action={
          <SegmentedControl
            data-testid="visits-range"
            label={t.range}
            options={([90, 30, 7] as const).map((count) => ({
              value: String(count),
              label: t.ranges[count],
            }))}
            value={String(days)}
            onChange={(value) => setDays(Number(value) as typeof days)}
          />
        }
      >
        <TrendChart
          stacked
          label={t.visits}
          data={visits}
          x="day"
          formatX={format.day}
          formatValue={format.number}
          series={[
            { key: "phone", label: t.phone, color: "compare" },
            { key: "web", label: t.web },
          ]}
        />
      </ChartCard>
      <SectionTable />
    </div>
  )
}

const TABS = ["all", "unassigned", "over"] as const

function SectionTable() {
  const t = useText(dashboardText)
  const { ui } = useApp()
  const { sections, setSections } = useAppData()
  const [tab, setTab] = useState<(typeof TABS)[number]>("all")
  const [sort, setSort] = useState<DataTableSort | null>(null)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(10)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [changed, setChanged] = useState<ReadonlySet<string>>()
  const [hidden, setHidden] = useHiddenColumns("erp.sections.columns")
  const [form, setForm] = useState<{ open: boolean; id?: string }>({
    open: false,
  })

  const inTab = (section: Section, name: typeof tab) =>
    name === "all" ||
    (name === "unassigned"
      ? section.reviewer === ""
      : section.pages > section.limit)
  const rows = sections.filter((section) => inTab(section, tab))
  const change = (id: string, changes: Partial<Section>) =>
    setSections((all) =>
      all.map((item) => (item.id === id ? { ...item, ...changes } : item))
    )

  function remove(ids: ReadonlySet<string>) {
    const before = sections
    setSections(sections.filter((item) => !ids.has(item.id)))
    setSelected(new Set())
    const [first] = before.filter((item) => ids.has(item.id))
    notify.success(
      ids.size === 1 ? t.removed(first.name) : t.removedMany(ids.size),
      { label: t.undo, onClick: () => setSections(before) }
    )
  }

  const columns: DataTableColumn<Section>[] = [
    {
      id: "name",
      label: t.section,
      rowHeader: true,
      compare: (a, b) => a.name.localeCompare(b.name, "vi"),
      cell: (row) => row.name,
    },
    {
      id: "kind",
      label: t.kind,
      cell: (row) => (
        <span className="text-muted-foreground">{t.kinds[row.kind]}</span>
      ),
    },
    {
      id: "status",
      label: t.status,
      cell: (row) => (
        <StatusBadge
          tone={row.done ? "success" : "neutral"}
          icon={row.done ? CircleCheck : CircleDashed}
        >
          {row.done ? t.done : t.writing}
        </StatusBadge>
      ),
    },
    {
      id: "pages",
      label: t.pages,
      align: "right",
      compare: (a, b) => a.pages - b.pages,
      cell: (row) => (
        <span
          className={
            row.pages > row.limit ? "font-medium text-danger" : undefined
          }
        >
          {row.pages}
        </span>
      ),
    },
    { id: "limit", label: t.limit, align: "right", cell: (row) => row.limit },
    {
      id: "reviewer",
      label: t.reviewer,
      cell: (row) =>
        row.reviewer || (
          <SelectInput
            data-testid={`sections-assign-${row.id}`}
            aria-label={`${t.assign}: ${row.name}`}
            className="w-44"
            size="sm"
            value=""
            placeholder={t.assign}
            options={PEOPLE.map((name) => ({ value: name, label: name }))}
            onChange={(reviewer) => change(row.id, { reviewer })}
          />
        ),
    },
    {
      id: "actions",
      label: t.actions,
      hideLabel: true,
      align: "right",
      cell: (row) => (
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                data-testid={`sections-actions-${row.id}`}
                variant="ghost"
                size="icon-sm"
                aria-label={t.actionsFor(row.name)}
              />
            }
          >
            <Ellipsis aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem
              data-testid={`sections-edit-${row.id}`}
              onClick={() => setForm({ open: true, id: row.id })}
            >
              <Pencil aria-hidden />
              {t.edit}
            </DropdownMenuItem>
            <DropdownMenuItem
              data-testid={`sections-remove-${row.id}`}
              onClick={() => remove(new Set([row.id]))}
            >
              <Trash2 aria-hidden />
              {t.remove}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ]

  return (
    <section className="grid gap-3 [&>*]:min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-medium">{t.proposal}</h2>
        <ColumnPicker
          columns={columns}
          hidden={hidden}
          onChange={setHidden}
          labels={ui.columnPicker}
        />
        <Button
          data-testid="section-add"
          onClick={() => setForm({ open: true })}
        >
          <Plus aria-hidden data-icon="inline-start" />
          {t.addSection}
        </Button>
      </div>
      <DataTable
        data-testid="sections"
        label={t.proposal}
        columns={columns}
        hidden={hidden}
        rows={rows}
        rowId={(row) => row.id}
        sort={sort}
        onSortChange={setSort}
        page={page}
        pageSize={pageSize}
        pageSizes={{ options: [10, 20], onChange: setPageSize }}
        onPageChange={setPage}
        selection={{ selected, onChange: setSelected }}
        reorder={
          tab === "all" && sort === null
            ? {
                rowName: (row) => row.name,
                onMove: (id, to) =>
                  setSections((all) =>
                    all
                      .filter((item) => item.id !== id)
                      .toSpliced(
                        to,
                        0,
                        all.find((item) => item.id === id)!
                      )
                  ),
              }
            : undefined
        }
        toolbar={
          <SelectionBar
            data-testid="sections-selection"
            count={selected.size}
            onClear={() => setSelected(new Set())}
            labels={ui.selectionBar}
            idle={
              <>
                <SegmentedControl
                  data-testid="sections-tab"
                  label={t.status}
                  options={TABS.map((name) => ({
                    value: name,
                    label: t.tabs[name],
                    count: sections.filter((item) => inTab(item, name)).length,
                  }))}
                  value={tab}
                  onChange={(value) => {
                    setTab(value)
                    setPage(0)
                  }}
                />
                {sort && (
                  <Button
                    data-testid="sections-own-order"
                    variant="ghost"
                    className="ml-auto"
                    onClick={() => setSort(null)}
                  >
                    {t.ownOrder}
                  </Button>
                )}
              </>
            }
          >
            <Button
              data-testid="sections-remove-selected"
              variant="outline"
              onClick={() => remove(selected)}
            >
              <Trash2 aria-hidden data-icon="inline-start" />
              {t.removeCount(selected.size)}
            </Button>
          </SelectionBar>
        }
        changed={changed}
        empty={<EmptyState title={t.noSections} />}
        labels={{
          ...ui.dataTable,
          selectRow: (id) =>
            ui.dataTable.selectRow(
              sections.find((item) => item.id === id)?.name ?? id
            ),
        }}
      />
      <SectionForm
        open={form.open}
        section={sections.find((item) => item.id === form.id)}
        onClose={() => setForm((current) => ({ ...current, open: false }))}
        onSave={(values) => {
          const id = form.id ?? `M${Date.now()}`
          if (form.id) change(id, values)
          else setSections((all) => [...all, { ...values, id, done: false }])
          setChanged(new Set([id]))
        }}
      />
    </section>
  )
}

type SectionValues = Omit<Section, "id" | "done">

function SectionForm({
  open,
  section,
  onClose,
  onSave,
}: {
  open: boolean
  section?: Section
  onClose: () => void
  onSave: (values: SectionValues) => void
}) {
  const t = useText(dashboardText)
  const { ui, format } = useApp()
  const schema = useMemo(() => {
    const count = z.number({ error: t.numberNeeded }).positive(t.numberNeeded)
    return z.object({
      name: z.string().trim().min(1, t.nameNeeded),
      kind: z.enum(SECTION_KINDS),
      pages: count,
      limit: count,
      reviewer: z.string(),
    })
  }, [t])
  const values = useMemo<SectionValues>(
    () =>
      section ?? {
        name: "",
        kind: "content",
        pages: 1,
        limit: 10,
        reviewer: "",
      },
    [section]
  )
  const { control, handleSubmit, reset, formState } = useForm<SectionValues>({
    resolver: zodResolver(schema),
    mode: "onTouched",
    values,
  })
  const close = () => {
    reset(values)
    onClose()
  }
  const submit = section ? t.save : t.addSection
  return (
    <FormDialog
      data-testid="section-form"
      open={open}
      title={section ? t.editSection : t.addSection}
      dirty={formState.isDirty}
      onClose={close}
      onSubmit={() =>
        void handleSubmit((output) => {
          onSave(output)
          close()
        })()
      }
      labels={{ ...ui.formDialog, submit }}
    >
      <FormGrid>
        <FormField
          control={control}
          name="name"
          label={t.section}
          className="sm:col-span-2"
        >
          {(props) => <Input {...props} />}
        </FormField>
        <FormField control={control} name="kind" label={t.kind}>
          {(props) => (
            <SelectInput
              {...props}
              options={SECTION_KINDS.map((kind) => ({
                value: kind,
                label: t.kinds[kind],
              }))}
            />
          )}
        </FormField>
        <FormField
          control={control}
          name="reviewer"
          label={t.reviewer}
          note={ui.optional}
        >
          {(props) => (
            <SelectInput
              {...props}
              placeholder={t.assign}
              options={PEOPLE.map((name) => ({ value: name, label: name }))}
            />
          )}
        </FormField>
        <FormField control={control} name="pages" label={t.pages}>
          {(props) => <NumberInput {...props} locale={format.intl} />}
        </FormField>
        <FormField control={control} name="limit" label={t.limit}>
          {(props) => <NumberInput {...props} locale={format.intl} />}
        </FormField>
      </FormGrid>
    </FormDialog>
  )
}

/** Asks for the figures again. A real page sends its request here. */
function FiguresStatus() {
  const t = useText(dashboardText)
  const { ui, format } = useApp()
  const [takenAt, setTakenAt] = useState(() => new Date())
  const [refreshing, setRefreshing] = useState(false)
  useEffect(() => {
    if (!refreshing) return
    const timer = setTimeout(() => {
      setTakenAt(new Date())
      setRefreshing(false)
    }, 600)
    return () => clearTimeout(timer)
  }, [refreshing])
  return (
    <LiveStatus
      data-testid="figures-status"
      label={t.figuresAt(
        takenAt.toLocaleTimeString(format.intl, {
          hour: "2-digit",
          minute: "2-digit",
        })
      )}
      refreshing={refreshing}
      onRefresh={() => setRefreshing(true)}
      labels={ui.liveStatus}
    />
  )
}

export function BusinessPage() {
  const t = useText(dashboardText)
  const { pages } = useText(shellText)
  const { format, share, ui } = useApp()
  const stat = useStat()
  const [months, setMonths] = useState(12)
  const sales = useMemo(
    () =>
      SALES_BY_MONTH.slice(-months).map((item) => ({
        month: item.month,
        sales: Math.round(item.sales * share),
        target: Math.round(item.target * share),
      })),
    [months, share]
  )
  const amount = (value: string | number) => format.number(Number(value))
  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader
        title={pages["/business"]}
        description={t.businessHint}
        actions={<FiguresStatus />}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          data-testid="stat-revenue"
          icon={Coins}
          label={t.revenue}
          {...stat(
            2_610_000_000 * share,
            2_320_000_000 * share,
            format.money,
            t.before
          )}
        />
        <StatCard
          data-testid="stat-buyers"
          icon={Users}
          label={t.buyers}
          {...stat(2350 * share, 2234 * share, format.number, t.before)}
        />
        <StatCard
          data-testid="stat-orders"
          icon={ShoppingCart}
          label={t.orders}
          {...stat(1247 * share, 1274 * share, format.number, t.before)}
        />
        <StatCard
          data-testid="stat-conversion"
          icon={Percent}
          label={t.conversion}
          {...stat(0.0324, 0.0299, format.percent, t.before)}
        />
      </div>
      <div className="grid gap-4 xl:grid-cols-3 [&>*]:min-w-0">
        <div className="xl:col-span-2">
          <ChartCard
            data-testid="chart-sales"
            title={t.sales}
            description={t.millions}
            action={
              <SegmentedControl
                data-testid="sales-range"
                label={t.range}
                options={[6, 12].map((count) => ({
                  value: String(count),
                  label: t.months(count),
                }))}
                value={String(months)}
                onChange={(value) => setMonths(Number(value))}
              />
            }
            table={{
              rows: sales,
              labels: ui.chartCard,
              columns: [
                {
                  key: "month",
                  label: t.month,
                  format: (value) => format.month(String(value)),
                },
                { key: "sales", label: t.sold, format: amount },
                { key: "target", label: t.target, format: amount },
              ],
            }}
          >
            <TrendChart
              label={t.sales}
              data={sales}
              x="month"
              formatX={format.month}
              formatValue={format.number}
              series={[
                { key: "sales", label: t.sold },
                { key: "target", label: t.target, color: "compare" },
              ]}
            />
          </ChartCard>
        </div>
        <ChartCard
          data-testid="chart-parts"
          title={t.parts}
          description={t.partsHint}
        >
          <ShareChart
            label={t.parts}
            formatValue={format.number}
            formatShare={format.percent}
            parts={REVENUE_PARTS.map((part, index) => ({
              id: part.id,
              label: t.partNames[part.id],
              value: part.value * share,
              color: (index + 1) as 1 | 2 | 3 | 4,
            }))}
          />
        </ChartCard>
      </div>
      <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
        <ChartCard
          data-testid="chart-recent"
          title={t.recent}
          action={<ViewAll label={t.viewAll} />}
        >
          <RecentPayments label={t.recent} />
        </ChartCard>
        <ChartCard
          data-testid="chart-products"
          title={t.products}
          description={t.productsHint}
        >
          <ItemList data-testid="list-products" label={t.products}>
            {PRODUCTS.map((product, index) => (
              <Item
                data-testid={`product-rank-${index + 1}`}
                key={product.name}
                leading={
                  <span className="w-5 text-center font-medium text-muted-foreground tabular-nums">
                    {index + 1}
                  </span>
                }
                title={product.name}
                description={`${t.productKinds[product.kind]} · ${t.soldCount(format.number(product.sold * share))}`}
                trailing={
                  <span className="grid tabular-nums">
                    <span className="font-medium">
                      {format.number(product.revenue * share)}
                    </span>
                    <span
                      className={
                        product.change < 0 ? "text-danger" : "text-success"
                      }
                    >
                      {format.change(product.change)}
                    </span>
                  </span>
                }
              >
                {product.stock && (
                  <div className="ml-8">
                    <Meter
                      data-testid={`product-stock-${index + 1}`}
                      label={t.inStock}
                      value={product.stock.left}
                      max={product.stock.full}
                      text={`${format.number(product.stock.left)} / ${format.number(product.stock.full)}`}
                      tone={
                        product.stock.left / product.stock.full < 0.2
                          ? "warning"
                          : "neutral"
                      }
                    />
                  </div>
                )}
              </Item>
            ))}
          </ItemList>
        </ChartCard>
      </div>
    </div>
  )
}

export function ViewAll({ label }: { label: string }) {
  return (
    <Link
      data-testid="recent-payments-view-all"
      to="/transactions"
      className={cn(buttonVariants({ variant: "outline" }))}
    >
      {label}
    </Link>
  )
}
