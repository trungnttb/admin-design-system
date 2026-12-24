# Notification center

The bell in the top bar and the list of what waits for this person.

Item: `notification-center`

## Imports

- `@/components/notification-center`: `AppNotification`, `NotificationCenterProps`, `NotificationCenter`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- Only for what needs this person, not for news or tips.
- Opening the list does not mark everything as read.
- The result of what someone just did is a Toast.

## Example: Basic

```tsx
import { useState } from "react"

import { NotificationCenter } from "@/components/notification-center"
import { uiLabels } from "@/lib/labels"

const NOTICES = [
  { id: "1", title: "PO-1042 đã quá hạn duyệt 2 ngày", time: "2 giờ trước", href: "#po-1042" },
  { id: "2", title: "PO-1043 vượt ngân sách 8%", time: "Hôm qua", href: "#po-1043" },
]

export default function Example() {
  const [read, setRead] = useState<string[]>(["2"])
  return (
    <NotificationCenter
      items={NOTICES.map((notice) => ({ ...notice, unread: !read.includes(notice.id) }))}
      onRead={(ids) => setRead([...read, ...ids])}
      renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      labels={uiLabels.vi.notificationCenter}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Things that happened while the user was elsewhere. Each one leads to where it can be dealt with. */
<NotificationCenter> {
  items: AppNotification[]
  onRead: (ids: string[]) => void
  renderLink: RenderLink
  labels: { title: string; unread: (count: number) => string; unreadItem: string; markAll: string; empty: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface AppNotification {
  id: string
  /** What happened, and to what: "PO-1042 đã quá hạn duyệt 2 ngày". */
  title: string
  time: string
  href: string
  unread: boolean
}

/** Returns the router's own link: ({ href, ...rest }) => <Link to={href} {...rest} /> */
type RenderLink = (props: RenderLinkProps) => ReactElement

/** What a component hands to `renderLink`. Pass all of it on: the class, the state and the test id are among it. */
interface RenderLinkProps {
  href: string
  children: ReactNode
  className?: string
  aria-current?: "page"
  data-testid?: string
  onClick?: () => void
}
```
