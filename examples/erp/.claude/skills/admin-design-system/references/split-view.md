# Split view

A list at the left and the open item at the right: mail, conversations, tickets.

Item: `split-view`

## Imports

- `@/components/split-view`: `SplitViewProps`, `SplitView`, `SplitItemProps`, `SplitItem`

## Rules

- Each side scrolls on its own.
- A narrow screen shows one side. `open` says whether that is the list or the open item.

## Example: Basic

```tsx
import { useState } from "react"

import { PersonAvatar } from "@/components/person"
import { SplitItem, SplitView } from "@/components/split-view"
import { uiLabels } from "@/lib/labels"

const TICKETS = [
  { id: "1", person: "Lê Quang Huy", time: "09:42", subject: "Thiếu 2 cuộn thép trong lô hàng", body: "Lô về sáng nay thiếu 2 cuộn so với phiếu giao. Nhờ phòng mua hàng hỏi lại nhà cung cấp." },
  { id: "2", person: "Nguyễn Thu Hà", time: "Hôm qua", subject: "Xin đổi ngày giao bao bì", body: "Kho đang đầy, xin dời ngày giao sang thứ Sáu." },
]

export default function Example() {
  const [current, setCurrent] = useState(TICKETS[0])
  const [open, setOpen] = useState(false)
  return (
    <div className="p-4">
      <SplitView
        className="h-[calc(100svh-2rem)]"
        open={open}
        onBack={() => setOpen(false)}
        labels={uiLabels.vi.splitView}
        list={TICKETS.map((ticket) => (
          <SplitItem
            key={ticket.id}
            active={ticket === current}
            onSelect={() => {
              setCurrent(ticket)
              setOpen(true)
            }}
            leading={<PersonAvatar name={ticket.person} />}
            title={ticket.person}
            time={ticket.time}
          >
            {ticket.subject}
          </SplitItem>
        ))}
      >
        <article className="grid gap-2 p-4 text-sm">
          <h3 className="font-medium">{current.subject}</h3>
          <p>{current.body}</p>
        </article>
      </SplitView>
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** A list and the open item side by side, each scrolling on its own: mail, conversations, tickets. Fills the window's height. */
<SplitView> {
  /** Folders or channels, at the far left. Shown when there is room for three columns. */
  nav?: ReactNode
  /** What can be opened. */
  list: ReactNode
  /** What is open. */
  children: ReactNode
  /** Where there is room for one column: whether it is the open item rather than the list. */
  open: boolean
  onBack: () => void
  labels: { back: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** One row of the list. */
<SplitItem> {
  active: boolean
  onSelect: () => void
  leading?: ReactNode
  title: string
  time?: string
  /** What comes first in the item: a subject or the last message. */
  children?: ReactNode
  unread?: string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
