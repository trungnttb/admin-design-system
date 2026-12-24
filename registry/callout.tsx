import { CircleCheck, CircleX, Info, TriangleAlert, X } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export type CalloutTone = "info" | "success" | "warning" | "danger"

const TONES = {
  info: { icon: Info, box: "border-neutral/30 bg-neutral-soft", ink: "text-neutral" },
  success: { icon: CircleCheck, box: "border-success/30 bg-success-soft", ink: "text-success" },
  warning: { icon: TriangleAlert, box: "border-warning/30 bg-warning-soft", ink: "text-warning" },
  danger: { icon: CircleX, box: "border-danger/30 bg-danger-soft", ink: "text-danger" },
}

export interface CalloutProps extends TestIdProps {
  tone?: CalloutTone
  title: string
  /** What it means and what to do about it. */
  children?: ReactNode
  /** One button or link, beside the text. */
  action?: ReactNode
  /** Shows a close button. The caller remembers that it was closed. */
  onDismiss?: () => void
  /** Needed with onDismiss. */
  labels?: { close: string }
  /** Read out as soon as it appears. For one that comes up after something the person did, not for one that is there from the start. */
  announce?: boolean
  className?: string
}

/** A notice inside the page that stays until its reason is gone. For the result of an action use a toast. */
export function Callout({ tone = "info", title, children, action, onDismiss, labels, announce = false, className, "data-testid": test = "callout" }: CalloutProps) {
  const { icon: Icon, box, ink } = TONES[tone]
  return (
    <div
      data-testid={test}
      data-tone={tone}
      role={announce ? (tone === "danger" ? "alert" : "status") : undefined}
      className={cn("flex items-start gap-3 rounded-xl border px-4 py-3 text-sm text-foreground", box, className)}
    >
      <Icon aria-hidden className={cn("mt-0.5 size-4 shrink-0", ink)} />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-4 gap-y-2">
        <div className="grid min-w-0 flex-1 basis-56 gap-0.5">
          <p data-testid={testId(test, "title")} className={cn("font-medium", ink)}>{title}</p>
          {children && <div>{children}</div>}
        </div>
        {action && <div data-testid={testId(test, "action")} className="flex shrink-0 flex-wrap gap-2">{action}</div>}
      </div>
      {onDismiss && (
        <Button type="button" variant="ghost" size="icon-sm" data-testid={testId(test, "close")} className="-my-1 -mr-2" aria-label={labels?.close} title={labels?.close} onClick={onDismiss}>
          <X aria-hidden />
        </Button>
      )}
    </div>
  )
}
