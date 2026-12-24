export const DEPARTMENTS = [
  "production",
  "logistics",
  "engineering",
  "admin",
  "marketing",
] as const
export type Department = (typeof DEPARTMENTS)[number]

export interface OrderLine {
  name: string
  quantity: number
  unit: string
  unitPrice: number
}

export interface PurchaseOrder {
  code: string
  /** The supplier's name when the order was made. */
  vendor: string
  supplierCode: string
  department: Department
  requester: string
  amount: number
  currency: "VND" | "USD"
  /** ISO dates, no time part */
  createdAt: string
  dueAt: string
  status: "pending" | "approved" | "rejected"
  reason?: string
  note?: string
  /** File names. The files themselves belong on the server. */
  attachments?: string[]
  lines?: OrderLine[]
}

/** What the badge shows. A pending order that is both late and over budget reads as late. */
export type OrderFlag =
  | { kind: "pending" | "approved" | "rejected" }
  | { kind: "late"; days: number }
  | { kind: "over"; ratio: number }
