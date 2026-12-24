import type { Category } from "@/suppliers/types"

export const DELIVERIES = ["ship", "pickup"] as const

export interface Product {
  id: string
  name: string
  supplierCode: string
  category: Category
  /** What is in the warehouse now, and how much fits there. */
  left: number
  full: number
  unit: string
  delivery: (typeof DELIVERIES)[number]
  image: string | null
}

export const STOCK_LEVELS = ["enough", "low", "out"] as const

export function stockLevel({
  left,
  full,
}: Pick<Product, "left" | "full">): (typeof STOCK_LEVELS)[number] {
  if (left <= 0) return "out"
  return left / full < 0.2 ? "low" : "enough"
}

const product = (
  id: number,
  name: string,
  supplier: number,
  category: Category,
  left: number,
  full: number,
  unit: string,
  delivery: Product["delivery"] = "ship"
): Product => ({
  id: `HH-${id}`,
  name,
  supplierCode: `NCC-${String(supplier).padStart(3, "0")}`,
  category,
  left,
  full,
  unit,
  delivery,
  image: null,
})

// Every product here is made up.
export const PRODUCTS: Product[] = [
  product(201, "Thép tấm SS400, dày 5 mm", 1, "materials", 120, 200, "tấm"),
  product(202, "Thùng carton 5 lớp", 2, "packaging", 340, 2000, "thùng"),
  product(203, "Cảm biến nhiệt độ T4", 3, "equipment", 46, 80, "cái"),
  product(204, "Găng tay chống cắt", 5, "office", 0, 500, "đôi"),
  product(205, "Dầu thủy lực 46, can 20 lít", 8, "materials", 38, 60, "can"),
  product(206, "Gỗ ván ép 18 mm", 9, "materials", 85, 150, "tấm", "pickup"),
  product(207, "Vòng bi 6205", 10, "equipment", 24, 300, "cái"),
  product(208, "Băng keo in chữ", 12, "packaging", 410, 600, "cuộn"),
  product(209, "Pallet gỗ 1200 x 1000", 17, "logistics", 72, 120, "cái"),
  product(210, "Giấy A4 80 gsm", 21, "office", 0, 200, "ram", "pickup"),
  product(211, "Tem nhãn chịu nhiệt", 20, "packaging", 5200, 8000, "tờ"),
]
