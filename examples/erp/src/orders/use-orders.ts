import { createContext, useContext } from "react"

import type { BudgetLeft } from "./logic"
import type { PurchaseOrder } from "./types"

export interface OrdersContextValue {
  orders: PurchaseOrder[]
  left: BudgetLeft
  /** Returns the new order's code. */
  create: (
    order: Omit<PurchaseOrder, "code" | "createdAt" | "status">
  ) => string
  approve: (codes: string[]) => void
  reject: (codes: string[], reason: string) => void
}

export const OrdersContext = createContext<OrdersContextValue | null>(null)

export function useOrders() {
  const value = useContext(OrdersContext)
  if (!value) throw new Error("useOrders must be used within OrdersProvider")
  return value
}
