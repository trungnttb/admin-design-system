# Stat card

One number that needs attention, linked to the list behind it.

Item: `stat-card`

## Imports

- `@/components/stat-card`: `StatChange`, `StatCardProps`, `StatCard`
- `@/components/sparkline`: `Sparkline`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- Two to four in a row, at the top of the page.
- `tone` says whether a change is welcome: rising costs point up and are red.
- Never add up amounts in different currencies.
- While loading, set `loading`. When loading failed, make `value` “–”.

## Example: Basic

```tsx
import { Clock, Wallet } from "lucide-react"

import { StatCard } from "@/components/stat-card"

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <StatCard
        icon={Clock}
        label="Đơn quá hạn duyệt"
        value="4"
        hint="Đơn lâu nhất đã trễ 6 ngày"
        trend={[1, 2, 2, 5, 3, 4]}
        href="#overdue"
        renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      />
      <StatCard icon={Wallet} label="Chi tiêu tháng này" value="1.632.000.000 VND" hint="Tháng trước 1.450.000.000 VND" change={{ value: "+12,6%", direction: "up", tone: "bad" }} />
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
<StatCard> {
  icon: LucideIcon
  label: string
  value: string
  hint?: string
  /** The number's recent past, oldest first. */
  trend?: number[]
  /** Against the period before. Say which one in the hint. */
  change?: StatChange
  /** Where the number is explained: normally the list behind it, already filtered. Needs renderLink. */
  href?: string
  renderLink?: RenderLink
  /** Fills the card with the main colour. For the one number the page is about. */
  emphasis?: boolean // default false
  /** Grey shapes in place of the value and what is under it. The label stays. */
  loading?: boolean // default false
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The shape of a number's recent past, beside that number. No axes: the exact values live elsewhere. */
<Sparkline> {
  values: number[]
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface StatChange {
  /** With its sign: "+12,5%". */
  value: string
  direction: "up" | "down"
  /** Whether the change is welcome, which the direction alone does not say: rising costs are not. */
  tone: "good" | "bad" | "neutral"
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
