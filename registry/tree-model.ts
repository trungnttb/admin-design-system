export interface TreeNode {
  id: string
  label: string
  /** Shown at the right, such as the number of records inside. */
  count?: number
  children?: TreeNode[]
}

export interface VisibleNode {
  node: TreeNode
  level: number
  parent: string | null
  position: number
  siblings: number
}

/** The rows on screen, top to bottom: the children of a closed node are left out. */
export function visibleNodes(nodes: TreeNode[], open: ReadonlySet<string>, level = 1, parent: string | null = null): VisibleNode[] {
  return nodes.flatMap((node, index) => [
    { node, level, parent, position: index + 1, siblings: nodes.length },
    ...(node.children && open.has(node.id) ? visibleNodes(node.children, open, level + 1, node.id) : []),
  ])
}

const fold = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/gi, "d").toLowerCase()

/** Typing a letter goes to the next row that starts with it, round to the top. Tone marks do not matter. */
export function treeLetter(letter: string, current: string, rows: VisibleNode[]): TreeMove {
  const index = rows.findIndex((row) => row.node.id === current)
  const next = [...rows.slice(index + 1), ...rows.slice(0, index)].find((row) => fold(row.node.label).startsWith(fold(letter)))
  return next ? { focus: next.node.id } : null
}

export type TreeMove = { focus: string } | { open: string } | { close: string } | null

/** The standard keys of a tree: up, down, home, end, right to open or go in, left to close or go out. */
export function treeKey(key: string, current: string, rows: VisibleNode[], open: ReadonlySet<string>): TreeMove {
  const index = rows.findIndex((row) => row.node.id === current)
  const row = rows[index]
  if (!row) return null
  const focus = (target: VisibleNode | undefined): TreeMove => (target ? { focus: target.node.id } : null)
  const hasChildren = Boolean(row.node.children?.length)
  switch (key) {
    case "ArrowDown":
      return focus(rows[index + 1])
    case "ArrowUp":
      return focus(rows[index - 1])
    case "Home":
      return focus(rows[0])
    case "End":
      return focus(rows.at(-1))
    case "ArrowRight":
      if (!hasChildren) return null
      return open.has(current) ? focus(rows[index + 1]) : { open: current }
    case "ArrowLeft":
      if (hasChildren && open.has(current)) return { close: current }
      return row.parent ? { focus: row.parent } : null
    default:
      return null
  }
}
