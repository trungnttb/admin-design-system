# Page header

The top of every page: title, one line of context, a status and the actions.

Item: `page-header`

## Imports

- `@/components/page-header`: `PageHeaderProps`, `PageHeader`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- The title is a noun or the record's name, and the page's only `h1`.
- One primary button at most. With more than three actions, put the rest in a menu.
- A record's page adds a link to its list above the title (`back`).

## Example: Basic

```tsx
import { Clock } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <PageHeader
      back={{ href: "#", label: "Đơn mua hàng", renderLink: ({ href, ...rest }) => <a href={href} {...rest} /> }}
      title="PO-1042"
      description="Thép Minh Khoa, tạo ngày 14/12/2026"
      meta={
        <StatusBadge tone="danger" icon={Clock}>
          Quá hạn duyệt 2 ngày
        </StatusBadge>
      }
      actions={
        <>
          <Button data-testid="order-reject" variant="outline">Từ chối</Button>
          <Button data-testid="order-approve">Duyệt đơn</Button>
        </>
      }
    />
  )
}
```

## Example: The page of a record

```tsx
import { CircleCheck } from "lucide-react"

import { PageHeader } from "@/components/page-header"
import { PersonAvatar } from "@/components/person"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"

export default function Example() {
  return (
    <PageHeader
      className="w-full"
      leading={<PersonAvatar name="Phạm Thu Hà" className="size-12" />}
      title="Phạm Thu Hà"
      description="NV-021, Trưởng phòng Mua hàng"
      meta={
        <StatusBadge tone="success" icon={CircleCheck}>
          Đang làm việc
        </StatusBadge>
      }
      facts={[
        { id: "since", label: "Vào làm", value: "04/03/2021" },
        { id: "leave", label: "Phép còn lại", value: "6 ngày" },
        { id: "manager", label: "Quản lý", value: "Phạm Gia Linh" },
      ]}
      actions={<Button data-testid="profile-edit">Sửa hồ sơ</Button>}
      back={{ href: "#people", label: "Nhân viên", renderLink: ({ href, ...rest }) => <a href={href} {...rest} /> }}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** The top of every page, and its only h1. */
<PageHeader> {
  title: string
  /** One line: the count, the period or the owner. */
  description?: ReactNode
  /** A status badge, or whatever belongs to the title. */
  meta?: ReactNode
  /** Before the title: a PersonAvatar or a Thumbnail of the record. */
  leading?: ReactNode
  /** What people look for first on a record, in one row under the title. Two to five. */
  facts?: { id?: string; label: string; value: ReactNode }[]
  /** At most one primary button. */
  actions?: ReactNode
  back?: { href: string; label: string; renderLink: RenderLink }
  /** 2 or 3 where the page already has its h1, such as a record inside a page. */
  level?: 1 | 2 | 3 // default 1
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
