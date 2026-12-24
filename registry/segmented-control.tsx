import type { LucideIcon } from "lucide-react"

import type { StatusTone } from "@/components/status-badge"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface Segment<Value extends string> {
  value: Value
  label: string
  /** How many records this choice would show. */
  count?: number
  icon?: LucideIcon
  /** The colour while it is chosen, for a choice that is itself a status: present, late, absent. */
  tone?: StatusTone
  disabled?: boolean
}

const TONES: Record<StatusTone, string> = {
  neutral: "data-[state=on]:bg-neutral-soft data-[state=on]:text-neutral",
  success: "data-[state=on]:bg-success-soft data-[state=on]:text-success",
  warning: "data-[state=on]:bg-warning-soft data-[state=on]:text-warning",
  danger: "data-[state=on]:bg-danger-soft data-[state=on]:text-danger",
}

export interface SegmentedControlProps<Value extends string> extends TestIdProps {
  /** What is being chosen, for screen readers: "Trạng thái", or "Điểm danh Phạm Gia Linh" in a row of a table. */
  label: string
  options: Segment<Value>[]
  /** Null while nothing has been chosen yet. Once something is, it cannot be cleared again. */
  value: Value | null
  onChange: (value: Value) => void
  /** Text for each count: 1234 to "1.234". */
  formatCount?: (count: number) => string
  size?: "default" | "sm"
  disabled?: boolean
  className?: string
}

/** One choice out of two to five, all in view. For more use a SelectInput; for parts of a page with their own address use PageTabs. */
export function SegmentedControl<Value extends string>({ label, options, value, onChange, formatCount = String, size = "default", disabled, className, "data-testid": test = "segmented-control" }: SegmentedControlProps<Value>) {
  return (
    // The room around it is for the focus ring, which the scrolling would cut off.
    <div className={cn("-m-1 max-w-[calc(100%+0.5rem)] overflow-x-auto p-1", className)}>
      <ToggleGroup type="single" variant="outline" size={size} spacing={0} aria-label={label} data-testid={test} disabled={disabled} value={value ?? ""} onValueChange={(next) => next && onChange(next as Value)}>
        {options.map(({ icon: Icon, tone, ...option }) => (
          <ToggleGroupItem
            key={option.value}
            value={option.value}
            data-testid={testId(test, "option", option.value)}
            disabled={option.disabled}
            className={cn("gap-1.5", tone ? TONES[tone] : "data-[state=on]:bg-primary data-[state=on]:text-primary-foreground")}
          >
            {Icon && <Icon aria-hidden />}
            {option.label}
            {option.count !== undefined && <span className="tabular-nums">({formatCount(option.count)})</span>}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}
