import { Pencil } from "lucide-react"
import { useId, useRef, useState } from "react"

import { Input } from "@/components/ui/input"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface InlineEditProps extends TestIdProps {
  /** The value as the user reads and types it. */
  value: string
  /** Saves it. Throw to keep the field open and show labels.failed. */
  onSave: (value: string) => Promise<void> | void
  /** A message when the text cannot be saved, else null. */
  validate?: (value: string) => string | null
  align?: "left" | "right"
  labels: { edit: string; failed: string }
  className?: string
}

/** Changes one value where it stands. Enter or leaving saves, Escape takes it back. For more than one value use a form. */
export function InlineEdit({ value, onSave, validate, align = "left", labels, className, "data-testid": test = "inline-edit" }: InlineEditProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const button = useRef<HTMLButtonElement>(null)
  const closing = useRef(false)
  const id = useId()

  function close(refocus: boolean) {
    closing.current = true
    setDraft(null)
    setError(null)
    if (refocus) requestAnimationFrame(() => button.current?.focus())
  }

  async function save(refocus: boolean) {
    if (draft === null || saving || closing.current) return
    const next = draft.trim()
    if (next === value) return close(refocus)
    const problem = validate?.(next) ?? null
    if (problem) return setError(problem)
    setSaving(true)
    try {
      await onSave(next)
      close(refocus)
    } catch {
      setError(labels.failed)
    } finally {
      setSaving(false)
    }
  }

  if (draft === null) {
    return (
      <button
        ref={button}
        type="button"
        data-testid={test}
        aria-label={`${labels.edit}: ${value}`}
        className={cn(
          "group inline-flex h-8 max-w-full items-center gap-1.5 rounded-md px-2 hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring",
          align === "right" ? "-mr-2 flex-row-reverse tabular-nums" : "-ml-2",
          className
        )}
        onClick={() => {
          closing.current = false
          setDraft(value)
        }}
      >
        <span className="truncate">{value}</span>
        <Pencil aria-hidden className="size-3.5 shrink-0 text-muted-foreground opacity-60 group-hover:opacity-100" />
      </button>
    )
  }

  return (
    <span data-owns-escape className={cn("relative inline-block w-full min-w-24", className)}>
      <Input
        autoFocus
        data-testid={testId(test, "input")}
        aria-label={labels.edit}
        aria-invalid={error !== null}
        aria-describedby={error ? id : undefined}
        aria-busy={saving}
        readOnly={saving}
        className={align === "right" ? "text-right tabular-nums" : undefined}
        value={draft}
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setDraft(event.target.value)
          setError(null)
        }}
        onBlur={() => void save(false)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            void save(true)
          }
          if (event.key === "Escape") {
            event.stopPropagation()
            close(true)
          }
        }}
      />
      {error && (
        <span id={id} role="alert" data-testid={testId(test, "error")} className="absolute top-full left-0 z-10 mt-1 w-max max-w-60 rounded-md border bg-popover px-2 py-1 text-left text-sm whitespace-normal text-danger shadow-md">
          {error}
        </span>
      )}
    </span>
  )
}
