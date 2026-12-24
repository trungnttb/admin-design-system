import { zodResolver } from "@hookform/resolvers/zod"
import {
  Bell,
  CircleCheck,
  CircleHelp,
  CircleX,
  Clock,
  Coins,
  CreditCard,
  Download,
  Eye,
  Receipt,
  RotateCcw,
  ShieldCheck,
  TriangleAlert,
  Undo2,
  Users,
  type LucideIcon,
} from "lucide-react"
import { useMemo, useState } from "react"
import { useForm } from "react-hook-form"
import { z } from "zod"

import { ActionTile } from "@/components/action-tile"
import { BarsChart, ChartCard, ShareChart } from "@/components/charts"
import { ColumnPicker } from "@/components/column-picker"
import { ConfirmDialog } from "@/components/confirm-dialog"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { DetailList, DetailPanel } from "@/components/detail-panel"
import { FacetFilter } from "@/components/facet-filter"
import { FilterBar, type ActiveFilter } from "@/components/filter-bar"
import { FormDialog } from "@/components/form-dialog"
import { FormField } from "@/components/form-field"
import { FormGrid } from "@/components/form-layout"
import { Item, ItemList } from "@/components/item-list"
import { Meter } from "@/components/meter"
import { NumberInput } from "@/components/number-input"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { Person, PersonAvatar } from "@/components/person"
import { SegmentedControl } from "@/components/segmented-control"
import { SelectInput } from "@/components/select-input"
import { StatCard } from "@/components/stat-card"
import { StatusBadge, type StatusTone } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useHiddenColumns } from "@/hooks/use-hidden-columns"
import { foldText } from "@/lib/form-values"
import { notify } from "@/lib/notify"

import { useApp, useText } from "@/app/context"
import { useStat, ViewAll } from "./dashboards"
import { BRANCHES } from "@/app/branches"
import {
  GATEWAYS,
  PAYMENT_METHODS,
  PAYMENT_VOLUME,
  TODAY,
} from "./data/figures"
import {
  feeOf,
  METHODS,
  netOf,
  PAYMENT_STATES,
  type Payment,
} from "./data/payments"
import { renderLink, SearchBox } from "./parts"
import { useAppData } from "./state"
import { paymentText } from "./text/payments"
import { shellText } from "@/app/shell-text"
import { PAGE_SIZES, useFilters } from "@/lib/use-filters"

const LOOK: Record<Payment["state"], { tone: StatusTone; icon: LucideIcon }> = {
  paid: { tone: "success", icon: CircleCheck },
  pending: { tone: "warning", icon: Clock },
  failed: { tone: "danger", icon: CircleX },
  refunded: { tone: "neutral", icon: Undo2 },
}

function PaymentBadge({ state }: { state: Payment["state"] }) {
  const t = useText(paymentText)
  return <StatusBadge {...LOOK[state]}>{t.states[state]}</StatusBadge>
}

export function RecentPayments({ label }: { label: string }) {
  const { payments } = useAppData()
  const { format, inBranch } = useApp()
  return (
    <ItemList label={label}>
      {payments
        .filter(inBranch)
        .slice(0, 5)
        .map((payment) => (
          <Item
            data-testid={`item-${payment.id}`}
            key={payment.id}
            leading={<PersonAvatar name={payment.customer} />}
            title={payment.customer}
            description={
              <span className="tabular-nums">
                {payment.id} · {format.day(payment.date)} {payment.time}
              </span>
            }
            trailing={
              <span className="grid justify-items-end gap-1">
                <span className="font-medium tabular-nums">
                  {format.money(payment.amount)}
                </span>
                <PaymentBadge state={payment.state} />
              </span>
            }
          />
        ))}
    </ItemList>
  )
}

