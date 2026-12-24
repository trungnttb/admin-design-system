# Skeletons

Grey shapes that keep the place while data or lazy code loads. As high as the real component, so the page does not jump.

Item: `skeletons`

## Imports

- `@/components/skeletons`: `SkeletonLine`, `LoadingGroup`, `StatCardSkeleton`, `StatValueSkeleton`, `ChartSkeleton`, `ChartCardSkeleton`, `TableSkeleton`, `ItemListSkeleton`, `MediaCardSkeleton`, `DetailListSkeleton`, `FormSkeleton`, `TimelineSkeleton`, `KanbanSkeleton`, `CalendarSkeleton`, `MeterSkeleton`, `HeatmapSkeleton`, `TreeSkeleton`, `WeekScheduleSkeleton`, `ChatSkeleton`, `PageSkeleton`

## Rules

- The component's code is not there yet (`lazy`, `Suspense`): use a skeleton from this file as the `fallback`. It imports none of the components it stands in for, so it brings no chart library.
- The code is there and only data is missing: `StatCard`, `ChartCard` and `DataTable` take `loading`, and keep their title and buttons.
- For a route that loads on demand use `PageSkeleton`, inside `AppShell`, so that the menu stays.
- Put what loads together in one `LoadingGroup`, so that a screen reader says it once. `PageSkeleton` has one.
- Pass a number of rows close to the real one, such as the table's page size for `rows`.
- For a layout of your own: `SkeletonLine` for a line of text, shadcn's `Skeleton` for pictures and buttons. `SkeletonLine` takes its height from the line height of its parent, so it only needs a width.
- `ChartCard` has grey bars as high as `TrendChart` and `BarsChart`. For another kind of chart pass your own in `skeleton`, such as a `HeatmapSkeleton`.
- When loading fails, show an `ErrorState` instead. Never leave the grey shapes running.

## Example: Lazy loading with Suspense

```tsx
import { lazy, Suspense, useState } from "react"

import { ChartCardSkeleton, LoadingGroup } from "@/components/skeletons"
import { Button } from "@/components/ui/button"

// The chart and its library are downloaded when the chart is first shown. The pause is here only so that you can see the skeleton.
const OrdersChart = lazy(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1500))
  return import("./charts-trend")
})

export default function Example() {
  const [shown, setShown] = useState(false)
  return (
    <div className="grid w-full gap-4">
      <Button data-testid="chart-show" variant="outline" className="justify-self-start" aria-disabled={shown} onClick={() => setShown(true)}>
        Xem biểu đồ
      </Button>
      {shown && (
        <Suspense
          fallback={
            <LoadingGroup label="Đang tải biểu đồ">
              <ChartCardSkeleton />
            </LoadingGroup>
          }
        >
          <OrdersChart />
        </Suspense>
      )}
    </div>
  )
}
```

## Example: While data loads

```tsx
import { RotateCw, Wallet } from "lucide-react"
import { useEffect, useState } from "react"

import { ChartCard, TrendChart } from "@/components/charts"
import { StatCard } from "@/components/stat-card"
import { Button } from "@/components/ui/button"
import { formatNumber } from "@/lib/form-values"

const MONTHS = [
  { month: "9", spent: 1210 },
  { month: "10", spent: 1380 },
  { month: "11", spent: 1450 },
  { month: "12", spent: 1632 },
]

export default function Example() {
  const [data, setData] = useState<typeof MONTHS>()
  // In place of a request.
  useEffect(() => {
    if (data) return
    const timer = setTimeout(() => setData(MONTHS), 1500)
    return () => clearTimeout(timer)
  }, [data])
  const number = (value: number) => formatNumber(value, "vi-VN")

  return (
    <div className="grid w-full gap-4">
      <Button data-testid="figures-reload" variant="outline" className="justify-self-start" aria-disabled={!data} onClick={() => setData(undefined)}>
        <RotateCw aria-hidden data-icon="inline-start" />
        Tải lại
      </Button>
      <StatCard icon={Wallet} label="Chi tiêu tháng này" loading={!data} value={data ? `${number(data[3].spent)} triệu VND` : ""} hint={data && `Tháng trước ${number(data[2].spent)} triệu VND`} />
      <ChartCard title="Chi tiêu theo tháng" loading={!data}>
        {data && <TrendChart label="Chi tiêu theo tháng, triệu VND" data={data} x="month" formatX={(value) => `Tháng ${value}`} formatValue={number} series={[{ key: "spent", label: "Đã chi" }]} />}
      </ChartCard>
    </div>
  )
}
```

## Example: A skeleton for a layout of your own

