# Live status

Says when the figures on the page were taken, with a button to load them again.

Item: `live-status`

## Imports

- `@/components/live-status`: `LiveStatusProps`, `LiveStatus`

## Rules

- Put it beside the title of a dashboard or a report.
- Give the time, as in “Figures from 19:26”. Do not say “live” when they do not update by themselves.

## Example: Basic

```tsx
import { useState } from "react"

import { LiveStatus } from "@/components/live-status"
import { uiLabels } from "@/lib/labels"

const time = () => new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" }).format(new Date())

export default function Example() {
  const [at, setAt] = useState(time)
  const [refreshing, setRefreshing] = useState(false)
  return (
    <LiveStatus
      label={`Số liệu lúc ${at}`}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true)
        // Your request goes here.
        setTimeout(() => {
          setAt(time())
          setRefreshing(false)
        }, 600)
      }}
      labels={uiLabels.vi.liveStatus}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Says when the figures on the page were taken. The words carry the state, the dot only repeats it. */
<LiveStatus> {
  /** How fresh the figures are, in words: "Số liệu lúc 19:26". */
  label: string
  /** `ok`: up to date. `stale`: older than it should be. `failed`: the last try did not get through. */
  state?: "ok" | "stale" | "failed" // default "ok"
  /** Shows a button that loads the figures again. */
  onRefresh?: () => void
  refreshing?: boolean // default false
  /** Needed with onRefresh. */
  labels?: { refresh: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
