import type { LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import type { TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export type StatusTone = "neutral" | "success" | "warning" | "danger"

const TONES: Record<StatusTone, string> = {
  neutral: "bg-neutral-soft text-neutral",
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
}

/** The icon and the text are required: colour alone never carries the status. */
export function StatusBadge({ tone, icon: Icon, children, className, "data-testid": test = "status-badge" }: { tone: StatusTone; icon: LucideIcon; children: ReactNode; className?: string } & TestIdProps) {
  return (
    <span
      data-slot="status-badge"
      data-testid={test}
      data-tone={tone}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[0.8125rem] font-medium whitespace-nowrap",
        TONES[tone],
        className
      )}
    >
      <Icon aria-hidden className="size-3.5 shrink-0" />
      {children}
    </span>
  )
}
