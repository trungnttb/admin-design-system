export const CATEGORIES = [
  "materials",
  "packaging",
  "equipment",
  "logistics",
  "services",
  "office",
] as const
export type Category = (typeof CATEGORIES)[number]

export interface Supplier {
  code: string
  name: string
  categories: Category[]
  taxId?: string
  contact: string
  phone: string
  email?: string
  /** What its new orders are usually in. */
  currency: "VND" | "USD"
  /** Days from delivery to payment. 0 is payment on delivery. */
  paymentDays: number
  /** New orders cannot use an inactive supplier. Its old orders stay as they are. */
  status: "active" | "inactive"
  bankAccount?: string
  note?: string
}

export type SupplierDraft = Omit<Supplier, "code" | "status" | "bankAccount">
