import type { ComponentProps, Ref } from "react"

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { withUnknown } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface SelectInputProps extends Omit<ComponentProps<typeof SelectTrigger>, "value" | "onChange" | "name" | "ref">, TestIdProps {
  ref?: Ref<never>
  name?: string
  value: string
  onChange: (value: string) => void
  options: readonly { value: string; label: string }[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. It is shown as it is without this. */
  labelOf?: (value: string) => string
  placeholder?: string
}

/** A Select that takes the props of a FormField. For up to about ten options; more need a ComboboxInput. */
export function SelectInput({ name, value, onChange, options, labelOf, placeholder, disabled, ref, className, "data-testid": test = "select", ...props }: SelectInputProps) {
  const items = withUnknown(options, value ? [value] : [], labelOf)
  return (
    <Select name={name} items={items} value={value || null} onValueChange={(next) => next !== null && onChange(next)} disabled={disabled}>
      <SelectTrigger {...props} data-testid={test} ref={ref} className={cn("w-full", className)}>
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {items.map((option) => (
          <SelectItem key={option.value} data-testid={testId(test, "option", option.value)} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
