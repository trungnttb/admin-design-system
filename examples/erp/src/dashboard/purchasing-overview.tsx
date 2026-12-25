import { Link } from "react-router"

import { Item, ItemList } from "@/components/item-list"
import { buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { useI18n } from "@/i18n/use-i18n"
import { flagOf } from "@/orders/logic"
import { OrderBadge } from "@/orders/order-badge"
import { useOrders } from "@/orders/use-orders"

import { OrderStats } from "./order-stats"
import { SpendChart } from "./spend-chart"
import { cn } from "@/lib/utils"

const SHOWN = 5

/** Purchasing on the overview, from the same orders as its own pages. */
export function PurchasingOverview() {
  const { t, money, date } = useI18n()
  const { orders, left } = useOrders()
  const next = orders
    .filter((order) => order.status === "pending")
    .toSorted((a, b) => a.dueAt.localeCompare(b.dueAt))
    .slice(0, SHOWN)
  return (
    <section
      aria-labelledby="purchasing-overview"
      className="grid gap-4 [&>*]:min-w-0"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="purchasing-overview" className="font-medium">
            {t("overview.purchasing")}
          </h2>
          <p className="text-sm text-muted-foreground">
            {t("overview.purchasingHint")}
          </p>
        </div>
        <Link
          data-testid="overview-open-purchasing"
          to="/purchasing"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          {t("overview.openPurchasing")}
        </Link>
      </div>
      <OrderStats />
      <div className="grid gap-4 xl:grid-cols-2 [&>*]:min-w-0">
        <SpendChart />
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.next")}</CardTitle>
            <CardDescription>{t("dashboard.nextHint")}</CardDescription>
          </CardHeader>
          <CardContent>
            {next.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("dashboard.empty")}
              </p>
            ) : (
              <ItemList data-testid="list-next" label={t("dashboard.next")}>
                {next.map((order) => (
                  <Item
                    data-testid={`item-${order.code}`}
                    key={order.code}
                    title={
                      <Link
                        data-testid={`overview-order-open-${order.code}`}
                        className="underline-offset-4 hover:underline"
                        to={`/purchase-orders/${order.code}`}
                      >
                        {order.vendor}
                      </Link>
                    }
                    description={
                      <span className="tabular-nums">
                        {order.code} · {date(order.dueAt)}
                      </span>
                    }
                    trailing={
                      <span className="grid justify-items-end gap-1">
                        <span className="font-medium tabular-nums">
                          {money(order.amount, order.currency)}
                        </span>
                        <OrderBadge flag={flagOf(order, left)} />
                      </span>
                    }
                  />
                ))}
              </ItemList>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  )
}
