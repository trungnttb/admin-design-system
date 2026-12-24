import assert from "node:assert/strict"
import { test } from "node:test"

import {
  addDays,
  inRange,
  budgetLeft,
  daysLate,
  flagOf,
  inTab,
  lineTotal,
  matchesQuery,
  nextCode,
  overBudget,
} from "../src/orders/logic.ts"
import { SAMPLE_ORDERS } from "../src/orders/sample-orders.ts"
import { messages } from "../src/i18n/messages.ts"

const byCode = (code: string) =>
  SAMPLE_ORDERS.find((order) => order.code === code)!
const left = budgetLeft(SAMPLE_ORDERS)

test("an order is late only after its deadline day, and only while pending", () => {
  assert.equal(daysLate(byCode("PO-1042")), 2)
  assert.equal(daysLate(byCode("PO-1051")), 0)
  assert.equal(daysLate({ ...byCode("PO-1042"), status: "approved" }), 0)
})

test("over budget compares VND orders with what the department has left", () => {
  assert.equal(Math.round(overBudget(byCode("PO-1051"), left) * 100), 12)
  assert.equal(
    overBudget(byCode("PO-1045"), left),
    0,
    "USD is never compared with a VND budget"
  )
})

test("approving an order reduces the budget left and can push another order over it", () => {
  const orders = SAMPLE_ORDERS.map((order) =>
    order.code === "PO-1042" ? { ...order, status: "approved" as const } : order
  )
  const after = budgetLeft(orders)
  assert.equal(after.production, left.production - 186_400_000)
  assert.equal(flagOf(byCode("PO-1052"), left).kind, "pending")
  assert.equal(flagOf(byCode("PO-1052"), after).kind, "over")
})

test("processed orders leave the waiting tabs", () => {
  const rejected = { ...byCode("PO-1042"), status: "rejected" as const }
  assert.equal(inTab(rejected, "pending", left), false)
  assert.equal(inTab(rejected, "late", left), false)
  assert.equal(inTab(rejected, "done", left), true)
})

test("search ignores Vietnamese tone marks and case", () => {
  assert.ok(matchesQuery(byCode("PO-1051"), "dien lanh"))
  assert.ok(matchesQuery(byCode("PO-1045"), "ĐỖ HẢI"))
  assert.ok(!matchesQuery(byCode("PO-1045"), "thep"))
})

test("line items add up to the order amount", () => {
  for (const order of SAMPLE_ORDERS) {
    if (order.lines)
      assert.equal(
        order.lines.reduce(
          (sum, line) => sum + line.quantity * line.unitPrice,
          0
        ),
        order.amount
      )
  }
})

test("every language uses the same placeholders", () => {
  const names = (text: string) =>
    [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
  for (const key of Object.keys(messages.en) as (keyof typeof messages.en)[]) {
    for (const words of [messages.vi, messages.ja])
      assert.deepEqual(names(words[key]), names(messages.en[key]), key)
  }
})

test("a new order gets the next free number", () =>
  assert.equal(nextCode(SAMPLE_ORDERS), "PO-1076"))

test("line totals are rounded to the currency's smallest unit", () => {
  assert.equal(lineTotal(1.5, 333_333, "VND"), 500_000)
  assert.equal(lineTotal(3, 0.1, "USD"), 0.3)
  assert.equal(lineTotal(1, 1.005, "USD"), 1.01)
})

test("deadline ranges include both ends and cross a year", () => {
  assert.equal(addDays("2026-12-31", 1), "2027-01-01")
  const range = { from: "2026-12-20", to: "2026-12-22" }
  assert.deepEqual(
    ["2026-12-19", "2026-12-20", "2026-12-22", "2026-12-23"].map((day) =>
      inRange(day, range)
    ),
    [false, true, true, false]
  )
  assert.equal(inRange("2026-12-19", null), true)
})
