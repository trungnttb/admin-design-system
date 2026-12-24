import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface SplitViewProps extends TestIdProps {
  /** Folders or channels, at the far left. Shown when there is room for three columns. */
  nav?: ReactNode
  /** What can be opened. */
  list: ReactNode
  /** What is open. */
  children: ReactNode
  /** Where there is room for one column: whether it is the open item rather than the list. */
  open: boolean
  onBack: () => void
  labels: { back: string }
  className?: string
}

/** A list and the open item side by side, each scrolling on its own: mail, conversations, tickets. Fills the window's height. */
export function SplitView({ nav, list, children, open, onBack, labels, className, "data-testid": test = "split-view" }: SplitViewProps) {
  return (
    <div data-testid={test} className={cn("@container flex h-[calc(100dvh-10rem)] min-h-112 min-w-0 flex-col", className)}>
      <div
        className={cn(
          "grid min-h-0 flex-1 overflow-hidden rounded-xl border bg-card text-card-foreground @3xl:grid-cols-[20rem_minmax(0,1fr)]",
          nav && "@5xl:grid-cols-[13rem_20rem_minmax(0,1fr)]"
        )}
      >
        {nav && <div data-testid={testId(test, "nav")} className="hidden min-h-0 overflow-y-auto border-r p-2 @5xl:block">{nav}</div>}
        <div data-testid={testId(test, "list")} className={cn("min-h-0 min-w-0 flex-col @3xl:flex @3xl:border-r", open ? "hidden" : "flex")}>{list}</div>
        <div data-testid={testId(test, "content")} className={cn("min-h-0 min-w-0 flex-col @3xl:flex", open ? "flex" : "hidden")}>
          <div className="border-b p-1 @3xl:hidden">
            <Button type="button" variant="ghost" data-testid={testId(test, "back")} onClick={onBack}>
              <ArrowLeft aria-hidden data-icon="inline-start" />
              {labels.back}
            </Button>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}

export interface SplitItemProps extends TestIdProps {
  active: boolean
  onSelect: () => void
  leading?: ReactNode
  title: string
  time?: string
  /** What comes first in the item: a subject or the last message. */
  children?: ReactNode
  unread?: string
  className?: string
}

/** One row of the list. */
export function SplitItem({ active, onSelect, leading, title, time, children, unread, className, "data-testid": test = "split-item" }: SplitItemProps) {
  return (
    <li>
      <button
        type="button"
        data-testid={test}
        aria-current={active || undefined}
        onClick={onSelect}
        className={cn("flex w-full items-start gap-3 rounded-lg p-3 text-left text-sm hover:bg-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring aria-[current]:bg-muted", className)}
      >
        {leading}
        <span className="grid min-w-0 flex-1 gap-0.5">
          <span className="flex items-baseline gap-2">
            <span className={cn("truncate", unread ? "font-semibold" : "font-medium")}>{title}</span>
            {unread && (
              <span data-mark className="size-2 shrink-0 rounded-full bg-primary">
                <span className="sr-only">{unread}</span>
              </span>
            )}
            {time && <span className="ml-auto shrink-0 text-xs text-muted-foreground tabular-nums">{time}</span>}
          </span>
          {children}
        </span>
      </button>
    </li>
  )
}
