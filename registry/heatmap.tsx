import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface HeatmapProps extends TestIdProps {
  label: string
  /** Names of the rows, such as weekdays. */
  rows: string[]
  /** Names of the columns, such as hours. */
  columns: string[]
  /** values[row][column]. One that is missing counts as 0. */
  values: number[][]
  formatValue: (value: number) => string
  labels: { less: string; more: string }
  className?: string
}

const STEPS = [6, 25, 45, 70, 100]
const shade = (step: number) => `color-mix(in oklab, var(--chart-1) ${STEPS[step]}%, var(--card))`

/** Where the busy spots are in a grid. One colour, five steps, and each cell's number on hover. */
export function Heatmap({ label, rows, columns, values, formatValue, labels, className, "data-testid": test = "heatmap" }: HeatmapProps) {
  const max = Math.max(...values.flat(), 0)
  const stepOf = (value: number) => (value <= 0 ? 0 : Math.max(1, Math.ceil((value / max) * (STEPS.length - 1))))
  return (
    <div data-testid={test} className={cn("grid gap-3", className)}>
      <div role="region" aria-label={label} tabIndex={0} className="relative overflow-x-auto focus-visible:outline-2 focus-visible:outline-ring">
        <table aria-label={label} className="w-full min-w-md table-fixed border-separate border-spacing-0.5 text-xs">
          <thead>
            <tr>
              <td className="w-12" />
              {columns.map((column) => (
                <th key={column} scope="col" className="pb-1 text-center font-normal text-muted-foreground">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={row}>
                <th scope="row" className="pr-2 text-left font-normal text-muted-foreground">
                  {row}
                </th>
                {columns.map((column, columnIndex) => {
                  const value = values[rowIndex]?.[columnIndex] ?? 0
                  return (
                    <td key={column} data-mark data-testid={testId(test, "cell", rowIndex, columnIndex)} title={`${row}, ${column}: ${formatValue(value)}`} className="h-7 rounded-sm" style={{ background: shade(stepOf(value)) }}>
                      <span className="sr-only">{formatValue(value)}</span>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div aria-hidden className="flex items-center justify-end gap-1 text-xs text-muted-foreground">
        {labels.less}
        {STEPS.map((_, step) => (
          <span key={step} data-mark className="size-3 rounded-[3px]" style={{ background: shade(step) }} />
        ))}
        {labels.more}
      </div>
    </div>
  )
}
