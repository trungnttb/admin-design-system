import type { LucideIcon } from "lucide-react"
import { useId, type ReactNode, type Ref } from "react"

import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface Choice<Value extends string> {
  value: Value
  label: string
  /** What this choice means, in one line. */
  description?: ReactNode
  icon?: LucideIcon
  disabled?: boolean
}

export interface ChoiceCardsProps<Value extends string> extends TestIdProps {
  /** The question, for screen readers. The same words as the field's label. */
  label: string
  options: Choice<Value>[]
  /** Empty while nothing is chosen. */
  value: Value | ""
  onChange: (value: Value) => void
  /** Side by side from 640px on. */
  columns?: 1 | 2 | 3
  id?: string
  name?: string
  onBlur?: () => void
  ref?: Ref<HTMLInputElement>
  disabled?: boolean
  "aria-invalid"?: boolean
  "aria-required"?: boolean
  "aria-describedby"?: string
  className?: string
}

/** One choice out of two to six that need a line of explanation each. Takes what FormField gives. */
export function ChoiceCards<Value extends string>({
  label,
  options,
  value,
  onChange,
  columns = 2,
  id,
  name,
  onBlur,
  ref,
  disabled = false,
  "aria-invalid": invalid,
  "aria-required": required,
  "aria-describedby": describedBy,
  className,
  "data-testid": test = "choice-cards",
}: ChoiceCardsProps<Value>) {
  const own = useId()
  // The field's label and its focus on an error go to one input: the chosen one, or else the first.
  const main = Math.max(0, options.findIndex((option) => option.value === value))
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-invalid={invalid}
      aria-required={required}
      aria-describedby={describedBy}
      data-testid={test}
      className={cn("grid gap-3", columns === 2 && "sm:grid-cols-2", columns === 3 && "sm:grid-cols-3", className)}
    >
      {options.map(({ icon: Icon, ...option }, index) => (
        <label
          key={option.value}
          className={cn(
            "relative flex cursor-pointer items-start gap-3 rounded-lg border border-(--field) bg-card p-3 text-sm text-card-foreground hover:border-ring has-checked:border-primary has-checked:shadow-[inset_0_0_0_1px_var(--primary)] has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-disabled:cursor-not-allowed has-disabled:opacity-50",
            invalid && "border-destructive"
          )}
        >
          <input
            type="radio"
            ref={index === main ? ref : undefined}
            id={index === main && id ? id : `${own}-${index}`}
            name={name ?? own}
            value={option.value}
            data-testid={testId(test, "option", option.value)}
            aria-labelledby={`${own}-${index}-label`}
            aria-describedby={option.description ? `${own}-${index}-description` : undefined}
            checked={option.value === value}
            disabled={disabled || option.disabled}
            className="mt-0.5 size-4 shrink-0 accent-primary outline-none"
            onChange={() => onChange(option.value)}
            onBlur={onBlur}
          />
          <span className="grid min-w-0 flex-1 gap-0.5">
            <span id={`${own}-${index}-label`} className="font-medium">
              {option.label}
            </span>
            {option.description && (
              <span id={`${own}-${index}-description`} className="text-muted-foreground">
                {option.description}
              </span>
            )}
          </span>
          {Icon && <Icon aria-hidden className="size-5 shrink-0 text-muted-foreground" />}
        </label>
      ))}
    </div>
  )
}
