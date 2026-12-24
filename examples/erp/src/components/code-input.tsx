import type { ComponentProps } from "react"

import { Input } from "@/components/ui/input"
import type { TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface CodeInputProps extends Omit<ComponentProps<typeof Input>, "onChange" | "value">, TestIdProps {
  value: string
  onChange: (value: string) => void
  length?: number
}

/** The code from an email or an app. One field rather than one per digit, so pasting, correcting and the phone's own suggestion work. */
export function CodeInput({ value, onChange, length = 6, className, "data-testid": test = "code-input", ...props }: CodeInputProps) {
  return (
    <Input
      {...props}
      data-testid={test}
      inputMode="numeric"
      autoComplete="one-time-code"
      value={value}
      onChange={(event) => onChange(event.target.value.normalize("NFKC").replace(/\D/g, "").slice(0, length))}
      className={cn("h-12 text-center font-mono text-xl tracking-[0.5em] md:text-xl", className)}
    />
  )
}
