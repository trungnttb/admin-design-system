import { Search, type LucideIcon } from "lucide-react"
import { useEffect, useState, useSyncExternalStore } from "react"

import { Button } from "@/components/ui/button"
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { foldText } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface PaletteItem {
  id: string
  label: string
  /** Beside the label: a code or the group it is in. Found by search too. */
  hint?: string
  icon?: LucideIcon
  onSelect: () => void
  /** Only shown once something is typed: records, not pages. */
  searchOnly?: boolean
}

export interface CommandPaletteProps extends TestIdProps {
  groups: { label: string; items: PaletteItem[] }[]
  labels: { button: string; title: string; description: string; placeholder: string; empty: string }
  className?: string
}

const SHOWN = 8

const never = () => () => {}
const onApple = () => /Mac|iPhone|iPad/.test(navigator.platform)

/** The search box in the top bar. Ctrl+K or ⌘K opens it. Search ignores case and Vietnamese tone marks. */
export function CommandPalette({ groups, labels, className, "data-testid": test = "command-palette" }: CommandPaletteProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const apple = useSyncExternalStore(never, onApple, () => false)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.ctrlKey || event.metaKey)) return
      event.preventDefault()
      setOpen((current) => !current)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const wanted = foldText(query.trim())
  const found = groups
    .map((group) => ({ ...group, items: group.items.filter((item) => (wanted || !item.searchOnly) && foldText(`${item.label} ${item.hint ?? ""}`).includes(wanted)).slice(0, wanted ? SHOWN : undefined) }))
    .filter((group) => group.items.length > 0)

  return (
    <>
      <Button type="button" variant="outline" data-testid={test} aria-keyshortcuts="Control+K Meta+K" title={labels.title} className={cn("text-muted-foreground max-sm:size-8 max-sm:px-0! overflow-hidden sm:w-56 sm:min-w-20 sm:shrink sm:justify-start", className)} onClick={() => setOpen(true)}>
        <Search aria-hidden data-icon="inline-start" />
        <span className="max-sm:sr-only">{labels.button}</span>
        <kbd aria-hidden className="ml-auto rounded border bg-muted px-1.5 font-sans text-xs max-sm:hidden">{apple ? "⌘K" : "Ctrl K"}</kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          setQuery("")
        }}
        title={labels.title}
        description={labels.description}
      >
        <Command shouldFilter={false}>
          <CommandInput data-testid={testId(test, "input")} value={query} onValueChange={setQuery} placeholder={labels.placeholder} />
          <CommandList>
            <CommandEmpty data-testid={testId(test, "empty")}>{labels.empty}</CommandEmpty>
            {found.map((group) => (
              <CommandGroup key={group.label} heading={group.label}>
                {group.items.map(({ id, label, hint, icon: Icon, onSelect }) => (
                  <CommandItem
                    key={id}
                    data-testid={testId(test, "option", id)}
                    value={id}
                    onSelect={() => {
                      setOpen(false)
                      setQuery("")
                      onSelect()
                    }}
                  >
                    {Icon && <Icon aria-hidden />}
                    {label}
                    {hint && <span className="text-muted-foreground">{hint}</span>}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  )
}
