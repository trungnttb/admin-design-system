import { Building2, Check, ChevronsUpDown } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Command, CommandEmpty, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { foldText } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface Branch {
  id: string
  name: string
  /** A code or an address. Found by search too. */
  detail?: string
}

export interface BranchPickerProps extends TestIdProps {
  /** Only the branches this person may see: the server decides. An "all branches" entry comes first, if there is one. */
  branches: readonly Branch[]
  value: string
  /** Everything on the page then shows this branch. Keep the choice between visits. */
  onChange: (id: string) => void
  labels: { name: string; search: string; empty: string }
  className?: string
}

/** Which branch, store or company the whole app is about, from the top bar. */
export function BranchPicker({ branches, value, onChange, labels, className, "data-testid": test = "branch-picker" }: BranchPickerProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const current = branches.find((branch) => branch.id === value)
  const found = branches.filter((branch) => foldText(`${branch.name} ${branch.detail ?? ""}`).includes(foldText(query.trim())))
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        setQuery("")
      }}
    >
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" data-testid={test} aria-label={`${labels.name}: ${current?.name ?? ""}`} title={labels.name} className={cn("max-md:size-8 max-md:px-0 md:max-w-56", className)}>
          <Building2 aria-hidden data-icon="inline-start" />
          <span className="truncate max-md:hidden">{current?.name}</span>
          <ChevronsUpDown aria-hidden data-icon="inline-end" className="opacity-50 max-md:hidden" />
        </Button>
      </PopoverTrigger>
      <PopoverContent data-testid={testId(test, "menu")} align="end" aria-label={labels.name} className="w-72 p-0">
        <Command shouldFilter={false} defaultValue={value}>
          <CommandInput data-testid={testId(test, "search")} value={query} onValueChange={setQuery} placeholder={labels.search} aria-label={labels.search} />
          <CommandList aria-label={labels.name}>
            <CommandEmpty data-testid={testId(test, "empty")}>{labels.empty}</CommandEmpty>
            {found.map((branch) => (
              <CommandItem
                key={branch.id}
                data-testid={testId(test, "option", branch.id)}
                value={branch.id}
                aria-checked={branch.id === value}
                className="[&>svg:last-child:not([data-check])]:hidden"
                onSelect={() => {
                  onChange(branch.id)
                  setOpen(false)
                }}
              >
                <span className="grid min-w-0">
                  <span className="truncate font-medium">{branch.name}</span>
                  {branch.detail && <span className="truncate text-xs text-muted-foreground">{branch.detail}</span>}
                </span>
                <Check data-check aria-hidden className={cn("ml-auto", branch.id !== value && "opacity-0")} />
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
