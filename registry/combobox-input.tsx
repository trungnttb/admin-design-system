import { Check, ChevronsUpDown } from "lucide-react"
import { useState, type ComponentProps } from "react"

import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { foldText } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface ComboboxOption {
  value: string
  label: string
}

export interface ComboboxInputProps extends Omit<ComponentProps<typeof Button>, "value" | "onChange" | "name">, TestIdProps {
  name?: string
  value: string
  onChange: (value: string) => void
  options: readonly ComboboxOption[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. It is shown as it is without this. */
  labelOf?: (value: string) => string
  labels: { placeholder: string; search: string; empty: string }
}

/** For lists too long for a Select. Search ignores case and Vietnamese tone marks. */
export function ComboboxInput({ value, onChange, onBlur, options, labelOf, labels, className, "data-testid": test = "combobox", ...props }: ComboboxInputProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const selected = options.find((option) => option.value === value) ?? (value ? { value, label: labelOf?.(value) ?? value } : undefined)
  const found = options.filter((option) => foldText(option.label).includes(foldText(query.trim())))

  return (
    <Popover
      modal
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setQuery("")
      }}
    >
      <PopoverTrigger asChild>
        <Button
          {...props}
          type="button"
          data-testid={test}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          // Focus moving into the open list is not leaving the field.
          onBlur={(event) => !open && onBlur?.(event)}
          className={cn("w-full justify-between font-normal", !selected && "text-muted-foreground", className)}
        >
          <span className="truncate">{selected?.label ?? labels.placeholder}</span>
          <ChevronsUpDown aria-hidden data-icon="inline-end" className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent data-testid={testId(test, "menu")} aria-label={labels.search} align="start" className="w-(--radix-popover-trigger-width) min-w-56 p-0">
        <Command shouldFilter={false}>
          <CommandInput data-testid={testId(test, "search")} value={query} onValueChange={setQuery} placeholder={labels.search} aria-label={labels.search} />
          <CommandList>
            <CommandEmpty data-testid={testId(test, "empty")}>{labels.empty}</CommandEmpty>
            {found.map((option) => (
              <CommandItem
                key={option.value}
                data-testid={testId(test, "option", option.value)}
                value={option.value}
                className="[&>svg:last-child:not([data-check])]:hidden"
                onSelect={() => {
                  onChange(option.value)
                  setOpen(false)
                }}
              >
                {option.label}
                <Check data-check aria-hidden className={cn("ml-auto", option.value !== value && "opacity-0")} />
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
