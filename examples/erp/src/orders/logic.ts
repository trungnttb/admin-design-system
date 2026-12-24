import { SAMPLE_TODAY } from "../lib/sample-today.ts"
import type { Department, OrderFlag, PurchaseOrder } from "./types.ts"

export { SAMPLE_TODAY }

export const BUDGETS: Record<Department, { total: number; left: number }> = {
  production: { total: 900_000_000, left: 240_000_000 },
  logistics: { total: 420_000_000, left: 90_000_000 },
  engineering: { total: 480_000_000, left: 100_000_000 },
  admin: { total: 250_000_000, left: 60_000_000 },
  marketing: { total: 350_000_000, left: 120_000_000 },
}

export type BudgetLeft = Record<Department, number>

/** Approved VND orders reduce what is left. USD orders cannot be subtracted without an exchange rate. */
export function budgetLeft(orders: PurchaseOrder[]): BudgetLeft {
  const left = Object.fromEntries(
    Object.entries(BUDGETS).map(([key, value]) => [key, value.left])
  ) as BudgetLeft
  for (const order of orders) {
    if (order.status === "approved" && order.currency === "VND")
      left[order.department] -= order.amount
  }
  return left
}

export function daysLate(order: PurchaseOrder, today = SAMPLE_TODAY) {
  if (order.status !== "pending") return 0
  return Math.max(
    0,
    Math.round((Date.parse(today) - Date.parse(order.dueAt)) / 86_400_000)
  )
}

/** Share by which the order exceeds the budget left; Infinity once nothing is left. */
export function overBudget(order: PurchaseOrder, left: BudgetLeft) {
  if (order.status !== "pending" || order.currency !== "VND") return 0
  const available = left[order.department]
  if (available <= 0) return Infinity
  return Math.max(0, order.amount / available - 1)
}

export function flagOf(order: PurchaseOrder, left: BudgetLeft): OrderFlag {
  if (order.status !== "pending") return { kind: order.status }
  const days = daysLate(order)
  if (days > 0) return { kind: "late", days }
  const ratio = overBudget(order, left)
  if (ratio > 0) return { kind: "over", ratio }
  return { kind: "pending" }
}

export const ORDER_TABS = ["pending", "late", "over", "done", "all"] as const
export type OrderTab = (typeof ORDER_TABS)[number]

export function inTab(order: PurchaseOrder, tab: OrderTab, left: BudgetLeft) {
  switch (tab) {
    case "pending":
      return order.status === "pending"
    case "late":
      return daysLate(order) > 0
    case "over":
      return overBudget(order, left) > 0
    case "done":
      return order.status !== "pending"
    case "all":
      return true
  }
}

export function matchesQuery(order: PurchaseOrder, query: string) {
  const fold = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .replace(/đ/gi, "d")
      .toLowerCase()
  return fold(`${order.code} ${order.vendor} ${order.requester}`).includes(
    fold(query.trim())
  )
}

export function sumBy(
  orders: PurchaseOrder[],
  currency: PurchaseOrder["currency"]
) {
  return orders.reduce(
    (sum, order) => (order.currency === currency ? sum + order.amount : sum),
    0
  )
}

/** Stands in for the number the server will assign. */
export function nextCode(orders: PurchaseOrder[]) {
  return `PO-${Math.max(1000, ...orders.map((order) => Number(order.code.slice(3)))) + 1}`
}

/** Rounded to the currency's smallest unit, so binary fractions never reach a total. */
export function lineTotal(
  quantity: number,
  unitPrice: number,
  currency: PurchaseOrder["currency"]
) {
  const factor = currency === "USD" ? 100 : 1
  return (
    Math.round(Number((quantity * unitPrice * factor).toPrecision(15))) / factor
  )
}

export function addDays(iso: string, days: number) {
  return new Date(Date.parse(iso) + days * 86_400_000)
    .toISOString()
    .slice(0, 10)
}

/** Both ends are included. ISO dates compare correctly as text. */
export function inRange(
  iso: string,
  range: { from: string; to: string } | null
) {
  return range === null || (iso >= range.from && iso <= range.to)
}
