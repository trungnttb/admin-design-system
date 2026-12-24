import { useId, type ComponentProps } from "react"

import { Textarea } from "@/components/ui/textarea"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface TextareaInputProps extends Omit<ComponentProps<"textarea">, "value" | "onChange" | "maxLength">, TestIdProps {
  value: string
  onChange: (value: string) => void
  /** Shows how many characters are used. Longer text is not cut off: the form's schema refuses it. */
  limit?: number
  /** "120 / 500". Needed with limit. */
  labels?: { count: (used: number, limit: number) => string }
}

/** Text of several lines. It grows with what is typed. */
export function TextareaInput({ value, onChange, limit, labels, className, "aria-describedby": describedBy, "data-testid": test = "textarea", ...props }: TextareaInputProps) {
  const id = useId()
  const over = limit !== undefined && value.length > limit
  return (
    <div className="grid gap-1">
      <Textarea {...props} data-testid={test} aria-describedby={[describedBy, limit !== undefined && id].filter(Boolean).join(" ") || undefined} className={className} value={value} onChange={(event) => onChange(event.target.value)} />
      {limit !== undefined && (
        <p id={id} data-testid={testId(test, "count")} className={cn("text-right text-xs text-muted-foreground tabular-nums", over && "font-medium text-danger")}>
          {labels?.count(value.length, limit)}
        </p>
      )}
    </div>
  )
}
