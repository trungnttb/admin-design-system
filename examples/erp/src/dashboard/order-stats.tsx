import { Clock, Inbox, TriangleAlert, Wallet } from "lucide-react"
import { Link } from "react-router"

import { StatCard, type RenderLink } from "@/components/stat-card"
import { useI18n } from "@/i18n/use-i18n"
import { daysLate, overBudget, SAMPLE_TODAY, sumBy } from "@/orders/logic"
import { useOrders } from "@/orders/use-orders"

const renderLink: RenderLink = ({ href, ...rest }) => (
  <Link to={href} {...rest} />
)

/** What waits in purchasing. Each figure opens the orders behind it. */
export function OrderStats() {
  const { t, money, number } = useI18n()
  const { orders, left } = useOrders()
  const pending = orders.filter((order) => order.status === "pending")
  const late = pending.filter((order) => daysLate(order) > 0)
  const over = pending.filter((order) => overBudget(order, left) > 0)
  const usd = sumBy(pending, "USD")
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        data-testid="stat-awaiting"
        renderLink={renderLink}
        href="/purchase-orders?tab=pending"
        icon={Inbox}
        label={t("dashboard.awaiting")}
        value={number(pending.length)}
        hint={t("dashboard.dueToday", {
          count: pending.filter((order) => order.dueAt === SAMPLE_TODAY).length,
        })}
      />
      <StatCard
        data-testid="stat-late"
        renderLink={renderLink}
        href="/purchase-orders?tab=late"
        icon={Clock}
        label={t("dashboard.late")}
        value={number(late.length)}
        hint={
          late.length
            ? t("dashboard.lateHint", {
                days: Math.max(...late.map((order) => daysLate(order))),
              })
            : t("dashboard.noLate")
        }
      />
      <StatCard
        data-testid="stat-over"
        renderLink={renderLink}
        href="/purchase-orders?tab=over"
        icon={TriangleAlert}
        label={t("dashboard.over")}
        value={number(over.length)}
        hint={t("dashboard.overHint")}
      />
      <StatCard
        data-testid="stat-value"
        renderLink={renderLink}
        href="/purchase-orders?tab=pending&sort=amount.desc"
        icon={Wallet}
        label={t("dashboard.value")}
        value={money(sumBy(pending, "VND"), "VND")}
        hint={
          usd
            ? t("dashboard.plusUsd", { amount: money(usd, "USD") })
            : t("dashboard.orders", { count: pending.length })
        }
      />
    </div>
  )
}