export function PaymentsPage() {
  const t = useText(paymentText)
  const { pages } = useText(shellText)
  const { format, share, ui } = useApp()
  const stat = useStat()
  const [measure, setMeasure] = useState<"amount" | "count">("amount")
  const [asking, setAsking] = useState(false)
  const volume = useMemo(
    () =>
      PAYMENT_VOLUME.map((item) => ({
        month: item.month,
        amount: Math.round(item.amount * share),
        count: Math.round(item.count * share),
      })),
    [share]
  )
  const figure = (value: string | number) => format.number(Number(value))

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader title={pages["/payments"]} description={t.hint} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          data-testid="stat-total"
          icon={Coins}
          label={t.total}
          {...stat(
            3_524_000_000 * share,
            3_169_000_000 * share,
            format.money,
            t.before
          )}
        />
        <StatCard
          data-testid="stat-succeeded"
          icon={CreditCard}
          label={t.succeeded}
          {...stat(12_847 * share, 11_234 * share, format.number, t.before)}
        />
        <StatCard
          data-testid="stat-payers"
          icon={Users}
          label={t.payers}
          {...stat(8492 * share, 7841 * share, format.number, t.before)}
        />
        <StatCard
          data-testid="stat-refunds"
          icon={RotateCcw}
          label={t.refunds}
          {...stat(
            51_200_000 * share,
            65_900_000 * share,
            format.money,
            t.before,
            false
          )}
        />
      </div>
      <section className="grid gap-3">
        <h2 className="font-medium">{t.quick}</h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <ActionTile
            data-testid="action-request"
            icon={Receipt}
            title={t.request}
            description={t.requestHint}
            onClick={() => setAsking(true)}
          />
          <ActionTile
            data-testid="action-waiting"
            icon={Clock}
            title={t.waiting}
            description={t.waitingHint}
            href="/transactions?state=pending"
            renderLink={renderLink}
          />
          <ActionTile
            data-testid="action-failed"
            icon={CircleX}
            title={t.failed}
            description={t.failedHint}
            href="/transactions?state=failed"
            renderLink={renderLink}
          />
          <ActionTile
            data-testid="action-refunded"
            icon={Undo2}
            title={t.refunded}
            description={t.refundedHint}
            href="/transactions?state=refunded"
            renderLink={renderLink}
          />
          <ActionTile
            data-testid="action-customers"
            icon={Users}
            title={t.customers}
            description={t.customersHint}
            href="/users"
            renderLink={renderLink}
          />
          <ActionTile
            data-testid="action-security"
            icon={ShieldCheck}
            title={t.security}
            description={t.securityHint}
            href="/settings/account"
            renderLink={renderLink}
          />
          <ActionTile
            data-testid="action-alerts"
            icon={Bell}
            title={t.alerts}
            description={t.alertsHint}
            href="/settings/notifications"
            renderLink={renderLink}
          />
          <ActionTile
            data-testid="action-help"
            icon={CircleHelp}
            title={t.help}
            description={t.helpHint}
            href="/help"
            renderLink={renderLink}
          />
        </div>
      </section>
      <div className="grid gap-4 xl:grid-cols-3 [&>*]:min-w-0">
        <div className="xl:col-span-2">
          <ChartCard
            data-testid="chart-volume"
            title={t.volume}
            description={measure === "amount" ? t.millions : t.counted}
            action={
              <SegmentedControl
                data-testid="volume-measure"
                label={t.measure}
                options={(["amount", "count"] as const).map((name) => ({
                  value: name,
                  label: t.measures[name],
                }))}
                value={measure}
                onChange={setMeasure}
              />
            }
            table={{
              rows: volume,
              labels: ui.chartCard,
              columns: [
                {
                  key: "month",
                  label: t.month,
                  format: (value) => format.month(String(value)),
                },
                { key: "amount", label: t.measures.amount, format: figure },
                { key: "count", label: t.measures.count, format: figure },
              ],
            }}
          >
            <BarsChart
              label={t.volume}
              data={volume}
              x="month"
              formatX={format.month}
              formatValue={format.number}
              series={[{ key: measure, label: t.measures[measure] }]}
            />
          </ChartCard>
        </div>
        <ChartCard
          data-testid="chart-methods"
          title={t.methods}
          description={t.methodsHint}
        >
          <ShareChart
            label={t.methods}
            formatValue={format.number}
            formatShare={format.percent}
            parts={PAYMENT_METHODS.map((part, index) => ({
              id: part.id,
              label: t.methodNames[part.id],
              value: part.value * share,
              color: (index + 1) as 1 | 2 | 3 | 4 | 5,
            }))}
          />
        </ChartCard>
        <div className="xl:col-span-2">
          <ChartCard
            data-testid="chart-recent"
            title={t.recent}
            action={<ViewAll label={t.viewAll} />}
          >
            <RecentPayments label={t.recent} />
          </ChartCard>
        </div>
        <ChartCard
          data-testid="chart-gateways"
          title={t.gateways}
          description={t.gatewaysHint}
        >
          <ItemList data-testid="list-gateways" label={t.gateways}>
            {GATEWAYS.map((gateway) => (
              <Item
                data-testid={`gateway-${gateway.id}`}
                key={gateway.id}
                title={gateway.name}
                trailing={
                  <StatusBadge
                    tone={gateway.state === "up" ? "success" : "warning"}
                    icon={gateway.state === "up" ? CircleCheck : TriangleAlert}
                  >
                    {t[gateway.state]}
                  </StatusBadge>
                }
              >
                <Meter
                  data-testid={`gateway-success-${gateway.id}`}
                  label={t.success}
                  value={gateway.success}
                  max={1}
                  text={format.percent(gateway.success)}
                />
                <DetailList
                  data-testid={`gateway-details-${gateway.id}`}
                  items={[
                    { label: t.uptime, value: format.percent(gateway.uptime) },
                    {
                      label: t.delay,
                      value: `${format.number(gateway.delay)} ms`,
                    },
                  ]}
                />
              </Item>
            ))}
          </ItemList>
        </ChartCard>
      </div>
      <PaymentForm open={asking} onClose={() => setAsking(false)} />
    </div>
  )
}

