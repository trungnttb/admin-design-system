import { Fragment, type ReactNode } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import type { TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

/*
 * This file imports none of the components that it stands in for: a fallback has to be there before their code is.
 */

const times = (count: number, draw: (index: number) => ReactNode) => Array.from({ length: count }, (_, index) => draw(index))

/** One line of text, for a skeleton of your own. It is as high as the text would be: put the text's size on a parent, and the width here. */
export function SkeletonLine({ className, "data-testid": test = "skeleton-line" }: { /** The width, such as "w-32". */ className?: string } & TestIdProps) {
  // The zero-width space gives the row the height of a line.
  return (
    <div data-testid={test} className="flex items-center">
      {"\u200b"}
      <Skeleton className={cn("h-[0.7em] max-w-full", className)} />
    </div>
  )
}

/** Around every skeleton that loads together. A screen reader hears `label` once and nothing of the grey shapes. */
export function LoadingGroup({ label, children, className, "data-testid": test = "loading-group" }: { /** "Đang tải đơn mua hàng". */ label: string; children: ReactNode; className?: string } & TestIdProps) {
  return (
    <div role="status" data-testid={test}>
      <span className="sr-only">{label}</span>
      <div aria-hidden className={className}>
        {children}
      </div>
    </div>
  )
}

/** As high as a StatCard with a hint. */
export function StatCardSkeleton({ className, "data-testid": test = "stat-card-skeleton" }: { className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("flex gap-3 rounded-xl border bg-card p-4", className)}>
      <Skeleton className="mt-0.5 size-5 shrink-0" />
      <div className="@container grid min-w-0 flex-1 content-start gap-0.5 text-sm">
        <SkeletonLine className="w-24" />
        <StatValueSkeleton />
      </div>
    </div>
  )
}

/** The value and the hint of a StatCard whose label is already known. */
export function StatValueSkeleton({ className, "data-testid": test = "stat-value-skeleton" }: { className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("grid gap-0.5", className)}>
      <div className="text-base @min-[11rem]:text-xl">
        <SkeletonLine className="w-28" />
      </div>
      <div className="text-sm">
        <SkeletonLine className="w-36" />
      </div>
    </div>
  )
}

const BARS = ["h-2/5", "h-3/5", "h-1/2", "h-4/5", "h-2/3", "h-full", "h-3/4", "h-1/2"]

/** The plot alone, as high as TrendChart and BarsChart. For a ChartCard whose title is already known. */
export function ChartSkeleton({ className, "data-testid": test = "chart-skeleton" }: { className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("flex h-64 items-end gap-3 border-b pt-4", className)}>
      {BARS.map((height, index) => (
        <Skeleton key={index} className={cn("flex-1 rounded-b-none", height)} />
      ))}
    </div>
  )
}

/** As high as a ChartCard with a trend or bars in it. */
export function ChartCardSkeleton({ description = false, className, "data-testid": test = "chart-card-skeleton" }: { /** The card will have a line under its title. */ description?: boolean; className?: string } & TestIdProps) {
  return (
    <Card data-testid={test} className={cn("h-full", className)}>
      <CardHeader>
        <CardTitle>
          <SkeletonLine className="w-40" />
        </CardTitle>
        {description && (
          <CardDescription>
            <SkeletonLine className="w-56" />
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ChartSkeleton />
      </CardContent>
    </Card>
  )
}

/** A DataTable whose code is still on its way. Once it is there, give it `loading` instead. */
export function TableSkeleton({ rows = 5, columns = 4, className, "data-testid": test = "table-skeleton" }: { /** The page size of the table. */ rows?: number; columns?: number; className?: string } & TestIdProps) {
  const row = (height: string, bar: string) => (
    <div className={cn("flex items-center gap-6 border-b px-3", height)}>
      {times(columns, (index) => (
        <div key={index} className="min-w-0 flex-1">
          <Skeleton className={cn("max-w-full", bar, index === columns - 1 && "ml-auto")} />
        </div>
      ))}
    </div>
  )
  return (
    <div data-testid={test} className={cn("overflow-hidden rounded-xl border bg-card", className)}>
      {row("h-10", "h-3 w-16")}
      {times(rows, (index) => (
        <Fragment key={index}>{row("h-(--row-height)", "h-4 w-24")}</Fragment>
      ))}
      <div className="flex h-12 items-center px-3">
        <Skeleton className="h-3 w-24" />
      </div>
    </div>
  )
}

/** The lines of an ItemList. It goes inside a card, as the list does. */
export function ItemListSkeleton({ rows = 4, leading = true, className, "data-testid": test = "item-list-skeleton" }: { rows?: number; /** The items will have an avatar or an icon. */ leading?: boolean; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("divide-y text-sm", className)}>
      {times(rows, (index) => (
        <div key={index} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
          {leading && <Skeleton className="size-8 shrink-0 rounded-full" />}
          <div className="grid min-w-0 flex-1 gap-0.5">
            <SkeletonLine className="w-32" />
            <SkeletonLine className="w-48" />
          </div>
          <Skeleton className="h-4 w-20 shrink-0" />
        </div>
      ))}
    </div>
  )
}

/** One MediaCard. Repeat it in the same grid as the cards. */
export function MediaCardSkeleton({ className, "data-testid": test = "media-card-skeleton" }: { className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("overflow-hidden rounded-xl border bg-card text-sm", className)}>
      <Skeleton className="aspect-video rounded-none border-b" />
      <div className="grid gap-1 p-4">
        <div className="text-base">
          <SkeletonLine className="w-3/4" />
        </div>
        <SkeletonLine className="w-1/2" />
      </div>
    </div>
  )
}

