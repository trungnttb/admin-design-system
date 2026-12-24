# Activity timeline

What happened to a record, oldest first.

Item: `activity-timeline`

## Imports

- `@/components/activity-timeline`: `Activity`, `ActivityTimeline`
- `@/components/status-badge`, types only: `StatusTone`

## Rules

- Each line says who did what, then when, then why if there is a reason.
- Colour only marks an outcome: `success` for approved, `danger` for rejected.

## Example: Basic

```tsx
import { CircleCheck, FilePlus, TriangleAlert } from "lucide-react"

import { ActivityTimeline } from "@/components/activity-timeline"

export default function Example() {
  return (
    <ActivityTimeline
      label="Lịch sử đơn PO-1042"
      items={[
        { id: "1", icon: FilePlus, title: "Lê Quang Huy tạo đơn", time: "14/12/2026 09:10" },
        { id: "2", icon: TriangleAlert, tone: "danger", title: "Phạm Gia Linh trả lại đơn", time: "14/12/2026 15:32", body: "Thiếu báo giá thứ hai." },
        { id: "3", icon: CircleCheck, tone: "success", title: "Phạm Gia Linh duyệt đơn", time: "15/12/2026 08:45" },
      ]}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** What happened to a record, in order. */
<ActivityTimeline> {
  label: string
  items: Activity[]
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface Activity {
  id: string
  icon?: LucideIcon
  tone?: StatusTone
  /** Who did what: "Lê Quang Huy tạo đơn". */
  title: string
  time?: string
  /** A comment or a reason. */
  body?: ReactNode
}

type StatusTone = "neutral" | "success" | "warning" | "danger"
```
