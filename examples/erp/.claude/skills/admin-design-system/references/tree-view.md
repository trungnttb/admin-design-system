# Tree view

Choose from groups inside groups: products, accounts, departments.

Item: `tree-view`

## Imports

- `@/components/tree-view`: `TreeViewProps`, `TreeView`
- `@/lib/tree-model`: `TreeNode`, `VisibleNode`, `visibleNodes`, `treeLetter`, `TreeMove`, `treeKey`

## Rules

- About four levels at most. Beyond that, offer a search.
- Up and down move, right opens, left closes, Enter selects, and a letter jumps to the next item that starts with it.

## Example: Basic

```tsx
import { useState } from "react"

import { TreeView } from "@/components/tree-view"

const GROUPS = [
  {
    id: "raw",
    label: "Nguyên liệu",
    count: 48,
    children: [
      {
        id: "steel",
        label: "Thép",
        count: 31,
        children: [
          { id: "plate", label: "Thép tấm", count: 12 },
          { id: "box", label: "Thép hộp", count: 19 },
        ],
      },
      { id: "chemicals", label: "Hóa chất", count: 17 },
    ],
  },
  { id: "packaging", label: "Bao bì", count: 22 },
]

export default function Example() {
  const [selected, setSelected] = useState<string | null>("plate")
  return (
    <div className="w-full max-w-xs rounded-xl border bg-card p-2">
      <TreeView label="Nhóm hàng" nodes={GROUPS} selected={selected} onSelect={setSelected} defaultOpen={["raw", "steel"]} />
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** A hierarchy to choose from, such as product groups or an organisation. Works with the arrow keys. */
<TreeView> {
  label: string
  nodes: TreeNode[]
  selected: string | null
  onSelect: (id: string) => void
  defaultOpen?: string[] // default []
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The rows on screen, top to bottom: the children of a closed node are left out. */
visibleNodes(nodes: TreeNode[], open: ReadonlySet<string>, level: number = 1, parent: string | null = null): VisibleNode[]

/** Typing a letter goes to the next row that starts with it, round to the top. Tone marks do not matter. */
treeLetter(letter: string, current: string, rows: VisibleNode[]): TreeMove

/** The standard keys of a tree: up, down, home, end, right to open or go in, left to close or go out. */
treeKey(key: string, current: string, rows: VisibleNode[], open: ReadonlySet<string>): TreeMove

interface TreeNode {
  id: string
  label: string
  /** Shown at the right, such as the number of records inside. */
  count?: number
  children?: TreeNode[]
}

interface VisibleNode {
  node: TreeNode
  level: number
  parent: string | null
  position: number
  siblings: number
}

type TreeMove = { focus: string } | { open: string; } | { close: string; } | null
```
