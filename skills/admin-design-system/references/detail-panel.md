# Detail panel

A quick look at one record beside its list, without leaving the page.

Item: `detail-panel`

## Imports

- `@/components/detail-panel`: `DetailPanelProps`, `DetailPanel`, `DetailList`

## Rules

- From 1024px it stands beside the page and the list stays usable. Below that it covers the page.
- Four to eight facts, then the actions. Anything more belongs on the record's own page.
- Escape closes it, and focus goes back to the button that opened it. While an Inline edit inside it is open, Escape only cancels that edit.
- Put it anywhere in the page's JSX: it places itself at the right edge of the window. To close it change only `open`, and keep the content until it has slid out.

## Example: Basic

```tsx
import { useState } from "react"

import { DetailList, DetailPanel } from "@/components/detail-panel"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button data-testid="order-view" variant="outline" onClick={() => setOpen(true)}>
        Xem đơn PO-1042
      </Button>
      <DetailPanel
        open={open}
        onClose={() => setOpen(false)}
        title="Thép Minh Khoa"
        description="PO-1042"
        labels={uiLabels.vi.detailPanel}
        footer={
          <>
            <Button data-testid="order-reject" variant="outline">Từ chối</Button>
            <Button data-testid="order-approve">Duyệt đơn</Button>
          </>
        }
      >
        <DetailList
          items={[
            { label: "Số tiền", value: "186.400.000 VND" },
            { label: "Người tạo", value: "Lê Quang Huy" },
            { label: "Bộ phận", value: "Sản xuất" },
            { label: "Cần trước", value: "28/12/2026" },
          ]}
        />
      </DetailPanel>
    </>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** A quick look at one record. Where there is room the list stays beside it and usable; on a small screen it is modal. */
<DetailPanel> {
  open: boolean
  onClose: () => void
  title: string
  description: string
  meta?: ReactNode
  children: ReactNode
  /** The same actions as on the record's own page. */
  footer?: ReactNode
  labels: { close: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Name and value pairs. */
<DetailList> {
  items: { id?: string; label: string; value: ReactNode }[]
  layout?: "list" | "row" // default "list"
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
