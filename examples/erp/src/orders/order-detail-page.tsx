import { Check, Clock, FilePlus, FileText, X } from "lucide-react"
import { useState } from "react"
import { Link, useParams } from "react-router"

import { ActivityTimeline, type Activity } from "@/components/activity-timeline"
import { Callout } from "@/components/callout"
import { DataTable, type DataTableColumn } from "@/components/data-table"
import { ErrorPage } from "@/components/error-page"
import { Meter } from "@/components/meter"
import { PageHeader } from "@/components/page-header"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/i18n/use-i18n"

import { flagOf, lineTotal } from "./logic"
import { OrderBadge } from "./order-badge"
import { OrderProgress } from "./order-progress"
import { RejectDialog } from "./reject-dialog"
import type { PurchaseOrder } from "./types"
import { useOrders } from "./use-orders"
import { cn } from "@/lib/utils"

export function OrderDetailPage() {
  const { code = "" } = useParams()
  const { t, ui } = useI18n()
  const { orders } = useOrders()
  const order = orders.find((item) => item.code === code)

  if (order) return <OrderDetail order={order} />
  return (
    <ErrorPage
      kind="notFound"
      title={t("detail.notFound", { code })}
      description={ui.notFound.description}
    >
      <Link
        data-testid="order-not-found-back"
        to="/purchase-orders"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        {t("detail.back")}
      </Link>
    </ErrorPage>
  )
}

/** Lines of an order on one page. The total is always of the whole order. */
const LINES = 10

function OrderDetail({ order }: { order: PurchaseOrder }) {
  const { t, ui, money, number, date } = useI18n()
  const { left, approve } = useOrders()
  const [rejecting, setRejecting] = useState(false)
  const [page, setPage] = useState(0)
  const lines = order.lines ?? [
    {
      name: t("detail.quotedLine"),
      quantity: 1,
      unit: "",
      unitPrice: order.amount,
    },
  ]

  // Two lines may have the same name, so their place tells them apart.
  const rows = lines.map((line, index) => ({ ...line, id: String(index + 1) }))
  const columns: DataTableColumn<(typeof rows)[number]>[] = [
    {
      id: "name",
      label: t("detail.item"),
      rowHeader: true,
      cell: (line) => line.name,
    },
    {
      id: "quantity",
      label: t("detail.quantity"),
      align: "right",
      cell: (line) => `${number(line.quantity)} ${line.unit}`,
    },
    {
      id: "unitPrice",
      label: t("detail.unitPrice"),
      align: "right",
      cell: (line) => number(line.unitPrice),
    },
    {
      id: "total",
      label: t("detail.lineTotal"),
      align: "right",
      cell: (line) =>
        number(lineTotal(line.quantity, line.unitPrice, order.currency)),
    },
  ]

  const history: Activity[] = [
    {
      id: "created",
      icon: FilePlus,
      title: t("detail.created", { name: order.requester }),
      time: date(order.createdAt),
      body: order.note,
    },
  ]
  if (order.status === "pending") {
    history.push({
      id: "waiting",
      icon: Clock,
      title: t("detail.waitingYou", { date: date(order.dueAt) }),
    })
  } else if (order.status === "approved") {
    history.push({
      id: "approved",
      icon: Check,
      tone: "success",
      title: t("detail.approvedByYou"),
    })
  } else {
    history.push({
      id: "rejected",
      icon: X,
      tone: "danger",
      title: t("detail.rejectedByYou"),
      body: order.reason,
    })
  }

  const flag = flagOf(order, left)

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        back={{
          href: "/purchase-orders",
          label: t("detail.back"),
          renderLink: ({ href, ...rest }) => <Link to={href} {...rest} />,
        }}
        title={order.vendor}
        description={`${order.code} · ${t(`dept.${order.department}`)} · ${order.requester}`}
        meta={<OrderBadge flag={flag} />}
        actions={
          <>
            <Link
              data-testid="order-supplier"
              to={`/suppliers/${order.supplierCode}`}
              className={cn(buttonVariants({ variant: "ghost" }))}
            >
              {t("detail.supplier")}
            </Link>
            {order.status === "pending" && (
              <>
                <Button
                  data-testid="order-reject"
                  variant="outline"
                  onClick={() => setRejecting(true)}
                >
                  {t("orders.reject")}
                </Button>
                <Button
                  data-testid="order-approve"
                  data-agent-confirm=""
                  onClick={() => approve([order.code])}
                >
                  {t("orders.approve")}
                </Button>
              </>
            )}
          </>
        }
      />

      {flag.kind === "late" && (
        <Callout
          data-testid="order-late"
          tone="danger"
          title={t("detail.lateTitle", { days: flag.days })}
        >
          {t("detail.lateBody", { date: date(order.dueAt) })}
        </Callout>
      )}

      <Card>
        <CardContent>
          <OrderProgress order={order} />
        </CardContent>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>{t("detail.items")}</CardTitle>
          </CardHeader>
          <CardContent>
            <DataTable
              data-testid="order-lines"
              label={t("detail.items")}
              columns={columns}
              rows={rows}
              rowId={(line) => line.id}
              sort={null}
              onSortChange={() => {}}
              page={page}
              onPageChange={setPage}
              pageSize={LINES}
              empty={null}
              labels={ui.dataTable}
            />
            {/* Outside the table, so a phone shows it without scrolling sideways. */}
            <p className="mt-3 flex flex-wrap justify-between gap-x-4 border-t pt-3 font-medium tabular-nums">
              <span>{t("detail.total")}</span>
              <span>{money(order.amount, order.currency)}</span>
            </p>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {order.status === "pending" && (
            <BudgetCard order={order} available={left[order.department]} />
          )}
          {order.attachments && order.attachments.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("files.title")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="grid gap-2 text-sm">
                  {order.attachments.map((name, index) => (
                    <li
                      key={`${index}-${name}`}
                      className="flex items-center gap-2"
                    >
                      <FileText
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                      <span className="truncate">{name}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle>{t("detail.history")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityTimeline label={t("detail.history")} items={history} />
            </CardContent>
          </Card>
        </div>
      </div>

      <RejectDialog
        codes={[order.code]}
        open={rejecting}
        onOpenChange={setRejecting}
      />
    </div>
  )
}

function BudgetCard({
  order,
  available,
}: {
  order: PurchaseOrder
  available: number
}) {
  const { t, money, percent } = useI18n()
  const after = available - order.amount
  const use = available > 0 ? order.amount / available : null
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {t("detail.budget", { department: t(`dept.${order.department}`) })}
        </CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3 text-sm">
        {order.currency !== "VND" ? (
          <p>{t("detail.noRate", { currency: order.currency })}</p>
        ) : (
          <>
            {use !== null && (
              <Meter
                data-testid="order-budget"
                label={t("detail.budgetShare")}
                value={order.amount}
                max={available}
                text={percent(use)}
                tone={use > 1 ? "danger" : "neutral"}
              />
            )}
            <dl className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 tabular-nums">
              <dt className="text-muted-foreground">
                {t("detail.budgetBefore")}
              </dt>
              <dd className="text-right">{money(available, "VND")}</dd>
              <dt className="text-muted-foreground">
                {t("detail.budgetAfter")}
              </dt>
              <dd
                className={
                  after < 0
                    ? "text-right font-medium text-danger"
                    : "text-right font-medium"
                }
              >
                {money(after, "VND")}
              </dd>
            </dl>
          </>
        )}
      </CardContent>
    </Card>
  )
}
