import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

const ENTER = "animate-in fade-in-0 slide-in-from-bottom-1 duration-150"

export interface SelectionBarProps extends TestIdProps {
  /** How many rows are selected. From 1 on, the bar shows the actions. */
  count: number
  /** Empties the selection. */
  onClear: () => void
  /** Shown while nothing is selected, such as the filter tabs. Without it the bar says that nothing is selected. */
  idle?: ReactNode
  /** The buttons that act on the selected rows, the main one last. */
  children: ReactNode
  labels: { selected: (count: number) => string; clear: string; /** Shown while nothing is selected. With `idle` only a screen reader gets it, when the selection is emptied. */ none?: string }
  className?: string
}

/** What can be done with the selected rows. Goes in the `toolbar` of a DataTable and stays there without a selection, so the table never moves. */
export function SelectionBar({ count, onClear, idle, children, labels, className, "data-testid": test = "selection-bar" }: SelectionBarProps) {
  const active = count > 0
  return (
    <div data-testid={test} className={cn("flex min-w-0 flex-1 flex-wrap items-center gap-2", className)}>
      {/* One element for every state: a screen reader only reads out changes in an element that was already there. */}
      <p role="status" data-testid={testId(test, "status")} className={active ? cn("mr-auto text-sm font-medium", ENTER) : idle ? "sr-only" : "text-sm text-muted-foreground"}>
        {active ? labels.selected(count) : labels.none}
      </p>
      {active ? (
        <div className={cn("flex flex-wrap items-center gap-2", ENTER)}>
          <Button type="button" variant="ghost" data-testid={testId(test, "clear")} onClick={onClear}>
            {labels.clear}
          </Button>
          {children}
        </div>
      ) : (
        idle
      )}
    </div>
  )
}
