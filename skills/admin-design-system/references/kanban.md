# Kanban

Cards by stage, moved by dragging or from a menu.

Item: `kanban`

## Imports

- `@/components/kanban`: `KanbanColumn`, `KanbanProps`, `Kanban`

## Rules

- Three to six columns. With more than about 20 cards in one, use Data table.
- Every card has a menu that moves it, so a keyboard or a phone is enough.
- Refuse a move with `canMove`. In the example a new request cannot go straight to the last column.

## Example: Basic

```tsx
import { useState } from "react"

import { Kanban } from "@/components/kanban"
import { uiLabels } from "@/lib/labels"

const COLUMNS = [
  { id: "new", label: "Mới" },
  { id: "quote", label: "Đang hỏi giá" },
  { id: "ordered", label: "Đã đặt hàng" },
]

export default function Example() {
  const [requests, setRequests] = useState([
    { code: "YC-201", vendor: "Thép Minh Khoa", stage: "new" },
    { code: "YC-202", vendor: "Bao bì Lộc Thịnh", stage: "new" },
    { code: "YC-203", vendor: "Kestrel Tooling", stage: "quote" },
  ])
  return (
    <Kanban
      label="Yêu cầu mua hàng"
      columns={COLUMNS}
      cards={requests}
      cardId={(card) => card.code}
      cardName={(card) => card.code}
      columnOf={(card) => card.stage}
      canMove={(card, column) => !(card.stage === "new" && column === "ordered")}
      onMove={(code, stage) => setRequests(requests.map((card) => (card.code === code ? { ...card, stage } : card)))}
      renderCard={(card) => (
        <>
          <p className="font-medium">{card.vendor}</p>
          <p className="text-muted-foreground">{card.code}</p>
        </>
      )}
      labels={uiLabels.vi.kanban}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Work that moves between a few stages. Drag a card, or use its menu, which also works by keyboard and touch. */
<Kanban> {
  label: string
  columns: KanbanColumn[]
  cards: Card[]
  cardId: (card: Card) => string
  cardName: (card: Card) => string
  columnOf: (card: Card) => string
  renderCard: (card: Card) => ReactNode
  onMove: (id: string, column: string) => void
  /** Leave out to allow every move. */
  canMove?: (card: Card, column: string) => boolean // default () => true
  /** Puts a button for a new card at the top of each column. */
  onAdd?: (columnId: string) => void
  labels: { actions: (name: string) => string; moveTo: string; empty: string; add?: (column: string) => string; moved: (name: string, column: string) => string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface KanbanColumn {
  id: string
  label: string
}
```
