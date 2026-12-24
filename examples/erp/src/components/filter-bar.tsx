import { X } from "lucide-react"
import { useRef, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ActiveFilter {
  id: string
  /** Name and value: "Bộ phận: Kho vận". */
  label: string
  onRemove: () => void
}

export interface FilterBarProps extends TestIdProps {
  /** Search first, then the filters people use most. */
  children: ReactNode
  /** At the right: export and other actions on the whole list. */
  actions?: ReactNode
  active: ActiveFilter[]
  onClear: () => void
  labels: { clear: string; remove: (label: string) => string }
  className?: string
}

/** One row of filters above a list, and under it what is being filtered. Keep the values in the URL. */
export function FilterBar({ children, actions, active, onClear, labels, className, "data-testid": test = "filter-bar" }: FilterBarProps) {
  const bar = useRef<HTMLDivElement>(null)
  /** The pressed button goes away: the one after it gets the keyboard focus, or the bar when none is left. */
  const moveOn = (button: HTMLElement) => {
    const buttons = active.length > 1 ? [...(button.closest("[data-active-filters]")?.querySelectorAll("button") ?? [])] : []
    const next = buttons[buttons.indexOf(button as HTMLButtonElement) + 1] ?? bar.current
    next?.focus()
  }
  return (
    <div ref={bar} tabIndex={-1} data-testid={test} className={cn("grid min-w-0 grid-cols-1 gap-2 outline-none", className)}>
      <div className="flex flex-wrap items-center gap-2">
        {children}
        {actions && <div className="flex flex-wrap gap-2 sm:ml-auto">{actions}</div>}
      </div>
      {active.length > 0 && (
        <div data-active-filters className="flex flex-wrap items-center gap-1.5">
          {active.map((filter) => (
            <span key={filter.id} data-testid={testId(test, "active", filter.id)} className="inline-flex h-7 items-center gap-1 rounded-md bg-secondary pr-0.5 pl-2.5 text-sm text-secondary-foreground">
              {filter.label}
              <button
                type="button"
                data-testid={testId(test, "remove", filter.id)}
                aria-label={labels.remove(filter.label)}
                className="grid size-6 place-items-center rounded-sm hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-ring"
                onClick={(event) => {
                  moveOn(event.currentTarget)
                  filter.onRemove()
                }}
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </span>
          ))}
          <Button type="button" variant="ghost" size="sm" data-testid={testId(test, "clear")} onClick={() => {
            bar.current?.focus()
            onClear()
          }}>
            {labels.clear}
          </Button>
        </div>
      )}
    </div>
  )
}
