import { ArrowUpRight, TrendingDown, TrendingUp, type LucideIcon } from "lucide-react"

import { StatValueSkeleton } from "@/components/skeletons"
import { Sparkline } from "@/components/sparkline"
import type { RenderLink } from "@/lib/link"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export type { RenderLink } from "@/lib/link"

export interface StatChange {
  /** With its sign: "+12,5%". */
  value: string
  direction: "up" | "down"
  /** Whether the change is welcome, which the direction alone does not say: rising costs are not. */
  tone: "good" | "bad" | "neutral"
}

export interface StatCardProps extends TestIdProps {
  icon: LucideIcon
  label: string
  value: string
  hint?: string
  /** The number's recent past, oldest first. */
  trend?: number[]
  /** Against the period before. Say which one in the hint. */
  change?: StatChange
  /** Where the number is explained: normally the list behind it, already filtered. Needs renderLink. */
  href?: string
  renderLink?: RenderLink
  /** Fills the card with the main colour. For the one number the page is about. */
  emphasis?: boolean
  /** Grey shapes in place of the value and what is under it. The label stays. */
  loading?: boolean
  className?: string
}

export function StatCard({ icon: Icon, label, value, hint, trend, change, href, renderLink, emphasis = false, loading = false, className, "data-testid": test = "stat-card" }: StatCardProps) {
  const frame = cn("group relative flex gap-3 rounded-xl border bg-card p-4 text-card-foreground", emphasis && "border-primary bg-primary text-primary-foreground", className)
  const quiet = emphasis ? "text-primary-foreground" : "text-muted-foreground"
  const Direction = change?.direction === "down" ? TrendingDown : TrendingUp
  const content = (
      <>
        <Icon aria-hidden className={cn("mt-0.5 size-5 shrink-0", emphasis ? "text-primary-foreground" : "text-primary")} />
        <div className="@container grid min-w-0 flex-1 content-start gap-0.5">
          <span className={cn("text-sm", quiet, href && "pr-6")}>{label}</span>
          {loading ? <StatValueSkeleton data-testid={testId(test, "loading")} /> : <>
          <span className="flex flex-wrap items-center gap-x-2">
            <span data-testid={testId(test, "value")} className="min-w-0 text-base font-semibold tracking-tight wrap-anywhere tabular-nums @min-[11rem]:text-xl">{value}</span>
            {change && (
              <span
                data-testid={testId(test, "change")}
                className={cn(
                  "inline-flex items-center gap-1 rounded-md px-1.5 text-[0.8125rem]/5 font-medium tabular-nums",
                  { good: "bg-success-soft text-success", bad: "bg-danger-soft text-danger", neutral: "bg-neutral-soft text-neutral" }[change.tone]
                )}
              >
                <Direction aria-hidden className="size-3.5" />
                {change.value}
              </span>
            )}
          </span>
          {hint && <span className={cn("text-sm", quiet)}>{hint}</span>}
          {trend && <Sparkline values={trend} className={cn("mt-2 h-6 w-full max-w-40", emphasis && "[--chart-1:var(--primary-foreground)]")} />}
          </>}
        </div>
        {href && <ArrowUpRight aria-hidden className={cn("absolute top-4 right-4 size-4", quiet, !emphasis && "group-hover:text-foreground")} />}
      </>
  )
  if (!href || !renderLink) return <div data-testid={test} aria-busy={loading || undefined} className={frame}>{content}</div>
  return renderLink({ href, "data-testid": test, className: cn(frame, "transition-colors hover:border-ring"), children: content })
}
