import { useState, type ComponentProps } from "react"

import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { formatNumber, parseNumber } from "@/lib/form-values"
import type { TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface NumberInputProps extends Omit<ComponentProps<"input">, "value" | "onChange" | "type">, TestIdProps {
  /** Null, or undefined in a form without a default, is empty. NaN is text that is not a number: it stays visible so the user can correct it. */
  value: number | null | undefined
  onChange: (value: number | null) => void
  locale: string
  decimals?: number
  /** A unit or currency shown after the number. */
  unit?: string
}

/** Groups thousands when the user leaves the field, and never changes the text while they type. */
export function NumberInput({ value, onChange, onFocus, onBlur, locale, decimals = 0, unit, className, "data-testid": test = "number-input", ...props }: NumberInputProps) {
  const [draft, setDraft] = useState("")
  const [editing, setEditing] = useState(false)
  const unreadable = Number.isNaN(value)
  const formatted = value === null || value === undefined || unreadable ? "" : formatNumber(value, locale, decimals)

  return (
    <InputGroup>
      <InputGroupInput
        {...props}
        data-testid={test}
        inputMode={decimals > 0 ? "decimal" : "numeric"}
        autoComplete="off"
        className={cn("text-right tabular-nums", className)}
        value={editing || unreadable ? draft : formatted}
        onFocus={(event) => {
          if (!unreadable) setDraft(formatted)
          setEditing(true)
          onFocus?.(event)
        }}
        onChange={(event) => {
          setDraft(event.target.value)
          onChange(parseNumber(event.target.value, locale, decimals))
        }}
        onBlur={(event) => {
          setEditing(false)
          onBlur?.(event)
        }}
      />
      {unit && <InputGroupAddon align="inline-end">{unit}</InputGroupAddon>}
    </InputGroup>
  )
}
