# Media card

A card with a picture for products, courses and events. Thumbnail is the small picture for tables and lists.

Item: `media-card`

## Imports

- `@/components/media-card`: `ThumbnailProps`, `Thumbnail`, `MediaCardProps`, `MediaCard`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- For records that people know by their picture. To compare figures use a Data table.
- Pressing anywhere on the card opens the record. Buttons in `actions` work on their own.
- Without a picture, or when it does not load, an icon takes its place and the card keeps its size.
- Leave `imageAlt` empty when the picture says no more than the title.

## Example: Basic

```tsx
import { CircleCheck, Package } from "lucide-react"

import { MediaCard } from "@/components/media-card"
import { Meter } from "@/components/meter"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <MediaCard
        icon={Package}
        title="Thép tấm SS400, dày 5 mm"
        description="Thép Minh Khoa"
        badge={
          <StatusBadge tone="success" icon={CircleCheck}>
            Còn hàng
          </StatusBadge>
        }
        href="#ss400"
        renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      >
        <Meter label="Tồn kho" value={120} max={200} text="120 / 200 tấm" />
      </MediaCard>
      <MediaCard icon={Package} title="Thùng carton 5 lớp" description="Bao bì Lộc Thịnh" actions={<Button data-testid="carton-reorder" variant="outline">Đặt thêm</Button>} />
    </div>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** A small picture in a table, a list or a card. Its place is kept while it loads. */
<Thumbnail> {
  /** Without one, or when it does not load, the icon takes its place. */
  src?: string
  /** What the picture shows. Empty when the title beside it already says so. */
  alt: string
  icon?: LucideIcon // default ImageIcon
  /** The size and the shape. A square of 40px when left out. */
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** One record that people know by its picture: a product, a course, an event. Put them in a grid. */
<MediaCard> {
  image?: string
  /** Empty when the picture says no more than the title. */
  imageAlt?: string // default ""
  icon?: LucideIcon
  title: string
  description?: ReactNode
  /** A StatusBadge, on the picture. */
  badge?: ReactNode
  /** Under the text: a price, a date, a Meter. */
  children?: ReactNode
  /** Buttons at the bottom. They stay separate from the link. */
  actions?: ReactNode
  /** Makes the whole card lead there. Needs renderLink. */
  href?: string
  renderLink?: RenderLink
  /** The level of its title, one below the heading above it. */
  level?: 2 | 3 | 4 // default 3
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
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
