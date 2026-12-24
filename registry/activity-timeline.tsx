import { Circle, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import type { StatusTone } from "@/components/status-badge"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface Activity {
  id: string
  icon?: LucideIcon
  tone?: StatusTone
  /** Who did what: "Lê Quang Huy tạo đơn". */
  title: string
  time?: string
  /** A comment or a reason. */
  body?: ReactNode
}

const TONES: Record<StatusTone, string> = {
  neutral: "bg-neutral-soft text-neutral",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
}

/** What happened to a record, in order. */
export function ActivityTimeline({ label, items, className, "data-testid": test = "activity-timeline" }: { label: string; items: Activity[]; className?: string } & TestIdProps) {
  return (
    <ol aria-label={label} data-testid={test} className={cn("text-sm", className)}>
      {items.map(({ id, icon: Icon = Circle, tone = "neutral", title, time, body }) => (
        <li key={id} data-testid={testId(test, "item", id)} className="group relative flex gap-3 pb-5 last:pb-0">
          <span aria-hidden className="absolute top-8 bottom-1 left-3.5 w-px -translate-x-1/2 bg-border group-last:hidden" />
          <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full", TONES[tone])}>
            <Icon className="size-3.5" />
          </span>
          <div className="grid min-w-0 flex-1 gap-0.5 pt-1">
            <p className="font-medium">{title}</p>
            {time && <p className="text-muted-foreground tabular-nums">{time}</p>}
            {body && <div className="mt-1 break-words whitespace-pre-line">{body}</div>}
          </div>
        </li>
      ))}
    </ol>
  )
}
