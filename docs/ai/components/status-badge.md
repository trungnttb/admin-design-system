# Status badge

The state of a record: an icon, words and one of four tones.

Item: `status-badge`

## Imports

- `@/components/status-badge`: `StatusTone`, `StatusBadge`

## Rules

- `neutral`: nothing to do yet. `success`: finished. `warning`: check first. `danger`: late, failed or rejected.
- Always both icon and words: some people cannot tell the colours apart.
- Say how much when you can: “2 days overdue”, not “Overdue”.

## Example: Basic

```tsx
import { CircleCheck, CircleDashed, Clock, TriangleAlert } from "lucide-react"

import { StatusBadge } from "@/components/status-badge"

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusBadge tone="neutral" icon={CircleDashed}>
        Chờ duyệt
      </StatusBadge>
      <StatusBadge tone="success" icon={CircleCheck}>
        Đã duyệt
      </StatusBadge>
      <StatusBadge tone="warning" icon={TriangleAlert}>
        Vượt ngân sách 8%
      </StatusBadge>
      <StatusBadge tone="danger" icon={Clock}>
        Quá hạn duyệt 2 ngày
      </StatusBadge>
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** The icon and the text are required: colour alone never carries the status. */
<StatusBadge> {
  tone: StatusTone
  icon: LucideIcon
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

type StatusTone = "neutral" | "success" | "warning" | "danger"
```
