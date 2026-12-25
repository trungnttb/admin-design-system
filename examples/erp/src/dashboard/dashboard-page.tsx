import { useState } from "react"
import { Link } from "react-router"

import {
  DataTable,
  type DataTableColumn,
  type DataTableSort,
} from "@/components/data-table"
import { Meter } from "@/components/meter"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useI18n } from "@/i18n/use-i18n"
import { BUDGETS, flagOf } from "@/orders/logic"
import { OrderBadge } from "@/orders/order-badge"
import { DEPARTMENTS, type PurchaseOrder } from "@/orders/types"
import { useOrders } from "@/orders/use-orders"

import { OrderStats } from "./order-stats"
import { SpendChart } from "./spend-chart"
import { cn } from "@/lib/utils"

export function DashboardPage() {
  const { t, ui, money, number, date } = useI18n()
  const { orders, left } = useOrders()
  const pending = orders.filter((order) => order.status === "pending")
  const [sort, setSort] = useState<DataTableSort>({ id: "due", desc: false })
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(5)
  const columns: DataTableColumn<PurchaseOrder>[] = [
    {
      id: "code",
      label: t("orders.code"),
      compare: (a, b) => a.code.localeCompare(b.code),
      cell: (order) => (
        <Link
          data-testid={`next-orders-open-${order.code}`}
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
      rowHeader: true,
      compare: (a, b) => a.vendor.localeCompare(b.vendor, "vi"),
      cell: (order) => order.vendor,
    },
    {
      id: "amount",
      label: t("orders.amount"),
      align: "right",
      cell: (order) => money(order.amount, order.currency),
    },
    {
      id: "due",
      label: t("orders.due"),
      compare: (a, b) => a.dueAt.localeCompare(b.dueAt),
      cell: (order) => (
        <span className="tabular-nums">{date(order.dueAt)}</span>
      ),
    },
    {
      id: "status",
      label: t("orders.status"),
      cell: (order) => <OrderBadge flag={flagOf(order, left)} />,
    },
  ]

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title={t("dashboard.attention")} />

      <OrderStats />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <SpendChart />
        </div>
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.departments")}</CardTitle>
            <CardDescription>{t("dashboard.departmentsHint")}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {DEPARTMENTS.map((name) => (
              <Meter
                key={name}
                data-testid={`budget-${name}`}
                label={t(`dept.${name}`)}
                value={Math.max(0, left[name])}
                max={BUDGETS[name].total}
                text={t("dashboard.ofBudget", {
                  left: number(left[name]),
                  total: money(BUDGETS[name].total, "VND"),
                })}
                tone={left[name] < 0 ? "danger" : "neutral"}
              />
            ))}
          </CardContent>
        </Card>
      </div>

      <section aria-labelledby="next-orders" className="grid gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="next-orders" className="font-medium">
              {t("dashboard.next")}
            </h2>
            <p className="text-sm text-muted-foreground">
              {t("dashboard.nextHint")}
            </p>
          </div>
          <Link
            data-testid="next-orders-view-all"
            to="/purchase-orders"
            className={cn(buttonVariants({ variant: "outline" }))}
          >
            {t("common.viewAll")}
          </Link>
        </div>
        <DataTable
          data-testid="next-orders"
          label={t("dashboard.next")}
          columns={columns}
          rows={pending}
          rowId={(order) => order.code}
          sort={sort}
          onSortChange={setSort}
          page={page}
          onPageChange={setPage}
          pageSize={pageSize}
          pageSizes={{
            options: [5, 10, 20],
            onChange: (size) => {
              setPageSize(size)
              setPage(0)
            },
          }}
          empty={<EmptyState title={t("dashboard.empty")} />}
          labels={ui.dataTable}
        />
      </section>
    </div>
  )
}
