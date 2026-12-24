import { ChartColumn, Table2 } from "lucide-react"
import { useState, type ReactNode } from "react"
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"

import { ChartSkeleton } from "@/components/skeletons"
import { Pagination, type PaginationLabels } from "@/components/pagination"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ChartSeries {
  key: string
  label: string
  /** "main" is the project's colour, "compare" is grey. 1 to 5 are for kinds of things: keep one number per thing. */
  color?: "main" | "compare" | 1 | 2 | 3 | 4 | 5
}

export type ChartRow = Record<string, string | number>

const colorOf = (color: ChartSeries["color"] = "main") =>
  color === "main" ? "var(--chart-1)" : color === "compare" ? "var(--chart-2)" : `var(--series-${color})`

export interface ChartProps extends TestIdProps {
  /** What the chart shows, for people who cannot see it. */
  label: string
  data: ChartRow[]
  /** The key of the horizontal axis. */
  x: string
  /** At most five. Group the rest. */
  series: ChartSeries[]
  formatX?: (value: string) => string
  formatValue?: (value: number) => string
}

function useChart({ series, formatX = String, formatValue = String }: ChartProps) {
  const config: ChartConfig = Object.fromEntries(series.map((item) => [item.key, { label: item.label, color: colorOf(item.color) }]))
  const tooltip = (
    <ChartTooltip
      isAnimationActive={false}
      content={
        <ChartTooltipContent
          labelFormatter={(value) => formatX(String(value))}
          formatter={(value, name) => (
            <>
              <span data-mark aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ background: config[String(name)]?.color }} />
              <span className="text-muted-foreground">{config[String(name)]?.label}</span>
              <span className="ml-auto pl-3 font-medium text-foreground tabular-nums">{formatValue(Number(value))}</span>
            </>
          )}
        />
      }
    />
  )
  return { config, tooltip, legend: series.length > 1 && <ChartLegend itemSorter={null} content={<ChartLegendContent />} /> }
}

const axisX = { tickLine: false, axisLine: false, tickMargin: 8, minTickGap: 16 } as const
const axisY = { width: 56, tickLine: false, axisLine: false } as const

/** Change over time. Area for one series, lines for several, or `stacked` areas when the series add up to a total. */
export function TrendChart({ stacked = false, ...props }: ChartProps & { stacked?: boolean }) {
  const { label, data, x, series, formatX, formatValue, "data-testid": test = "trend-chart" } = props
  const { config, tooltip, legend } = useChart(props)
  const areas = stacked || series.length === 1
  const Chart = areas ? AreaChart : LineChart
  return (
    <ChartContainer data-testid={test} config={config} className="aspect-auto h-64 w-full" role="figure" aria-label={label}>
      <Chart accessibilityLayer data={data}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey={x} tickFormatter={formatX} {...axisX} />
        <YAxis tickFormatter={formatValue} {...axisY} />
        {tooltip}
        {legend}
        {series.map((item) =>
          areas ? (
            <Area key={item.key} dataKey={item.key} stackId={stacked ? "total" : undefined} type="linear" stroke={colorOf(item.color)} strokeWidth={2} fill={colorOf(item.color)} fillOpacity={stacked ? 0.25 : 0.12} isAnimationActive={false} />
          ) : (
            <Line key={item.key} dataKey={item.key} type="linear" stroke={colorOf(item.color)} strokeWidth={2} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
          )
        )}
      </Chart>
    </ChartContainer>
  )
}

/** Amounts side by side, for periods or groups. */
export function BarsChart(props: ChartProps) {
  const { label, data, x, series, formatX, formatValue, "data-testid": test = "bars-chart" } = props
  const { config, tooltip, legend } = useChart(props)
  return (
    <ChartContainer data-testid={test} config={config} className="aspect-auto h-64 w-full" role="figure" aria-label={label}>
      <BarChart accessibilityLayer data={data} barGap={2} maxBarSize={40}>
        <CartesianGrid vertical={false} />
        <XAxis dataKey={x} tickFormatter={formatX} {...axisX} />
        <YAxis tickFormatter={formatValue} {...axisY} />
        {tooltip}
        {legend}
        {series.map((item) => (
          <Bar key={item.key} dataKey={item.key} fill={colorOf(item.color)} radius={[4, 4, 0, 0]} isAnimationActive={false} />
        ))}
      </BarChart>
    </ChartContainer>
  )
}

export interface SharePart {
  id: string
  label: string
  value: number
  color: 1 | 2 | 3 | 4 | 5
}