```tsx
import { ChartCard } from "@/components/charts"
import { LoadingGroup, SkeletonLine } from "@/components/skeletons"
import { Skeleton } from "@/components/ui/skeleton"

/** A contract card has a layout of its own, so it gets a skeleton of its own. */
function ContractSkeleton() {
  return (
    <div className="grid gap-3 rounded-xl border bg-card p-4 text-sm">
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="grid flex-1 gap-0.5">
          <div className="text-base">
            <SkeletonLine className="w-40" />
          </div>
          <SkeletonLine className="w-24" />
        </div>
      </div>
      <SkeletonLine className="w-full" />
      <SkeletonLine className="w-2/3" />
    </div>
  )
}

export default function Example() {
  return (
    <div className="grid w-full items-start gap-4 sm:grid-cols-2">
      <LoadingGroup label="Đang tải hợp đồng">
        <ContractSkeleton />
      </LoadingGroup>
      <ChartCard
        title="Tỷ trọng theo kênh"
        loading
        skeleton={
          <LoadingGroup label="Đang tải tỷ trọng" className="grid gap-3 text-sm">
            <Skeleton className="h-3 rounded-full" />
            <SkeletonLine className="w-1/2" />
            <SkeletonLine className="w-1/3" />
          </LoadingGroup>
        }
      >
        {null}
      </ChartCard>
    </div>
  )
}
```

## Example: The ready-made ones

```tsx
import { ChartCardSkeleton, ChatSkeleton, DetailListSkeleton, FormSkeleton, HeatmapSkeleton, ItemListSkeleton, LoadingGroup, MediaCardSkeleton, MeterSkeleton, StatCardSkeleton, TableSkeleton, TimelineSkeleton, TreeSkeleton, WeekScheduleSkeleton } from "@/components/skeletons"

const panel = "rounded-xl border bg-card p-4"

export default function Example() {
  return (
    <div className="w-full">
      <LoadingGroup label="Đang tải trang tổng quan" className="grid items-start gap-4 sm:grid-cols-2 [&>*]:min-w-0">
        <StatCardSkeleton />
        <StatCardSkeleton />
        <ChartCardSkeleton description className="sm:col-span-2" />
        <TableSkeleton rows={3} className="sm:col-span-2" />
        <ItemListSkeleton rows={3} className={panel} />
        <TimelineSkeleton className={panel} />
        <DetailListSkeleton className={panel} />
        <MediaCardSkeleton />
        <MeterSkeleton rows={4} className={panel} />
        <TreeSkeleton className={panel} />
        <HeatmapSkeleton className={`${panel} sm:col-span-2`} />
        <WeekScheduleSkeleton slots={2} className="sm:col-span-2" />
        <ChatSkeleton className="rounded-xl border bg-card sm:col-span-2" />
        <FormSkeleton className={`${panel} sm:col-span-2`} />
      </LoadingGroup>
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** One line of text, for a skeleton of your own. It is as high as the text would be: put the text's size on a parent, and the width here. */
<SkeletonLine> {
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Around every skeleton that loads together. A screen reader hears `label` once and nothing of the grey shapes. */
<LoadingGroup> {
  label: string
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** As high as a StatCard with a hint. */
<StatCardSkeleton> {
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The value and the hint of a StatCard whose label is already known. */
<StatValueSkeleton> {
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The plot alone, as high as TrendChart and BarsChart. For a ChartCard whose title is already known. */
<ChartSkeleton> {
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** As high as a ChartCard with a trend or bars in it. */
<ChartCardSkeleton> {
  description?: boolean // default false
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** A DataTable whose code is still on its way. Once it is there, give it `loading` instead. */
<TableSkeleton> {
  rows?: number // default 5
  columns?: number // default 4
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The lines of an ItemList. It goes inside a card, as the list does. */
<ItemListSkeleton> {
  rows?: number // default 4
  leading?: boolean // default true
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** One MediaCard. Repeat it in the same grid as the cards. */
<MediaCardSkeleton> {
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The names and values of a DetailList, such as in a DetailPanel. */
<DetailListSkeleton> {
  rows?: number // default 5
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Fields in the two columns of a FormGrid. */
<FormSkeleton> {
  fields?: number // default 4
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The steps of an ActivityTimeline. */
<TimelineSkeleton> {
  rows?: number // default 3
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The columns of a Kanban, with fewer cards in each than in the one before. */
<KanbanSkeleton> {
  columns?: number // default 4
  cards?: number // default 3
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The grid of a MonthCalendar. In a narrow place a list, as the calendar itself becomes. */
<CalendarSkeleton> {
  weeks?: number // default 5
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** A Meter, or the lines of RankedBars. */
<MeterSkeleton> {
  rows?: number // default 1
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The cells of a Heatmap. Give it the same rows and columns. */
<HeatmapSkeleton> {
  rows?: number // default 7
  columns?: number // default 12
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The lines of a TreeView, some of them one level down. */
<TreeSkeleton> {
  rows?: number // default 6
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The grid of a WeekSchedule. A slot grows with what is in it: this is the height with at most one entry in each. */
<WeekScheduleSkeleton> {
  days?: number // default 7
  slots?: number // default 3
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Messages of a Chat, theirs and yours in turn. */
<ChatSkeleton> {
  messages?: number // default 4
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** A whole page behind a route that loads on demand: title, figures and a table. It stands inside the AppShell, which stays. */
<PageSkeleton> {
  label: string
  stats?: number // default 4
  rows?: number // default 8
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