/** The names and values of a DetailList, such as in a DetailPanel. */
export function DetailListSkeleton({ rows = 5, className, "data-testid": test = "detail-list-skeleton" }: { rows?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("grid gap-y-2.5 text-sm", className)}>
      {times(rows, (index) => (
        <div key={index} className="flex justify-between gap-6">
          <SkeletonLine className="w-24" />
          <SkeletonLine className="w-32" />
        </div>
      ))}
    </div>
  )
}

/** Fields in the two columns of a FormGrid. */
export function FormSkeleton({ fields = 4, className, "data-testid": test = "form-skeleton" }: { fields?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("grid gap-x-4 gap-y-5 sm:grid-cols-2", className)}>
      {times(fields, (index) => (
        <div key={index} className="grid gap-2 text-sm leading-snug">
          <SkeletonLine className="w-24" />
          <Skeleton className="h-8" />
        </div>
      ))}
    </div>
  )
}

/** The steps of an ActivityTimeline. */
export function TimelineSkeleton({ rows = 3, className, "data-testid": test = "timeline-skeleton" }: { rows?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("text-sm", className)}>
      {times(rows, (index) => (
        <div key={index} className="flex gap-3 pb-5 last:pb-0">
          <Skeleton className="size-7 shrink-0 rounded-full" />
          <div className="grid min-w-0 flex-1 gap-0.5 pt-1">
            <SkeletonLine className="w-48" />
            <SkeletonLine className="w-24" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** The columns of a Kanban, with fewer cards in each than in the one before. */
export function KanbanSkeleton({ columns = 4, cards = 3, className, "data-testid": test = "kanban-skeleton" }: { columns?: number; /** In the first column. */ cards?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("flex gap-3 overflow-hidden pb-2", className)}>
      {times(columns, (column) => (
        <div key={column} className="grid w-72 shrink-0 content-start gap-2 rounded-xl bg-muted p-2 text-sm">
          <div className="flex min-h-8 items-center pl-2">
            <Skeleton className="h-3 w-24" />
          </div>
          {times(Math.max(1, cards - column), (card) => (
            <div key={card} className="grid gap-1 rounded-lg border bg-card p-3">
              <SkeletonLine className="w-40" />
              <SkeletonLine className="w-24" />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

/** The grid of a MonthCalendar. In a narrow place a list, as the calendar itself becomes. */
export function CalendarSkeleton({ weeks = 5, className, "data-testid": test = "calendar-skeleton" }: { weeks?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("@container", className)}>
      <ItemListSkeleton data-testid="calendar-list-skeleton" className="@2xl:hidden" />
      <div className="hidden overflow-hidden rounded-xl border bg-card @2xl:block">
        <div className="h-9 border-b" />
        {times(weeks, (week) => (
          <div key={week} className="grid h-28 grid-cols-7 divide-x border-b last:border-b-0">
            {times(7, (day) => (
              <div key={day} className="grid content-start gap-2 p-2">
                <Skeleton className="size-5 rounded-full" />
                {(week * 7 + day) % 3 === 0 && <Skeleton className="h-4" />}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A Meter, or the lines of RankedBars. */
export function MeterSkeleton({ rows = 1, className, "data-testid": test = "meter-skeleton" }: { rows?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("grid gap-3 text-sm", className)}>
      {times(rows, (index) => (
        <div key={index} className="grid gap-1.5">
          <div className="flex justify-between gap-3">
            <SkeletonLine className="w-32" />
            <SkeletonLine className="w-20" />
          </div>
          <Skeleton className="h-2 rounded-full" />
        </div>
      ))}
    </div>
  )
}

/** The cells of a Heatmap. Give it the same rows and columns. */
export function HeatmapSkeleton({ rows = 7, columns = 12, className, "data-testid": test = "heatmap-skeleton" }: { rows?: number; columns?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("grid gap-3 text-xs", className)}>
      <div className="grid gap-0.5 overflow-hidden py-0.5">
        <div className="pb-1 pl-13">
          <SkeletonLine className="w-full" />
        </div>
        {times(rows, (row) => (
          <div key={row} className="flex h-7 items-center gap-0.5">
            <div className="w-12 shrink-0">
              <Skeleton className="h-2 w-8" />
            </div>
            {times(columns, (column) => (
              <Skeleton key={column} className="h-full flex-1 rounded-sm" />
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-end">
        <SkeletonLine className="w-32" />
      </div>
    </div>
  )
}

/** The lines of a TreeView, some of them one level down. */
export function TreeSkeleton({ rows = 6, className, "data-testid": test = "tree-skeleton" }: { /** The nodes in view before anyone opens one. */ rows?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("grid gap-px", className)}>
      {times(rows, (index) => (
        <div key={index} className={cn("flex h-8 items-center gap-2 px-1", index % 3 > 0 && "pl-6")}>
          <Skeleton className="size-4 shrink-0" />
          <Skeleton className={cn("h-3", index % 2 ? "w-24" : "w-32")} />
        </div>
      ))}
    </div>
  )
}

/** The grid of a WeekSchedule. A slot grows with what is in it: this is the height with at most one entry in each. */
export function WeekScheduleSkeleton({ days = 7, slots = 3, className, "data-testid": test = "week-schedule-skeleton" }: { days?: number; slots?: number; className?: string } & TestIdProps) {
  const row = (height: string, cell: (day: number) => ReactNode) => (
    <div className={cn("flex divide-x border-b last:border-b-0", height)}>
      <div className="w-20 shrink-0 px-3 py-2">
        <SkeletonLine className="w-10" />
      </div>
      {times(days, (day) => (
        <div key={day} className="min-w-32 flex-1 p-1.5">
          {cell(day)}
        </div>
      ))}
    </div>
  )
  return (
    <div data-testid={test} className={cn("overflow-hidden rounded-xl border bg-card text-sm", className)}>
      {row("h-13.25", () => (
        <div className="px-1.5 py-0.5">
          <SkeletonLine className="w-16" />
        </div>
      ))}
      {times(slots, (slot) => (
        <Fragment key={slot}>{row("h-16", (day) => (day + slot) % 3 === 0 && <Skeleton className="h-full" />)}</Fragment>
      ))}
    </div>
  )
}

/** Messages of a Chat, theirs and yours in turn. */
export function ChatSkeleton({ messages = 4, className, "data-testid": test = "chat-skeleton" }: { messages?: number; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("grid gap-4 p-4 text-sm", className)}>
      {times(messages, (index) =>
        index % 2 ? (
          <Skeleton key={index} className="h-9 w-2/5 justify-self-end rounded-xl" />
        ) : (
          <div key={index} className="flex gap-3">
            <Skeleton className="size-8 shrink-0 rounded-full" />
            <div className="grid min-w-0 flex-1 gap-1">
              <SkeletonLine className="w-28" />
              <Skeleton className="h-9 w-3/5 rounded-xl" />
            </div>
          </div>
        )
      )}
    </div>
  )
}

/** A whole page behind a route that loads on demand: title, figures and a table. It stands inside the AppShell, which stays. */
export function PageSkeleton({ label, stats = 4, rows = 8, "data-testid": test = "page-skeleton" }: { label: string; /** Stat cards above the table. 0 for none. */ stats?: number; rows?: number } & TestIdProps) {
  return (
    <LoadingGroup label={label} data-testid={test} className="grid gap-6">
      <div className="grid gap-1.5">
        <div className="text-2xl">
          <SkeletonLine className="w-56" />
        </div>
        <div className="text-sm">
          <SkeletonLine className="w-80" />
        </div>
      </div>
      {stats > 0 && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{times(stats, (index) => <StatCardSkeleton key={index} />)}</div>}
      <TableSkeleton rows={rows} />
    </LoadingGroup>
  )
}