interface PaymentValues {
  customer: string
  email: string
  amount: number | null
  method: Payment["method"]
  branch: string
}

function PaymentForm({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const t = useText(paymentText)
  const { ui, format, language, branch } = useApp()
  const { payments, setPayments } = useAppData()
  const schema = useMemo(
    () =>
      z.object({
        customer: z.string().trim().min(1, t.nameNeeded),
        email: z.string().trim().pipe(z.email(t.emailNeeded)),
        amount: z.number({ error: t.amountNeeded }).positive(t.amountNeeded),
        method: z.enum(METHODS),
        branch: z.string(),
      }),
    [t]
  )
  const values = useMemo<PaymentValues>(
    () => ({
      customer: "",
      email: "",
      amount: null,
      method: "transfer",
      branch: branch === "all" ? "hn" : branch,
    }),
    [branch]
  )
  const { control, handleSubmit, reset, formState } = useForm<PaymentValues>({
    resolver: zodResolver(schema) as never,
    mode: "onTouched",
    values,
  })
  const close = () => {
    reset(values)
    onClose()
  }
  return (
    <FormDialog
      data-testid="payment-form"
      open={open}
      title={t.request}
      dirty={formState.isDirty}
      onClose={close}
      onSubmit={() =>
        void handleSubmit(({ amount, ...rest }) => {
          const id = `TT-${Math.max(...payments.map((item) => Number(item.id.slice(3)))) + 1}`
          setPayments([
            {
              ...rest,
              id,
              amount: amount!,
              fee: feeOf(amount!, rest.method),
              state: "pending",
              date: TODAY,
              time: "09:30",
            },
            ...payments,
          ])
          notify.success(t.created(id))
          close()
        })()
      }
      labels={{ ...ui.formDialog, submit: t.request }}
    >
      <FormGrid>
        <FormField control={control} name="customer" label={t.name}>
          {(props) => <Input {...props} autoComplete="off" />}
        </FormField>
        <FormField control={control} name="email" label={t.email}>
          {(props) => <Input {...props} type="email" autoComplete="off" />}
        </FormField>
        <FormField control={control} name="amount" label={t.amount}>
          {(props) => (
            <NumberInput {...props} locale={format.intl} unit="VND" />
          )}
        </FormField>
        <FormField control={control} name="method" label={t.method}>
          {(props) => (
            <SelectInput
              {...props}
              options={METHODS.map((name) => ({
                value: name,
                label: t.methodNames[name],
              }))}
            />
          )}
        </FormField>
        <FormField control={control} name="branch" label={t.branch}>
          {(props) => (
            <SelectInput
              {...props}
              options={BRANCHES.map((item) => ({
                value: item.id,
                label: item.name[language],
              }))}
            />
          )}
        </FormField>
      </FormGrid>
    </FormDialog>
  )
}

export function downloadCsv(name: string, rows: (string | number)[][]) {
  // A leading = + - @ would run as a formula when the file is opened in Excel.
  const cell = (value: string | number) =>
    typeof value === "number"
      ? String(value)
      : `"${value.replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
  // Excel needs the byte order mark to read Vietnamese as UTF-8.
  const url = URL.createObjectURL(
    new Blob(
      ["\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n")],
      { type: "text/csv" }
    )
  )
  Object.assign(document.createElement("a"), {
    href: url,
    download: name,
  }).click()
  URL.revokeObjectURL(url)
}

export function TransactionsPage() {
  const t = useText(paymentText)
  const { pages } = useText(shellText)
  const { format, ui, language, inBranch } = useApp()
  const { payments, setPayments } = useAppData()
  const filters = useFilters()
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set())
  const [refunding, setRefunding] = useState<Payment | null>(null)
  const [hidden, setHidden] = useHiddenColumns("erp.payments.columns", [
    "fee",
    "branch",
  ])

  const query = filters.text("q")
  const states = filters.list("state")
  const methods = filters.list("method")
  const own = payments.filter(inBranch)
  const rows = own.filter(
    (item) =>
      (states.length === 0 || states.includes(item.state)) &&
      (methods.length === 0 || methods.includes(item.method)) &&
      foldText(`${item.id} ${item.customer} ${item.email}`).includes(
        foldText(query.trim())
      )
  )
  const count = (state: Payment["state"]) =>
    own.filter((item) => item.state === state).length
  const viewed = payments.find((item) => item.id === filters.text("view"))
  const branchName = (id: string) =>
    BRANCHES.find((item) => item.id === id)?.name[language] ?? id
  const setFilter: typeof filters.set = (changes) => {
    setSelected(new Set())
    filters.set(changes)
  }

  function mark(ids: string[]) {
    const before = payments
    setPayments(
      payments.map((item) =>
        ids.includes(item.id) ? { ...item, state: "paid" } : item
      )
    )
    setSelected(new Set())
    notify.success(
      ids.length === 1 ? t.marked(ids[0]) : t.markedMany(ids.length),
      { label: t.undo, onClick: () => setPayments(before) }
    )
  }

  const active: ActiveFilter[] = [
    ...(query
      ? [{ id: "q", label: query, onRemove: () => setFilter({ q: null }) }]
      : []),
    ...states.map((state) => ({
      id: state,
      label: `${t.state}: ${t.states[state as Payment["state"]]}`,
      onRemove: () =>
        setFilter({ state: states.filter((other) => other !== state).join() }),
    })),
    ...methods.map((method) => ({
      id: method,
      label: `${t.method}: ${t.methodNames[method as Payment["method"]]}`,
      onRemove: () =>
        setFilter({
          method: methods.filter((other) => other !== method).join(),
        }),
    })),
  ]

  const columns: DataTableColumn<Payment>[] = [
    {
      id: "id",
      label: t.id,
      compare: (a, b) => a.id.localeCompare(b.id),
      cell: (row) => <span className="tabular-nums">{row.id}</span>,
    },
    {
      id: "customer",
      label: t.customer,
      rowHeader: true,
      compare: (a, b) => a.customer.localeCompare(b.customer, "vi"),
      cell: (row) => (
        <Person className="min-w-max" name={row.customer} detail={row.email} />
      ),
    },
    {
      id: "amount",
      label: t.amount,
      align: "right",
      compare: (a, b) => a.amount - b.amount,
      cell: (row) => format.money(row.amount),
    },
    {
      id: "fee",
      label: t.fee,
      align: "right",
      compare: (a, b) => a.fee - b.fee,
      cell: (row) => format.money(row.fee),
    },
    {
      id: "net",
      label: t.net,
      align: "right",
      compare: (a, b) => netOf(a) - netOf(b),
      cell: (row) => format.money(netOf(row)),
    },
    {
      id: "state",
      label: t.state,
      cell: (row) => <PaymentBadge state={row.state} />,
    },
    { id: "method", label: t.method, cell: (row) => t.methodNames[row.method] },
    { id: "branch", label: t.branch, cell: (row) => branchName(row.branch) },
    {
      id: "date",
      label: t.date,
      compare: (a, b) => (a.date + a.time).localeCompare(b.date + b.time),
      cell: (row) => (
        <span className="tabular-nums">
          {format.day(row.date)} {row.time}
        </span>
      ),
    },
    {
      id: "view",
      label: t.view,
      hideLabel: true,
      align: "right",
      cell: (row) => (
        <Button
          data-testid={`transactions-view-${row.id}`}
          variant="ghost"
          size="icon-sm"
          aria-label={t.viewItem(row.id)}
          title={t.viewItem(row.id)}
          onClick={() => filters.set({ view: row.id })}
        >
          <Eye aria-hidden />
        </Button>
      ),
    },
  ]

  return (
    <div className="grid gap-5 [&>*]:min-w-0">
      <PageHeader
        title={pages["/transactions"]}
        description={t.listHint(format.number(own.length))}
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {PAYMENT_STATES.map((state) => (
          <StatCard
            data-testid={`stat-${state}`}
            key={state}
            icon={LOOK[state].icon}
            label={t.states[state]}
            value={format.number(count(state))}
            hint={
              own.length ? format.percent(count(state) / own.length) : undefined
            }
            href={`/transactions?state=${state}`}
            renderLink={renderLink}
          />
        ))}
      </div>
      <FilterBar
        active={active}
        onClear={() => setFilter({ q: null, state: null, method: null })}
        labels={ui.filterBar}
        actions={
          <>
            <ColumnPicker
              columns={columns}
              hidden={hidden}
              onChange={setHidden}
              labels={ui.columnPicker}
            />
            <Button
              data-testid="transactions-export"
              variant="outline"
              disabled={rows.length === 0}
              onClick={() =>
                downloadCsv("transactions.csv", [
                  [
                    t.id,
                    t.customer,
                    t.email,
                    t.amount,
                    t.fee,
                    t.net,
                    t.state,
                    t.method,
                    t.branch,
                    t.date,
                  ],
                  ...rows.map((row) => [
                    row.id,
                    row.customer,
                    row.email,
                    row.amount,
                    row.fee,
                    netOf(row),
                    t.states[row.state],
                    t.methodNames[row.method],
                    branchName(row.branch),
                    `${row.date} ${row.time}`,
                  ]),
                ])
              }
            >
              <Download aria-hidden data-icon="inline-start" />
              {t.export}
            </Button>
          </>
        }
      >
        <SearchBox
          data-testid="transactions-search"
          label={t.search}
          value={query}
          onChange={(q) => setFilter({ q })}
        />
        <FacetFilter
          data-testid="filter-state"
          label={t.state}
          options={PAYMENT_STATES.map((state) => ({
            value: state,
            label: t.states[state],
            icon: LOOK[state].icon,
            count: count(state),
          }))}
          value={states}
          onChange={(next) => setFilter({ state: next.join() })}
          labels={ui.facetFilter}
        />
        <FacetFilter
          data-testid="filter-method"
          label={t.method}
          options={METHODS.map((method) => ({
            value: method,
            label: t.methodNames[method],
          }))}
          value={methods}
          onChange={(next) => setFilter({ method: next.join() })}
          labels={ui.facetFilter}
        />
      </FilterBar>
      <DataTable
        data-testid="transactions"
        label={pages["/transactions"]}
        columns={columns}
        hidden={hidden}
        rows={rows}
        rowId={(row) => row.id}
        sort={filters.sort ?? { id: "date", desc: true }}
        onSortChange={filters.onSortChange}
        page={filters.page}
        pageSize={filters.pageSize}
        pageSizes={{
          options: PAGE_SIZES,
          onChange: filters.onPageSizeChange,
        }}
        onPageChange={filters.onPageChange}
        selection={{
          selected,
          onChange: setSelected,
          canSelect: (row) => row.state === "pending",
        }}
        toolbar={
          selected.size > 0 && (
            <>
              <span aria-live="polite" className="mr-auto text-sm font-medium">
                {t.selected(selected.size)}
              </span>
              <Button
                data-testid="transactions-clear-selection"
                variant="ghost"
                onClick={() => setSelected(new Set())}
              >
                {t.clear}
              </Button>
              <Button
                data-testid="transactions-mark-paid-selected"
                onClick={() => mark([...selected])}
              >
                {t.markPaidCount(selected.size)}
              </Button>
            </>
          )
        }
        empty={
          <EmptyState title={t.none}>
            {active.length > 0 && (
              <Button
                data-testid="transactions-clear-filters"
                variant="outline"
                onClick={() =>
                  setFilter({ q: null, state: null, method: null })
                }
              >
                {ui.filterBar.clear}
              </Button>
            )}
          </EmptyState>
        }
        labels={ui.dataTable}
      />
      <DetailPanel
        data-testid="transaction"
        open={viewed !== undefined}
        onClose={() => filters.set({ view: null })}
        title={viewed?.customer ?? ""}
        description={viewed?.id ?? ""}
        meta={viewed && <PaymentBadge state={viewed.state} />}
        labels={ui.detailPanel}
        footer={
          viewed?.state === "pending" ? (
            <Button
              data-testid="transaction-mark-paid"
              onClick={() => mark([viewed.id])}
            >
              {t.markPaid}
            </Button>
          ) : (
            viewed?.state === "paid" && (
              <Button
                data-testid="transaction-refund"
                variant="outline"
                onClick={() => setRefunding(viewed)}
              >
                {t.refund}
              </Button>
            )
          )
        }
      >
        {viewed && (
          <DetailList
            data-testid="transaction-details"
            items={[
              { label: t.amount, value: format.money(viewed.amount) },
              { label: t.fee, value: format.money(viewed.fee) },
              { label: t.net, value: format.money(netOf(viewed)) },
              { label: t.method, value: t.methodNames[viewed.method] },
              { label: t.branch, value: branchName(viewed.branch) },
              {
                label: t.email,
                value: <span className="break-all">{viewed.email}</span>,
              },
              {
                label: t.date,
                value: `${format.date(viewed.date)} ${viewed.time}`,
              },
            ]}
          />
        )}
      </DetailPanel>
      <ConfirmDialog
        open={refunding !== null}
        tone="danger"
        title={t.refundTitle(refunding?.id ?? "")}
        description={t.refundBody(
          format.money(refunding?.amount ?? 0),
          refunding?.customer ?? ""
        )}
        labels={{ confirm: t.refund, cancel: t.keep }}
        onCancel={() => setRefunding(null)}
        onConfirm={() => {
          setPayments(
            payments.map((item) =>
              item.id === refunding?.id ? { ...item, state: "refunded" } : item
            )
          )
          notify.success(t.refundDone(refunding?.id ?? ""))
          setRefunding(null)
        }}
      />
    </div>
  )
}
