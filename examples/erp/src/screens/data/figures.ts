import { SAMPLE_TODAY as TODAY } from "@/lib/sample-today"

export { TODAY }
const DAY = 86_400_000

/** Same numbers on every load: a sample should not change while someone looks at it. */
const wave = (index: number, seed: number) =>
  (Math.sin(index * 1.7 + seed) + Math.sin(index * 0.61 + seed * 2)) / 4 + 0.5

export const VISITS = Array.from({ length: 90 }, (_, index) => {
  const time = Date.parse(TODAY) - (89 - index) * DAY
  const weekend = [0, 6].includes(new Date(time).getUTCDay()) ? 0.55 : 1
  const growth = 1 + index / 220
  return {
    day: new Date(time).toISOString().slice(0, 10),
    web: Math.round((900 + 700 * wave(index, 1)) * weekend * growth),
    phone: Math.round((500 + 520 * wave(index, 4)) * growth),
  }
})

const MONTHS = Array.from(
  { length: 12 },
  (_, index) => `2026-${String(index + 1).padStart(2, "0")}-01`
)
/** Million VND. */
const SALES = [
  1840, 1720, 2150, 2240, 2380, 2310, 2690, 2820, 2750, 3120, 3340, 2610,
]
export const SALES_BY_MONTH = MONTHS.map((month, index) => ({
  month,
  sales: SALES[index],
  target: 1900 + index * 120,
}))

/** Million VND this quarter. */
export const REVENUE_PARTS = [
  { id: "subscriptions", value: 4080 },
  { id: "oneOff", value: 2720 },
  { id: "services", value: 1360 },
  { id: "partners", value: 910 },
] as const

export const PRODUCTS = [
  {
    name: "Gói quản lý bán hàng",
    kind: "software",
    sold: 2847,
    revenue: 1423,
    change: 0.23,
    stock: null,
  },
  {
    name: "Máy quét mã vạch S2",
    kind: "hardware",
    sold: 1923,
    revenue: 961,
    change: 0.18,
    stock: { left: 67, full: 400 },
  },
  {
    name: "Máy in hóa đơn nhiệt",
    kind: "hardware",
    sold: 1456,
    revenue: 728,
    change: -0.04,
    stock: { left: 234, full: 400 },
  },
  {
    name: "Gói doanh nghiệp",
    kind: "software",
    sold: 892,
    revenue: 1784,
    change: 0.08,
    stock: null,
  },
  {
    name: "Ngăn kéo đựng tiền",
    kind: "hardware",
    sold: 640,
    revenue: 384,
    change: 0.31,
    stock: { left: 12, full: 200 },
  },
] as const

export const PAYMENT_VOLUME = SALES_BY_MONTH.map(({ month, sales }, index) => ({
  month,
  amount: Math.round(sales * 1.35),
  count: Math.round(sales * 4.1 + index * 120),
}))
export const PAYMENT_METHODS = [
  { id: "transfer", value: 1610 },
  { id: "card", value: 1080 },
  { id: "wallet", value: 520 },
  { id: "cash", value: 210 },
  { id: "other", value: 105 },
] as const
export const GATEWAYS = [
  {
    id: "an-phu",
    name: "Cổng An Phú Pay",
    uptime: 0.9998,
    delay: 45,
    success: 0.992,
    state: "up",
  },
  {
    id: "bac-ha",
    name: "Cổng Bắc Hà Bank",
    uptime: 0.9991,
    delay: 120,
    success: 0.985,
    state: "up",
  },
  {
    id: "g3",
    name: "Cổng Sao Việt",
    uptime: 0.962,
    delay: 890,
    success: 0.912,
    state: "slow",
  },
] as const
