# Meter

A bar for how much of an amount is used, and a list of bars that compares a few things.

Item: `meter`

## Imports

- `@/components/meter`: `MeterTone`, `MeterProps`, `Meter`, `RankedItem`, `RankedBarsProps`, `RankedBars`
- `@/lib/bar-width`: `barWidth`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- The exact number always stands beside the bar.
- Change the colour only when the level needs attention, and say why in `text`: “23 / 24 racks, nearly full”.
- For work that is running, such as an upload, use a progress bar.
- RankedBars takes about ten things at most, largest first. For more use a Data table.

## Example: Basic

```tsx
import { Meter } from "@/components/meter"

export default function Example() {
  return (
    <div className="grid w-full max-w-md gap-4">
      <Meter label="Kho Bình Dương" value={18} max={24} text="18 / 24 kệ" />
      <Meter label="Kho Long An" value={23} max={24} text="23 / 24 kệ, sắp đầy" tone="warning" />
    </div>
  )
}
```

## Example: Comparing several things

```tsx
import { RankedBars } from "@/components/meter"

const VENDORS = [
  { id: "NCC-01", label: "Thép Minh Khoa", value: 186_400_000 },
  { id: "NCC-02", label: "Hóa chất Đông Lâm", value: 142_000_000 },
  { id: "NCC-03", label: "Bao bì Lộc Thịnh", value: 58_750_000 },
  { id: "NCC-04", label: "Điện lạnh Tân Việt Hà", value: 21_300_000 },
]
const money = new Intl.NumberFormat("vi-VN")

export default function Example() {
  return (
    <RankedBars
      className="w-full max-w-lg"
      label="Nhà cung cấp chi nhiều nhất tháng 12"
      items={VENDORS.map((vendor) => ({ ...vendor, text: `${money.format(vendor.value)} VND`, href: `#${vendor.id}` }))}
      renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** How much of a fixed amount is used: seats, budget, stock. For work that is still running use a progress bar. */
<Meter> {
  label: string
  value: number
  max: number
  /** The amount in words, shown at the right and read out: "18 / 24 chỗ". */
  text: string
  tone?: MeterTone // default "neutral"
  /** Keeps the label for screen readers only, for a cell whose column already says it. */
  hideLabel?: boolean // default false
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** Compares up to about ten things by one number, with the exact number beside each. */
<RankedBars> {
  label: string
  /** Largest first. The longest bar is the largest value. */
  items: RankedItem[]
  renderLink?: RenderLink
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The width of a bar in percent. A value above zero never disappears, and one above the maximum fills the bar. */
barWidth(value: number, max: number): string

type MeterTone = "neutral" | "success" | "warning" | "danger"

interface RankedItem {
  id: string
  label: string
  value: number
  /** The value in words: "186.400.000 VND". */
  text: string
  hint?: string
  /** The list behind the number. Needs renderLink. */
  href?: string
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
