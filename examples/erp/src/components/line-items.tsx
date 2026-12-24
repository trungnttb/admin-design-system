import { Plus, Trash2 } from "lucide-react"
import { useEffect, useRef, type ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface LineItemsProps extends TestIdProps {
  label: string
  /** One id per line, in order: `fields.map((field) => field.id)` with useFieldArray. */
  ids: string[]
  /** The fields of a line. Each one has a label of its own. */
  renderLine: (index: number) => ReactNode
  /** The amount of a line, already formatted. */
  lineTotal?: (index: number) => string
  /** Under all lines: the sum. */
  total?: ReactNode
  onAdd: () => void
  onRemove: (index: number) => void
  /** Lines that must stay. */
  min?: number
  /** No more can be added from here on. */
  max?: number
  labels: {
    add: string
    /** Counted from 1. */
    remove: (line: number) => string
    /** The name of a line, counted from 1. */
    line: (line: number) => string
    /** Before a line's amount. Needed with lineTotal. */
    lineTotal?: string
  }
  /** The columns of the fields: "sm:grid-cols-[minmax(0,1fr)_6rem_12rem]". */
  lineClassName?: string
  className?: string
}

/** Lines that are filled in within a form: the goods of an order, the shifts of a week. The form holds the values. */
export function LineItems({ label, ids, renderLine, lineTotal, total, onAdd, onRemove, min = 1, max = Infinity, labels, lineClassName, className, "data-testid": test = "line-items" }: LineItemsProps) {
  const list = useRef<HTMLOListElement>(null)
  const add = useRef<HTMLButtonElement>(null)
  const next = useRef<"added" | number | null>(null)

  // The button that was pressed may be gone with its line, so the focus goes to the line that took its place.
  useEffect(() => {
    if (next.current === null) return
    const lines = list.current?.children
    if (next.current === "added") lines?.[ids.length - 1]?.querySelector<HTMLElement>("input, textarea, [role=combobox]")?.focus()
    else (lines?.[Math.min(next.current, ids.length - 1)]?.querySelector<HTMLElement>("[data-remove]:not(:disabled)") ?? add.current)?.focus()
    next.current = null
  }, [ids.length])

  return (
    <div data-testid={test} className={cn("grid gap-4", className)}>
      <ol ref={list} aria-label={label} className="grid gap-4">
        {ids.map((id, index) => (
          <li key={id} aria-label={labels.line(index + 1)} data-testid={testId(test, "line", index)} className="grid gap-4 rounded-xl border p-4">
            <div className={cn("grid items-start gap-x-3 gap-y-4", lineClassName)}>{renderLine(index)}</div>
            <div className="flex items-center justify-between gap-3 text-sm">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                data-remove
                data-testid={testId(test, "remove", index)}
                aria-label={labels.remove(index + 1)}
                title={labels.remove(index + 1)}
                disabled={ids.length <= min}
                onClick={() => {
                  next.current = index
                  onRemove(index)
                }}
              >
                <Trash2 aria-hidden />
              </Button>
              {lineTotal && (
                <span className="text-muted-foreground">
                  {labels.lineTotal}{" "}
                  <span data-testid={testId(test, "line-total", index)} className="font-medium text-foreground tabular-nums">
                    {lineTotal(index)}
                  </span>
                </span>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          ref={add}
          type="button"
          variant="outline"
          data-testid={testId(test, "add")}
          disabled={ids.length >= max}
          onClick={() => {
            next.current = "added"
            onAdd()
          }}
        >
          <Plus aria-hidden data-icon="inline-start" />
          {labels.add}
        </Button>
        {total && <div data-testid={testId(test, "total")} className="text-lg font-semibold tabular-nums">{total}</div>}
      </div>
    </div>
  )
}
