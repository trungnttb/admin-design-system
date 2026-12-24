# Action tile

A large button or link for what people come to a page to do.

Item: `action-tile`

## Imports

- `@/components/action-tile`: `ActionTileProps`, `ActionTile`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- Four to eight tiles. With fewer, put buttons beside the page title.
- All tiles look the same; none stands out.

## Example: Basic

```tsx
import { FilePlus, PackageCheck, Truck, UserPlus } from "lucide-react"

import { ActionTile } from "@/components/action-tile"
import { notify } from "@/lib/notify"

const ACTIONS = [
  { icon: FilePlus, title: "Tạo đơn mua hàng", description: "Gửi duyệt trong ngày" },
  { icon: PackageCheck, title: "Nhập kho", description: "Quét phiếu giao hàng" },
  { icon: Truck, title: "Theo dõi giao hàng", description: "3 chuyến đang đi" },
  { icon: UserPlus, title: "Thêm nhà cung cấp", description: "Cần mã số thuế" },
]

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      {ACTIONS.map((action) => (
        <ActionTile key={action.title} {...action} onClick={() => notify.info(action.title)} />
      ))}
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** A large button or link for something people come to a page to do. In a grid of four to eight. */
<ActionTile> {
  icon: LucideIcon
  title: string
  description?: string
  /** A count or a reading time. */
  meta?: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  onClick?: () => void
  href?: string
  renderLink?: RenderLink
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
