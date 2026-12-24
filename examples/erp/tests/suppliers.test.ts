import assert from "node:assert/strict"
import { test } from "node:test"

import { SAMPLE_ORDERS } from "../src/orders/sample-orders.ts"
import {
  matchesSupplier,
  nextSupplierCode,
  ordersBySupplier,
  sameTaxId,
} from "../src/suppliers/logic.ts"
import { SAMPLE_SUPPLIERS } from "../src/suppliers/sample-suppliers.ts"

const [steel] = SAMPLE_SUPPLIERS

test("a supplier is found without tone marks, and by phone however it is spaced", () => {
  assert.ok(matchesSupplier(steel, "thep minh"))
  assert.ok(matchesSupplier(steel, steel.phone.replaceAll(" ", "")))
  assert.ok(!matchesSupplier(steel, "bao bi"))
})

test("a tax code belongs to one supplier, however it is punctuated", () => {
  const taxId = `${steel.taxId!.slice(0, 4)}-${steel.taxId!.slice(4)}`
  assert.equal(sameTaxId(SAMPLE_SUPPLIERS, taxId), steel)
  assert.equal(sameTaxId(SAMPLE_SUPPLIERS, taxId, steel.code), undefined)
})

test("approved totals stay apart per currency", () => {
  const order = { ...SAMPLE_ORDERS[0], supplierCode: "S" }
  const orders = [
    { ...order, status: "approved" as const, amount: 10 },
    { ...order, status: "approved" as const, amount: 5 },
    {
      ...order,
      status: "approved" as const,
      amount: 3,
      currency: "USD" as const,
    },
    { ...order, status: "pending" as const },
    { ...order, status: "rejected" as const },
  ]
  assert.deepEqual(ordersBySupplier(orders).get("S"), {
    pending: 1,
    approved: [
      { currency: "VND", amount: 15 },
      { currency: "USD", amount: 3 },
    ],
  })
})

test("every sample order has its supplier, under the same name", () => {
  for (const order of SAMPLE_ORDERS)
    assert.equal(
      SAMPLE_SUPPLIERS.find(({ code }) => code === order.supplierCode)?.name,
      order.vendor
    )
})

test("a new supplier gets the next code", () => {
  assert.equal(nextSupplierCode([]), "NCC-001")
  assert.equal(nextSupplierCode(SAMPLE_SUPPLIERS), "NCC-025")
})
