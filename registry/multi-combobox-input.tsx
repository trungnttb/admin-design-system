import { Check, ChevronsUpDown } from "lucide-react"
import { useRef, useState, type ComponentProps } from "react"

import type { ComboboxOption } from "@/components/combobox-input"
import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { foldText, toggleValue, withUnknown } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface MultiComboboxInputProps extends Omit<ComponentProps<typeof Button>, "value" | "onChange" | "onBlur" | "name">, TestIdProps {
  name?: string
  value: readonly string[]
  /** The values in the order of the options, whatever order they were picked in. One that is not among the options comes last. */
  onChange: (value: string[]) => void
  /** The focus has left the field and its list. */
  onBlur?: () => void
  options: readonly ComboboxOption[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. Such a value is kept, and shown as it is without this. */
  labelOf?: (value: string) => string
  labels: { placeholder: string; search: string; empty: string }
}

/** Several values from one list, which stays open while picking. Search ignores case and Vietnamese tone marks. */
export function MultiComboboxInput({ value, onChange, onBlur, options, labelOf, labels, className, "data-testid": test = "multi-combobox", ...props }: MultiComboboxInputProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const trigger = useRef<HTMLButtonElement>(null)
  const all = withUnknown(options, value, labelOf)
  const chosen = all.filter((option) => value.includes(option.value))
  const found = all.filter((option) => foldText(option.label).includes(foldText(query.trim())))

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setQuery("")
      }}
    >
      <PopoverTrigger
        ref={trigger}
        render={
          <Button
            {...props}
            type="button"
            data-testid={test}
            variant="outline"
            role="combobox"
            aria-expanded={open}
            // Focus moving into the open list is not leaving the field.
            onBlur={() => !open && onBlur?.()}
            className={cn("h-auto min-h-8 w-full justify-between py-1 font-normal whitespace-normal", chosen.length === 0 && "text-muted-foreground", className)}
          />
        }
      >
        {chosen.length === 0 ? (
          <span className="truncate">{labels.placeholder}</span>
        ) : (
          <span className="flex flex-wrap gap-1">
            {chosen.map((option, index) => (
              <span key={option.value} className="rounded-sm border bg-background px-1.5 text-left text-foreground">
                {option.label}
                {index < chosen.length - 1 && <span className="sr-only">, </span>}
              </span>
            ))}
          </span>
        )}
        <ChevronsUpDown aria-hidden data-icon="inline-end" className="opacity-50" />
      </PopoverTrigger>
      <PopoverContent
        data-testid={testId(test, "menu")}
        aria-label={labels.search}
        align="start"
        className="w-(--anchor-width) min-w-56 p-0"
        // By Tab or a click on another field the focus leaves from here, and never passes the button again.
        onBlur={({ relatedTarget: next, currentTarget: list }) => next && next !== trigger.current && !list.contains(next) && onBlur?.()}
      >
        <Command shouldFilter={false}>
          <CommandInput data-testid={testId(test, "search")} value={query} onValueChange={setQuery} placeholder={labels.search} aria-label={labels.search} />
          <CommandList aria-multiselectable>
            <CommandEmpty data-testid={testId(test, "empty")}>{labels.empty}</CommandEmpty>
            {found.map((option) => {
              const on = value.includes(option.value)
              return (
                <CommandItem
                  key={option.value}
                  data-testid={testId(test, "option", option.value)}
                  value={option.value}
                  aria-checked={on}
                  className="[&>svg:last-child:not([data-check])]:hidden"
                  onSelect={() => onChange(toggleValue(value, option.value, options))}
                >
                  <span aria-hidden data-checkbox className={cn("grid size-4 shrink-0 place-items-center rounded-sm border border-(--field)", on && "border-primary bg-primary")}>
                    {on && <Check className="size-3 text-primary-foreground!" />}
                  </span>
                  {option.label}
                </CommandItem>
              )
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
