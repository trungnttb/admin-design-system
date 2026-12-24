import type { PurchaseOrder } from "../orders/types.ts"
import type { Supplier } from "./types.ts"

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/gi, "d")
    .toLowerCase()

export function matchesSupplier(supplier: Supplier, query: string) {
  const { code, name, taxId = "", contact, phone } = supplier
  const wanted = fold(query.trim())
  // A phone number is found however its groups are spaced.
  const digits = wanted.replace(/[\s.-]/g, "")
  return (
    fold(`${code} ${name} ${taxId} ${contact}`).includes(wanted) ||
    (/^\+?\d+$/.test(digits) && phone.replace(/[\s.-]/g, "").includes(digits))
  )
}

/** Stands in for the number the server will assign. */
export function nextSupplierCode(suppliers: Supplier[]) {
  const last = Math.max(
    0,
    ...suppliers.map(({ code }) => Number(code.slice(4)))
  )
  return `NCC-${String(last + 1).padStart(3, "0")}`
}

/** Two records for one company split its orders, so a tax code can be used once. Punctuation does not count. */
export function sameTaxId(
  suppliers: Supplier[],
  taxId: string,
  except?: string
) {
  const plain = (text: string) => text.replace(/[\s.-]/g, "").toUpperCase()
  return suppliers.find(
    (supplier) =>
      supplier.code !== except &&
      supplier.taxId !== undefined &&
      plain(supplier.taxId) === plain(taxId)
  )
}

export interface SupplierOrders {
  pending: number
  /** Per currency, because amounts in different currencies cannot be added. */
  approved: { currency: PurchaseOrder["currency"]; amount: number }[]
}

export function ordersBySupplier(orders: PurchaseOrder[]) {
  const result = new Map<string, SupplierOrders>()
  for (const { supplierCode, status, currency, amount } of orders) {
    const entry = result.get(supplierCode) ?? { pending: 0, approved: [] }
    result.set(supplierCode, entry)
    if (status === "pending") entry.pending += 1
    if (status !== "approved") continue
    const sum = entry.approved.find((item) => item.currency === currency)
    if (sum) sum.amount += amount
    else entry.approved.push({ currency, amount })
  }
  return result
}
