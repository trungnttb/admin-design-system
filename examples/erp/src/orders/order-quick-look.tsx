import { Link } from "react-router"

import { DetailList, DetailPanel } from "@/components/detail-panel"
import { Button, buttonVariants } from "@/components/ui/button"
import { useI18n } from "@/i18n/use-i18n"

import { flagOf } from "./logic"
import { OrderBadge } from "./order-badge"
import { OrderProgress } from "./order-progress"
import type { PurchaseOrder } from "./types"
import { useOrders } from "./use-orders"
import { cn } from "@/lib/utils"

interface Props {
  order: PurchaseOrder | undefined
  onClose: () => void
  onReject: (code: string) => void
}

export function OrderQuickLook({ order, onClose, onReject }: Props) {
  const { t, ui, money, date, percent } = useI18n()
  const { left, approve } = useOrders()
  const available = order ? left[order.department] : 0

  return (
    <DetailPanel
      data-testid="order-quick-look"
      open={order !== undefined}
      onClose={onClose}
      title={order?.vendor ?? ""}
      description={order?.code ?? ""}
      meta={order && <OrderBadge flag={flagOf(order, left)} />}
      labels={ui.detailPanel}
      footer={
        order && (
          <>
            <Link
              data-testid="order-quick-look-full"
              to={`/purchase-orders/${order.code}`}
              className={cn(buttonVariants({ variant: "ghost" }), "mr-auto")}
            >
              {t("quick.full")}
            </Link>
            {order.status === "pending" && (
              <>
                <Button
                  data-testid="order-quick-look-reject"
                  variant="outline"
                  onClick={() => onReject(order.code)}
                >
                  {t("orders.reject")}
                </Button>
                <Button
                  data-testid="order-quick-look-approve"
                  data-agent-confirm=""
                  onClick={() => approve([order.code])}
                >
                  {t("orders.approve")}
                </Button>
              </>
            )}
          </>
        )
      }
    >
      {order && (
        <>
          <DetailList
            data-testid="order-details"
            items={[
              {
                label: t("orders.amount"),
                value: money(order.amount, order.currency),
              },
              ...(order.status === "pending" &&
              order.currency === "VND" &&
              available > 0
                ? [
                    {
                      label: t("quick.budget"),
                      value: percent(order.amount / available),
                    },
                  ]
                : []),
              {
                label: t("orders.department"),
                value: t(`dept.${order.department}`),
              },
              { label: t("orders.requester"), value: order.requester },
              { label: t("quick.created"), value: date(order.createdAt) },
              { label: t("orders.due"), value: date(order.dueAt) },
            ]}
          />
          <OrderProgress order={order} />
        </>
      )}
    </DetailPanel>
  )
}
