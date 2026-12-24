# Charts

Lines, bars, shares, and a card that can show the numbers as a table.

Item: `charts`

## Imports

- `@/components/charts`: `ChartSeries`, `ChartRow`, `ChartProps`, `TrendChart`, `BarsChart`, `SharePart`, `ShareChart`, `ChartTableColumn`, `ChartCardProps`, `ChartCard`
- `@/components/pagination`, types only: `PaginationLabels`

## Rules

- Pick by question: lines for change over time, bars for up to about twelve periods, Share chart for parts of a whole.
- One vertical axis per chart. Two units need two charts.
- `main` is what was measured, `compare` what it is compared with. Different groups use colours 1 to 5 and keep them when filtered.
- Pass `table` so that everyone can read the exact numbers.
- While data loads, set `loading` on `ChartCard`. To load the chart itself lazily, use `ChartCardSkeleton` as the `fallback`.

## Example: Bars: against a target

```tsx
import { BarsChart, ChartCard } from "@/components/charts"
import { formatNumber } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

const SPENDING = [
  { month: "2026-09", spent: 2210, budget: 2300 },
  { month: "2026-10", spent: 2455, budget: 2400 },
  { month: "2026-11", spent: 2180, budget: 2400 },
  { month: "2026-12", spent: 1632, budget: 2400 },
]
const month = (value: string | number) => String(value).split("-").reverse().join("/")
const number = (value: string | number) => formatNumber(Number(value), "vi-VN")

export default function Example() {
  return (
    <ChartCard
      className="w-full"
      title="Chi tiêu so với ngân sách"
      description="Triệu VND"
      table={{
        rows: SPENDING,
        labels: uiLabels.vi.chartCard,
        columns: [
          { key: "month", label: "Tháng", format: month },
          { key: "spent", label: "Đã chi", format: number },
          { key: "budget", label: "Ngân sách", format: number },
        ],
      }}
    >
      <BarsChart
        label="Chi tiêu so với ngân sách theo tháng"
        data={SPENDING}
        x="month"
        formatX={month}
        formatValue={number}
        series={[
          { key: "spent", label: "Đã chi" },
          { key: "budget", label: "Ngân sách", color: "compare" },
        ]}
      />
    </ChartCard>
  )
}
```

## Example: Lines: change over time

```tsx
import { ChartCard, TrendChart } from "@/components/charts"

const ORDERS = [
  { month: "7", production: 14, warehouse: 9 },
  { month: "8", production: 12, warehouse: 11 },
  { month: "9", production: 19, warehouse: 12 },
  { month: "10", production: 22, warehouse: 13 },
  { month: "11", production: 16, warehouse: 12 },
  { month: "12", production: 9, warehouse: 6 },
]

export default function Example() {
  return (
    <ChartCard className="w-full" title="Số đơn theo bộ phận">
      <TrendChart
        label="Số đơn theo bộ phận, từ tháng 7 đến tháng 12"
        data={ORDERS}
        x="month"
        formatX={(value) => `Tháng ${value}`}
        series={[
          { key: "production", label: "Sản xuất", color: 1 },
          { key: "warehouse", label: "Kho vận", color: 2 },
        ]}
      />
    </ChartCard>
  )
}
```

## Example: Shares: parts of a whole

```tsx
import { ChartCard, ShareChart } from "@/components/charts"

const percent = new Intl.NumberFormat("vi-VN", { style: "percent" })

export default function Example() {
  return (
    <ChartCard className="w-full" title="Chi tiêu theo bộ phận" description="Triệu VND, tháng 12">
      <ShareChart
        label="Chi tiêu tháng 12 theo bộ phận"
        formatShare={(ratio) => percent.format(ratio)}
        parts={[
          { id: "production", label: "Sản xuất", value: 820, color: 1 },
          { id: "warehouse", label: "Kho vận", value: 410, color: 2 },
          { id: "office", label: "Văn phòng", value: 402, color: 3 },
        ]}
      />
    </ChartCard>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Change over time. Area for one series, lines for several, or `stacked` areas when the series add up to a total. */
<TrendChart> {
  /** What the chart shows, for people who cannot see it. */
  label: string
  data: ChartRow[]
  /** The key of the horizontal axis. */
  x: string
  /** At most five. Group the rest. */
  series: ChartSeries[]
  formatX?: (value: string) => string
  formatValue?: (value: number) => string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  stacked?: boolean // default false
}

/** Amounts side by side, for periods or groups. */
<BarsChart> {
  /** What the chart shows, for people who cannot see it. */
  label: string
  data: ChartRow[]
  /** The key of the horizontal axis. */
  x: string
  /** At most five. Group the rest. */
  series: ChartSeries[]
  formatX?: (value: string) => string
  formatValue?: (value: number) => string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Parts of one whole: a split bar with every number beside it. Reads faster than a pie. */
<ShareChart> {
  label: string
  parts: SharePart[]
  formatValue?: (value: number) => string // default String
  formatShare: (ratio: number) => string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

<ChartCard> {
  title: string
  description?: string
  /** Period or grouping controls. */
  action?: ReactNode
  /** The same numbers as a table, one click away. */
  table?: { columns: ChartTableColumn[]; rows: ChartRow[]; labels: { showTable: string; showChart: string; paging?: PaginationLabels }; }
  /** A grey chart in place of the children. The title and the action stay. */
  loading?: boolean // default false
  /** In place of the grey bars while loading: a HeatmapSkeleton, or a shape of your own. */
  skeleton?: ReactNode // default <ChartSkeleton />
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface ChartSeries {
  key: string
  label: string
  /** "main" is the project's colour, "compare" is grey. 1 to 5 are for kinds of things: keep one number per thing. */
  color?: "main" | "compare" | 1 | 2 | 3 | 4 | 5
}

type ChartRow = Record<string, string | number>

interface SharePart {
  id: string
  label: string
  value: number
  color: 1 | 2 | 3 | 4 | 5
}

interface ChartTableColumn {
  key: string
  label: string
  format?: (value: string | number) => string
}

interface PaginationLabels {
  previous: string
  next: string
  /** Names the group of page buttons. */
  pages?: string
  /** "Trang 3" */
  page?: (page: number) => string
  /** "3 trên 12", where the buttons do not fit. */
  pageOf?: (page: number, count: number) => string
  /** "Đến trang", before the box to type a page in. Without it there is no such box. */
  goTo?: string
}
```
