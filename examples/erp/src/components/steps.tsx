import { Check, X } from "lucide-react"

import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export type StepState = "done" | "current" | "failed" | "todo"

export interface Step {
  id: string
  label: string
  /** Who and when, or what is needed. */
  description?: string
  state: StepState
}

/** How far something has come through a fixed order. Side by side where there is room, else stacked. */
export function Steps({ label, steps, labels, className, "data-testid": test = "steps" }: { label: string; steps: Step[]; labels: Record<StepState, string>; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("@container", className)}>
      <ol aria-label={label} className="flex flex-col @xl:flex-row">
        {steps.map((step, index) => {
          const last = index === steps.length - 1
          return (
            <li key={step.id} data-testid={testId(test, "step", step.id)} data-state={step.state} aria-current={step.state === "current" ? "step" : undefined} className="relative flex flex-1 gap-3 pb-5 last:pb-0 @xl:flex-col @xl:gap-2 @xl:pr-4 @xl:pb-0">
              {!last && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute top-7 bottom-1 left-3 w-0.5 -translate-x-1/2 @xl:top-3 @xl:right-1 @xl:bottom-auto @xl:left-8 @xl:h-0.5 @xl:w-auto @xl:translate-x-0 @xl:-translate-y-1/2",
                    step.state === "done" ? "bg-primary" : "bg-border"
                  )}
                />
              )}
              <span
                aria-hidden
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-full border-2 text-xs font-semibold tabular-nums transition-colors duration-150 motion-reduce:transition-none [&>svg]:size-3.5",
                  step.state === "done" && "border-primary bg-primary text-primary-foreground",
                  step.state === "current" && "border-primary text-foreground",
                  step.state === "failed" && "border-danger bg-danger-soft text-danger",
                  step.state === "todo" && "text-muted-foreground"
                )}
              >
                {step.state === "done" ? <Check strokeWidth={3} /> : step.state === "failed" ? <X strokeWidth={3} /> : index + 1}
              </span>
              <span className="grid min-w-0 content-start gap-0.5 text-sm">
                <span className={cn("font-medium", step.state === "todo" && "text-muted-foreground", step.state === "failed" && "text-danger")}>
                  {step.label}
                  <span className="sr-only">, {labels[step.state]}</span>
                </span>
                {step.description && <span className="text-muted-foreground">{step.description}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
