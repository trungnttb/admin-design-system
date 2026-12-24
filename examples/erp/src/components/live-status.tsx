import { RotateCw } from "lucide-react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface LiveStatusProps extends TestIdProps {
  /** How fresh the figures are, in words: "Số liệu lúc 19:26". */
  label: string
  /** `ok`: up to date. `stale`: older than it should be. `failed`: the last try did not get through. */
  state?: "ok" | "stale" | "failed"
  /** Shows a button that loads the figures again. */
  onRefresh?: () => void
  refreshing?: boolean
  /** Needed with onRefresh. */
  labels?: { refresh: string }
  className?: string
}

/** Says when the figures on the page were taken. The words carry the state, the dot only repeats it. */
export function LiveStatus({ label, state = "ok", onRefresh, refreshing = false, labels, className, "data-testid": test = "live-status" }: LiveStatusProps) {
  return (
    <div data-testid={test} data-state={state} className={cn("inline-flex min-h-8 items-center gap-2 rounded-full border bg-card pl-3 text-sm text-card-foreground", onRefresh ? "pr-0.5" : "pr-3", className)}>
      <span aria-hidden data-mark className={cn("size-2 shrink-0 rounded-full", { ok: "bg-success", stale: "bg-warning", failed: "bg-danger" }[state])} />
      <span role="status" data-testid={testId(test, "label")} className="tabular-nums">
        {label}
      </span>
      {onRefresh && (
        // Not `disabled`: that would drop the keyboard focus while it loads.
        <Button type="button" variant="ghost" size="icon-sm" data-testid={testId(test, "refresh")} className="rounded-full aria-disabled:cursor-not-allowed aria-disabled:opacity-50" aria-label={labels?.refresh} title={labels?.refresh} aria-disabled={refreshing || undefined} onClick={() => !refreshing && onRefresh()}>
          <RotateCw aria-hidden className={cn(refreshing && "animate-spin motion-reduce:animate-none")} />
        </Button>
      )}
    </div>
  )
}
