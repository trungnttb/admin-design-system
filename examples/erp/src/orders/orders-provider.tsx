import { useCallback, useMemo, useState, type ReactNode } from "react"

import { useI18n } from "@/i18n/use-i18n"
import { notify } from "@/lib/notify"

import { budgetLeft, nextCode, SAMPLE_TODAY } from "./logic"
import { SAMPLE_ORDERS } from "./sample-orders"
import type { PurchaseOrder } from "./types"
import { OrdersContext } from "./use-orders"

/** Holds the sample orders in memory. Replace with API calls; the server must check permissions itself. */
export function OrdersProvider({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const [orders, setOrders] = useState<PurchaseOrder[]>(SAMPLE_ORDERS)

  const decide = useCallback(
    (codes: string[], change: Pick<PurchaseOrder, "status" | "reason">) => {
      const chosen = new Set(codes)
      setOrders((current) =>
        current.map((order) =>
          chosen.has(order.code)
            ? { ...order, reason: undefined, ...change }
            : order
        )
      )
    },
    []
  )

  const value = useMemo(() => {
    const undo = (codes: string[]) => ({
      label: t("common.undo"),
      onClick: () => decide(codes, { status: "pending" }),
    })
    return {
      orders,
      left: budgetLeft(orders),
      create: (order: Omit<PurchaseOrder, "code" | "createdAt" | "status">) => {
        const code = nextCode(orders)
        setOrders((current) => [
          ...current,
          { ...order, code, createdAt: SAMPLE_TODAY, status: "pending" },
        ])
        notify.success(t("new.created", { code }))
        return code
      },
      approve: (codes: string[]) => {
        decide(codes, { status: "approved" })
        notify.success(
          codes.length === 1
            ? t("orders.approvedOneToast", { code: codes[0] })
            : t("orders.approvedToast", { count: codes.length }),
          undo(codes)
        )
      },
      reject: (codes: string[], reason: string) => {
        decide(codes, { status: "rejected", reason })
        notify.info(
          codes.length === 1
            ? t("orders.rejectedOneToast", { code: codes[0] })
            : t("orders.rejectedToast", { count: codes.length }),
          undo(codes)
        )
      },
    }
  }, [orders, decide, t])

  return <OrdersContext value={value}>{children}</OrdersContext>
}