/** Parts of one whole: a split bar with every number beside it. Reads faster than a pie. */
export function ShareChart({
  label,
  parts,
  formatValue = String,
  formatShare,
  className,
  "data-testid": test = "share-chart",
}: {
  label: string
  parts: SharePart[]
  formatValue?: (value: number) => string
  formatShare: (ratio: number) => string
  className?: string
} & TestIdProps) {
  const total = parts.reduce((sum, part) => sum + part.value, 0)
  return (
    <figure aria-label={label} data-testid={test} className={cn("m-0 grid gap-4", className)}>
      <div aria-hidden className="flex h-8 gap-0.5 overflow-hidden rounded-md">
        {parts
          .filter((part) => part.value > 0)
          .map((part) => (
            <div key={part.id} data-mark title={`${part.label}: ${formatValue(part.value)}`} className="min-w-1" style={{ flexGrow: part.value, flexBasis: 0, background: `var(--series-${part.color})` }} />
          ))}
      </div>
      <ul className="grid gap-2 text-sm">
        {parts.map((part) => (
          <li key={part.id} data-testid={testId(test, "part", part.id)} className="flex items-center gap-2">
            <span data-mark aria-hidden className="size-2.5 shrink-0 rounded-[2px]" style={{ background: `var(--series-${part.color})` }} />
            <span className="mr-auto min-w-0 truncate">{part.label}</span>
            <span className="tabular-nums">{formatValue(part.value)}</span>
            <span className="w-12 text-right text-muted-foreground tabular-nums">{formatShare(total > 0 ? part.value / total : 0)}</span>
          </li>
        ))}
      </ul>
    </figure>
  )
}

export interface ChartTableColumn {
  key: string
  label: string
  format?: (value: string | number) => string
}

export interface ChartCardProps extends TestIdProps {
  title: string
  description?: string
  /** Period or grouping controls. */
  action?: ReactNode
  /** The same numbers as a table, one click away. */
  table?: { columns: ChartTableColumn[]; rows: ChartRow[]; labels: { showTable: string; showChart: string; paging?: PaginationLabels } }
  /** A grey chart in place of the children. The title and the action stay. */
  loading?: boolean
  /** In place of the grey bars while loading: a HeatmapSkeleton, or a shape of your own. */
  skeleton?: ReactNode
  children: ReactNode
  className?: string
}

/** Longer tables get pages, when the labels have the words for them. */
const TABLE_ROWS = 10

export function ChartCard({ title, description, action, table, loading = false, skeleton = <ChartSkeleton />, children, className, "data-testid": test = "chart-card" }: ChartCardProps) {
  const [asTable, setAsTable] = useState(false)
  const [page, setPage] = useState(0)
  const paging = table && table.rows.length > TABLE_ROWS ? table.labels.paging : undefined
  const pages = Math.ceil((table?.rows.length ?? 0) / TABLE_ROWS)
  // A shorter period can leave the page behind the end.
  const shown = Math.min(page, pages - 1)
  const Icon = asTable ? ChartColumn : Table2
  const toggleLabel = asTable ? table?.labels.showChart : table?.labels.showTable
  return (
    <Card data-testid={test} aria-busy={loading || undefined} className={cn("h-full", className)}>
      {/* On a phone the controls get a row of their own, so the title and its hint do not need two columns. */}
      <CardHeader className="max-sm:has-data-[slot=card-action]:grid-cols-1 max-sm:has-data-[slot=card-description]:grid-rows-none">
        <CardTitle role="heading" aria-level={2}>
          {title}
        </CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
        {(action || table) && (
          <CardAction className="flex flex-wrap items-center justify-end gap-2 max-sm:col-span-full max-sm:col-start-1 max-sm:row-span-1 max-sm:row-start-3 max-sm:justify-self-start max-sm:pt-2">
            {action}
            {table && (
              <Button type="button" variant="ghost" size="icon" disabled={loading} data-testid={testId(test, "toggle-table")} aria-label={toggleLabel} title={toggleLabel} onClick={() => setAsTable(!asTable)}>
                <Icon aria-hidden />
              </Button>
            )}
          </CardAction>
        )}
      </CardHeader>
      <CardContent className="grid gap-4">
        {loading ? (
          skeleton
        ) : asTable && table ? (
          <div className="@container/table grid gap-3">
          <div data-slot="table-container" role="group" aria-label={title} tabIndex={0} className="relative w-full overflow-x-auto focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
            <table data-slot="table" aria-label={title} data-testid={testId(test, "table")} className="w-full caption-bottom text-sm">
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  {table.columns.map((column, index) => (
                    <TableHead key={column.key} className={index > 0 ? "text-right" : undefined}>
                      {column.label}
                    </TableHead>
                  ))}
                </TableRow>
              </TableHeader>
              <TableBody>
                {(paging ? table.rows.slice(shown * TABLE_ROWS, (shown + 1) * TABLE_ROWS) : table.rows).map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {table.columns.map((column, index) => (
                      <TableCell key={column.key} className={index > 0 ? "text-right tabular-nums" : "font-medium"}>
                        {column.format ? column.format(row[column.key]) : row[column.key]}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </table>
          </div>
          {paging && <Pagination data-testid={testId(test, "pagination")} page={shown} count={pages} onChange={setPage} labels={{ ...paging, pages: `${paging.pages}: ${title}` }} className="justify-self-end" />}
          </div>
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
