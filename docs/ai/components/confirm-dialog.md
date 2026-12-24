# Confirm dialog

Asks before a step that cannot be undone.

Item: `confirm-dialog`

## Imports

- `@/components/confirm-dialog`: `ConfirmDialogProps`, `ConfirmDialog`

## Rules

- The title is the question. The text says what will be lost.
- Buttons say what they do: “Delete order” and “Keep it”, not “Yes” and “No”.
- Deleting uses `tone="danger"`.
- Pass `pending` while the step runs: the dialog stays, a second press does nothing, and the focus stays on the button. When it fails pass `error`.

## Example: Basic

```tsx
import { useState } from "react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { Button } from "@/components/ui/button"
import { notify } from "@/lib/notify"

export default function Example() {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <Button data-testid="draft-remove" variant="outline" onClick={() => setAsking(true)}>
        Xóa đơn nháp
      </Button>
      <ConfirmDialog
        open={asking}
        tone="danger"
        title="Xóa đơn nháp PO-1050?"
        description="Đơn và 3 file đính kèm sẽ bị xóa hẳn, không lấy lại được."
        labels={{ confirm: "Xóa đơn", cancel: "Giữ lại" }}
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false)
          notify.success("Đã xóa PO-1050")
        }}
      />
    </>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Only for steps that cannot be undone. When undo is possible, act at once and offer it. */
<ConfirmDialog> {
  open: boolean
  title: string
  /** What will be lost or changed. */
  description: string
  /** Verbs that say what each button does, not "Yes" and "No". */
  labels: { confirm: string; cancel: string }
  /** "danger" for deleting something. */
  tone?: "default" | "danger" // default "default"
  /** While the step runs: keeps the dialog open and stops a second click. */
  pending?: boolean // default false
  /** The step failed: what to do next. The dialog stays open. */
  error?: string
  /** Does the step. The caller closes the dialog, at once or when the step has finished. */
  onConfirm: () => void
  onCancel: () => void
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
