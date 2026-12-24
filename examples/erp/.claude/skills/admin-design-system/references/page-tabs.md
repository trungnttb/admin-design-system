# Page tabs

The sections of one record, each with its own address.

Item: `page-tabs`

## Imports

- `@/components/page-tabs`: `PageTab`, `PageTabs`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- Each tab is a link, so it opens in a new window and the back button works.
- Two to six tabs with short names. Add a number only when it helps to choose.

## Example: Basic

```tsx
import { useState } from "react"

import { PageTabs } from "@/components/page-tabs"

const TABS = [
  { href: "#overview", label: "Tổng quan" },
  { href: "#items", label: "Mặt hàng", count: 3 },
  { href: "#history", label: "Lịch sử" },
]

export default function Example() {
  // In an app the address says which tab is active, and renderLink returns the router's <Link>.
  const [current, setCurrent] = useState("#overview")
  return (
    <PageTabs
      label="Các phần của đơn"
      tabs={TABS.map((tab) => ({ ...tab, active: tab.href === current }))}
      renderLink={({ href, ...rest }) => (
        <a
          href={href}
          {...rest}
          onClick={(event) => {
            event.preventDefault()
            setCurrent(href)
          }}
        />
      )}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Sections of one page or record. They are links, so each has its own address. */
<PageTabs> {
  label: string
  tabs: PageTab[]
  renderLink: RenderLink
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface PageTab {
  href: string
  label: string
  count?: number
  active: boolean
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
