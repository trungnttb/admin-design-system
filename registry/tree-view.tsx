import { ChevronRight } from "lucide-react"
import { useRef, useState } from "react"

import { treeKey, treeLetter, visibleNodes, type TreeNode } from "@/lib/tree-model"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface TreeViewProps extends TestIdProps {
  label: string
  nodes: TreeNode[]
  selected: string | null
  onSelect: (id: string) => void
  defaultOpen?: string[]
  className?: string
}

/** A hierarchy to choose from, such as product groups or an organisation. Works with the arrow keys. */
export function TreeView({ label, nodes, selected, onSelect, defaultOpen = [], className, "data-testid": test = "tree-view" }: TreeViewProps) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen))
  const [focused, setFocused] = useState<string | null>(null)
  const list = useRef<HTMLUListElement>(null)
  const rows = visibleNodes(nodes, open)
  const shown = (id: string | null) => rows.some((row) => row.node.id === id)
  const tabStop = shown(focused) ? focused : shown(selected) ? selected : rows[0]?.node.id

  function toggle(id: string, on = !open.has(id)) {
    const next = new Set(open)
    if (on) next.add(id)
    else next.delete(id)
    setOpen(next)
  }

  return (
    <ul ref={list} role="tree" data-testid={test} aria-label={label} className={cn("grid gap-px text-sm", className)}>
      {rows.map(({ node, level, position, siblings }) => {
        const branch = Boolean(node.children?.length)
        const expanded = open.has(node.id)
        return (
          <li
            key={node.id}
            role="treeitem"
            data-id={node.id}
            data-testid={testId(test, "item", node.id)}
            aria-level={level}
            aria-posinset={position}
            aria-setsize={siblings}
            aria-expanded={branch ? expanded : undefined}
            aria-selected={node.id === selected}
            tabIndex={node.id === tabStop ? 0 : -1}
            className="flex h-8 cursor-pointer items-center gap-1 rounded-md pr-2 outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring aria-selected:bg-accent aria-selected:font-medium aria-selected:text-accent-foreground"
            style={{ paddingLeft: `${(level - 1) * 1.25 + 0.25}rem` }}
            onFocus={() => setFocused(node.id)}
            onClick={() => onSelect(node.id)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault()
                return onSelect(node.id)
              }
              const letter = event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey
              const move = letter ? treeLetter(event.key, node.id, rows) : treeKey(event.key, node.id, rows, open)
              if (!move) return
              event.preventDefault()
              if ("open" in move) toggle(move.open, true)
              else if ("close" in move) toggle(move.close, false)
              else list.current?.querySelector<HTMLElement>(`[data-id="${CSS.escape(move.focus)}"]`)?.focus()
            }}
          >
            <span
              aria-hidden
              className="grid size-6 shrink-0 place-items-center"
              onClick={(event) => {
                if (!branch) return
                event.stopPropagation()
                toggle(node.id)
              }}
            >
              {branch && <ChevronRight className={cn("size-4 text-muted-foreground transition-transform duration-100 motion-reduce:transition-none", expanded && "rotate-90")} />}
            </span>
            <span className="truncate">{node.label}</span>
            {node.count !== undefined && <span className="ml-auto pl-2 font-normal text-muted-foreground tabular-nums">{node.count}</span>}
          </li>
        )
      })}
    </ul>
  )
}
