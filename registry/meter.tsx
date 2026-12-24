
import { barWidth } from "@/lib/bar-width"
import type { RenderLink } from "@/lib/link"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export type MeterTone = "neutral" | "success" | "warning" | "danger"
const BARS: Record<MeterTone, string> = { neutral: "bg-chart-1", success: "bg-success", warning: "bg-warning", danger: "bg-danger" }

export interface MeterProps extends TestIdProps {
  label: string
  value: number
  max: number
  /** The amount in words, shown at the right and read out: "18 / 24 chỗ". */
  text: string
  tone?: MeterTone
  /** Keeps the label for screen readers only, for a cell whose column already says it. */
  hideLabel?: boolean
  className?: string
}

/** How much of a fixed amount is used: seats, budget, stock. For work that is still running use a progress bar. */
export function Meter({ label, value, max, text, tone = "neutral", hideLabel = false, className, "data-testid": test = "meter" }: MeterProps) {
  return (
    <div data-testid={test} className={cn("grid gap-1.5 text-sm", className)}>
      <div aria-hidden className="flex items-baseline justify-between gap-3">
        {!hideLabel && <span className="min-w-0">{label}</span>}
        <span data-testid={testId(test, "text")} className="font-medium tabular-nums">{text}</span>
      </div>
      <div role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={Math.min(max, Math.max(0, value))} aria-valuetext={text} className="h-2 overflow-hidden rounded-full bg-muted">
        <div data-mark className={cn("h-full rounded-full", BARS[tone])} style={{ width: barWidth(value, max) }} />
      </div>
    </div>
  )
}

export interface RankedItem {
  id: string
  label: string
  value: number
  /** The value in words: "186.400.000 VND". */
  text: string
  hint?: string
  /** The list behind the number. Needs renderLink. */
  href?: string
}

export interface RankedBarsProps extends TestIdProps {
  label: string
  /** Largest first. The longest bar is the largest value. */
  items: RankedItem[]
  renderLink?: RenderLink
  className?: string
}

/** Compares up to about ten things by one number, with the exact number beside each. */
export function RankedBars({ label, items, renderLink, className, "data-testid": test = "ranked-bars" }: RankedBarsProps) {
  const largest = Math.max(0, ...items.map((item) => item.value))
  return (
    <ol aria-label={label} data-testid={test} className={cn("grid gap-3 text-sm", className)}>
      {items.map((item) => (
        <li key={item.id} data-testid={testId(test, "item", item.id)} className="grid gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0">
              {item.href && renderLink
                ? renderLink({ href: item.href, className: "underline-offset-4 hover:underline", children: item.label, "data-testid": testId(test, "link", item.id) })
                : item.label}
              {item.hint && <span className="text-muted-foreground"> {item.hint}</span>}
            </span>
            <span className="shrink-0 font-medium tabular-nums">{item.text}</span>
          </div>
          <div aria-hidden className="h-2 overflow-hidden rounded-full bg-muted">
            <div data-mark className="h-full rounded-full bg-chart-1" style={{ width: barWidth(item.value, largest) }} />
          </div>
        </li>
      ))}
    </ol>
  )
}
