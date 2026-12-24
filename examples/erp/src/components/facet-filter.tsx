import { Check, ChevronDown, type LucideIcon } from "lucide-react"
import { useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { foldText, toggleValue, withUnknown } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface FacetFilterProps extends TestIdProps {
  /** The column's name: "Trạng thái". */
  label: string
  options: readonly { value: string; label: string; icon?: LucideIcon; count?: number }[]
  /** Names a chosen value that is not among the options: an archived one, or one not loaded yet. Such a value is kept, and shown as it is without this. */
  labelOf?: (value: string) => string
  /** None chosen means that the filter is off. */
  value: readonly string[]
  onChange: (value: string[]) => void
  labels: { search: string; empty: string }
  className?: string
}

const SEARCH_FROM = 8

/** Filters a list by one or more values of a column. The button says which. */
export function FacetFilter({ label, options, labelOf, value, onChange, labels, className, "data-testid": test = "facet-filter" }: FacetFilterProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const list = useRef<HTMLDivElement>(null)
  const searchable = options.length >= SEARCH_FROM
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
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" data-testid={test} className={cn("font-normal", className)}>
          <span className={cn(chosen.length > 0 && "text-muted-foreground")}>
            {label}
            {chosen.length > 0 && ":"}
          </span>
          {chosen.length > 0 && <span className="max-w-48 truncate font-medium">{chosen.map((option) => option.label).join(", ")}</span>}
          <ChevronDown aria-hidden data-icon="inline-end" className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        data-testid={testId(test, "menu")}
        align="start"
        aria-label={label}
        className="w-60 p-0"
        onOpenAutoFocus={(event) => {
          if (searchable) return
          // Without a search box nothing in the list takes the keyboard by itself.
          event.preventDefault()
          list.current?.focus()
        }}
      >
        <Command shouldFilter={false}>
          {searchable && <CommandInput data-testid={testId(test, "search")} value={query} onValueChange={setQuery} placeholder={labels.search} aria-label={labels.search} />}
          <CommandList ref={list} aria-label={label} aria-multiselectable className="outline-none">
            <CommandEmpty data-testid={testId(test, "empty")}>{labels.empty}</CommandEmpty>
            {found.map(({ value: id, label: name, icon: Icon, count }) => {
              const on = value.includes(id)
              return (
                <CommandItem
                  key={id}
                  data-testid={testId(test, "option", id)}
                  value={id}
                  aria-checked={on}
                  className="[&>svg:last-child:not([data-icon])]:hidden"
                  onSelect={() => onChange(toggleValue(value, id, options))}
                >
                  <span aria-hidden data-checkbox className={cn("grid size-4 shrink-0 place-items-center rounded-sm border border-(--field)", on && "border-primary bg-primary")}>
                    {on && <Check className="size-3 text-primary-foreground!" />}
                  </span>
                  {Icon && <Icon data-icon aria-hidden className="text-muted-foreground" />}
                  {name}
                  {count !== undefined && <span className="ml-auto text-muted-foreground tabular-nums">{count}</span>}
                </CommandItem>
              )
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
