import { ChevronLeft, ChevronRight } from "lucide-react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface PeriodStepperProps extends TestIdProps {
  /** The period in view: "Tháng 12 năm 2026", "22/12 – 28/12/2026". */
  text: string
  /** Leave out when there is nothing earlier. */
  onPrevious?: () => void
  /** Leave out when there is nothing later. */
  onNext?: () => void
  /** Back to the current period. Leave out while it is in view. */
  onToday?: () => void
  /** Say the unit: "Tháng trước", not "Trước". `name` names the group. */
  labels: { name: string; previous: string; next: string; today: string }
  className?: string
}

/** Moves a page one week, month or year at a time. The caller holds the period, so it can live in the URL. */
export function PeriodStepper({ text, onPrevious, onNext, onToday, labels, className, "data-testid": test = "period-stepper" }: PeriodStepperProps) {
  const step = (name: "previous" | "next", onClick?: () => void) => {
    const Icon = name === "previous" ? ChevronLeft : ChevronRight
    return (
      // Not `disabled`: pressing it up to the last period would drop the keyboard focus.
      <Button type="button" variant="outline" size="icon" data-testid={testId(test, name)} aria-label={labels[name]} title={labels[name]} aria-disabled={!onClick || undefined} className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50" onClick={onClick}>
        <Icon aria-hidden />
      </Button>
    )
  }
  return (
    <div role="group" aria-label={labels.name} data-testid={test} className={cn("flex flex-wrap items-center gap-2", className)}>
      {step("previous", onPrevious)}
      <span aria-live="polite" data-testid={testId(test, "text")} className="min-w-32 text-center font-medium tabular-nums">
        {text}
      </span>
      {step("next", onNext)}
      <Button type="button" variant="outline" data-testid={testId(test, "today")} aria-disabled={!onToday || undefined} className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50" onClick={onToday}>
        {labels.today}
      </Button>
    </div>
  )
}
