# Steps

Where a record is in a fixed process, such as an approval.

Item: `steps`

## Imports

- `@/components/steps`: `StepState`, `Step`, `Steps`

## Rules

- Three to six steps. Under each: who and when, or when it is due.
- It shows progress and is not a way to move around.
- In a narrow place it turns vertical by itself.

## Example: Basic

```tsx
import { Steps } from "@/components/steps"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <Steps
      className="w-full"
      label="Tiến độ duyệt"
      labels={uiLabels.vi.steps}
      steps={[
        { id: "create", label: "Tạo đơn", description: "Lê Quang Huy, 14/12", state: "done" },
        { id: "manager", label: "Trưởng phòng", description: "Phạm Gia Linh, 15/12", state: "done" },
        { id: "finance", label: "Kế toán", description: "Hạn 24/12", state: "current" },
        { id: "order", label: "Đặt hàng", state: "todo" },
      ]}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** How far something has come through a fixed order. Side by side where there is room, else stacked. */
<Steps> {
  label: string
  steps: Step[]
  labels: Record<StepState, string>
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

type StepState = "done" | "current" | "failed" | "todo"

interface Step {
  id: string
  label: string
  /** Who and when, or what is needed. */
  description?: string
  state: StepState
}
```
