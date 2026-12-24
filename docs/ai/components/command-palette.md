# Command palette

Quick search for pages and records, from the top bar or with Ctrl+K (⌘K on a Mac).

Item: `command-palette`

## Imports

- `@/components/command-palette`: `PaletteItem`, `CommandPaletteProps`, `CommandPalette`

## Rules

- Before anything is typed only pages show. Give records `searchOnly` so that they show up in a search only.
- Search ignores case and tone marks.
- Use one per page: it takes Ctrl+K for the whole page. On this site Ctrl+K opens the site's own search.

## Example: Basic

```tsx
import { FileText, LayoutDashboard } from "lucide-react"

import { CommandPalette } from "@/components/command-palette"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

export default function Example() {
  const open = (name: string) => notify.info(`Mở ${name}`)
  return (
    <CommandPalette
      labels={uiLabels.vi.commandPalette}
      groups={[
        {
          label: "Trang",
          items: [
            { id: "home", label: "Tổng quan", icon: LayoutDashboard, onSelect: () => open("Tổng quan") },
            { id: "orders", label: "Đơn mua hàng", icon: FileText, onSelect: () => open("Đơn mua hàng") },
          ],
        },
        { label: "Đơn", items: [{ id: "po-1042", label: "Thép Minh Khoa", hint: "PO-1042", searchOnly: true, onSelect: () => open("PO-1042") }] },
      ]}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** The search box in the top bar. Ctrl+K or ⌘K opens it. Search ignores case and Vietnamese tone marks. */
<CommandPalette> {
  groups: { label: string; items: PaletteItem[] }[]
  labels: { button: string; title: string; description: string; placeholder: string; empty: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface PaletteItem {
  id: string
  label: string
  /** Beside the label: a code or the group it is in. Found by search too. */
  hint?: string
  icon?: LucideIcon
  onSelect: () => void
  /** Only shown once something is typed: records, not pages. */
  searchOnly?: boolean
}
```
