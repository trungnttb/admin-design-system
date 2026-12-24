# Callout

A notice inside the page that stays until its reason is gone.

Item: `callout`

## Imports

- `@/components/callout`: `CalloutTone`, `CalloutProps`, `Callout`

## Rules

- The title says what is going on, the text below says what it affects and what to do.
- For the result of what was just pressed use a toast. A callout is about the state of the page or the record.
- One notice in one place. Put several matters into one, with a link to the list.
- Add `announce` to one that comes up after something the person did, so a screen reader reads it at once.

## Example: Basic

```tsx
import { useState } from "react"

import { Callout } from "@/components/callout"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div className="grid w-full gap-3">
      <Callout tone="warning" title="3 nhà cung cấp chưa có mã số thuế" action={<Button data-testid="supplier-tax-fix" variant="outline">Bổ sung</Button>}>
        Đơn mua của các nhà cung cấp này chưa xuất được hóa đơn.
      </Callout>
      <Callout tone="danger" title="Kỳ tháng 11 đã khóa sổ">
        Chỉ kế toán trưởng mở lại được kỳ này.
      </Callout>
      {open && (
        <Callout title="Từ 01/01/2027 đơn trên 50 triệu cần hai người duyệt" onDismiss={() => setOpen(false)} labels={uiLabels.vi.callout} />
      )}
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** A notice inside the page that stays until its reason is gone. For the result of an action use a toast. */
<Callout> {
  tone?: CalloutTone // default "info"
  title: string
  /** What it means and what to do about it. */
  children?: ReactNode
  /** One button or link, beside the text. */
  action?: ReactNode
  /** Shows a close button. The caller remembers that it was closed. */
  onDismiss?: () => void
  /** Needed with onDismiss. */
  labels?: { close: string }
  /** Read out as soon as it appears. For one that comes up after something the person did, not for one that is there from the start. */
  announce?: boolean // default false
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

type CalloutTone = "info" | "success" | "warning" | "danger"
```
