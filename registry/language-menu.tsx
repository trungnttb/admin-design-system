import { Languages } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface LanguageMenuProps<Code extends string> extends TestIdProps {
  value: Code
  onChange: (code: Code) => void
  /** Each language under its own name, whatever the current one is: { vi: "Tiếng Việt", en: "English" }. */
  languages: Record<Code, string>
  label: string
  className?: string
}

/** Switches the language of the app, from the top bar. */
export function LanguageMenu<Code extends string>({ value, onChange, languages, label, className, "data-testid": test = "language-menu" }: LanguageMenuProps<Code>) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button type="button" variant="outline" data-testid={test} title={label} className={cn("max-md:size-8 max-md:px-0!", className)}>
          <Languages aria-hidden data-icon="inline-start" />
          <span className="sr-only">{`${label}: ${languages[value]}, `}</span>
          <span className="max-md:sr-only">{value.toUpperCase()}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent data-testid={testId(test, "menu")} align="end" className="w-auto min-w-40">
        <DropdownMenuRadioGroup value={value} onValueChange={(code) => onChange(code as Code)}>
          {Object.entries<string>(languages).map(([code, name]) => (
            <DropdownMenuRadioItem key={code} data-testid={testId(test, "option", code)} value={code} lang={code}>
              {name}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
