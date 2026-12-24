# Inline edit

Change one value where it is shown.

Item: `inline-edit`

## Imports

- `@/components/inline-edit`: `InlineEditProps`, `InlineEdit`

## Rules

- For small values that are corrected often. Fields that depend on each other go in a Form.
- Enter saves, Escape cancels. A wrong value keeps the field open and says why.

## Example: Basic

```tsx
import { useState } from "react"

import { InlineEdit } from "@/components/inline-edit"

export default function Example() {
  const [stock, setStock] = useState("120")
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-muted-foreground">Tồn kho tối thiểu</span>
      <InlineEdit
        value={stock}
        onSave={setStock}
        validate={(value) => (/^\d+$/.test(value) ? null : "Nhập số nguyên, ví dụ 120")}
        labels={{ edit: "Sửa tồn kho tối thiểu", failed: "Chưa lưu được. Thử lại." }}
      />
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Changes one value where it stands. Enter or leaving saves, Escape takes it back. For more than one value use a form. */
<InlineEdit> {
  /** The value as the user reads and types it. */
  value: string
  /** Saves it. Throw to keep the field open and show labels.failed. */
  onSave: (value: string) => Promise<void> | void
  /** A message when the text cannot be saved, else null. */
  validate?: (value: string) => string | null
  align?: "left" | "right" // default "left"
  labels: { edit: string; failed: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
