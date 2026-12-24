# App shell

The frame of every admin screen: sidebar, top bar and content. Works with any router.

Item: `app-shell`

## Imports

- `@/components/app-shell`: `ShellNavItem`, `ShellNavGroup`, `AppShellProps`, `AppShell`
- `@/lib/link`, types only: `RenderLink`, `RenderLinkProps`

## Rules

- A number beside a menu item counts the work that waits for this person.
- A part with many pages, such as settings, has a menu of its own in place of the main one. Its first line is “Back to main menu”.
- A page's own actions go beside its title, not in the top bar.
- Under 768px the sidebar becomes a drawer.

## Example: Basic

```tsx
import { Boxes, FileText, LayoutDashboard, Settings } from "lucide-react"

import { AppShell } from "@/components/app-shell"
import { PageHeader } from "@/components/page-header"
import { EmptyState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { useAppearance } from "@/hooks/use-appearance"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const { appearance, setOption } = useAppearance()
  return (
    <AppShell
      {...appearance}
      onSidebarModeChange={(mode) => setOption("sidebarMode", mode)}
      brand={{ name: "Kho Minh Khoa", caption: "Quản lý kho", href: "#", mark: <Boxes aria-hidden className="size-4" /> }}
      nav={[
        {
          label: "Công việc",
          items: [
            { href: "#", label: "Tổng quan", icon: LayoutDashboard },
            { href: "#orders", label: "Đơn mua hàng", icon: FileText, badge: 12, active: true },
          ],
        },
        { label: "Hệ thống", items: [{ href: "#settings", label: "Cài đặt", icon: Settings }] },
      ]}
      user={{ name: "Phạm Gia Linh", caption: "Trưởng phòng mua hàng", initials: "GL" }}
      userMenu={<DropdownMenuItem data-testid="user-sign-out">Đăng xuất</DropdownMenuItem>}
      breadcrumb={[{ label: "Công việc", href: "#" }, { label: "Đơn mua hàng" }]}
      renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      labels={uiLabels.vi.appShell}
    >
      <PageHeader title="Đơn mua hàng" description="12 đơn đang chờ duyệt" actions={<Button data-testid="order-add">Tạo đơn</Button>} />
      <div className="mt-6 rounded-xl border bg-card">
        <EmptyState title="Nội dung của trang đặt ở đây" />
      </div>
    </AppShell>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
<AppShell> {
  brand: { name: string; caption?: string; href: string; mark: ReactNode }
  nav: ShellNavGroup[]
  /** While the page belongs to a part of the app with a menu of its own, that menu takes the place of `nav`. Work it out from the address, so that a link into the part opens with the right menu. Going back only changes the menu, not the page. */
  submenu?: { id: string; title: string; nav: ShellNavGroup[] }
  user?: { name: string; caption?: string; initials: string }
  /** DropdownMenuItems for the person signed in: profile, sign out. */
  userMenu?: ReactNode
  /** From the top down. The last one is this page. */
  breadcrumb: { label: string; href?: string }[]
  /** Controls at the right of the top bar. */
  actions?: ReactNode
  /** The matching options from useAppearance(), or fixed values. */
  layout?: "centered" | "full" // default "full"
  navbar?: "sticky" | "floating" | "static" // default "sticky"
  sidebarVariant?: "sidebar" | "inset" | "floating" // default "sidebar"
  sidebarMode?: "expanded" | "icon" | "hidden" // default "expanded"
  onSidebarModeChange: (mode: "expanded" | "icon" | "hidden") => void
  /** Returns the router's own link, for example ({ href, ...rest }) => <Link to={href} {...rest} />. */
  renderLink: RenderLink
  labels: { menu?: string; toggleSidebar: string; breadcrumb: string; skipToContent: string; backToMenu?: string }
  children: ReactNode
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

interface ShellNavGroup {
  label: string
  items: ShellNavItem[]
}

/** Returns the router's own link: ({ href, ...rest }) => <Link to={href} {...rest} /> */
type RenderLink = (props: RenderLinkProps) => ReactElement

interface ShellNavItem {
  href: string
  label: string
  icon: LucideIcon
  badge?: ReactNode
  active?: boolean
  /** Pages under this one. They show while this item or one of them is active. */
  items?: { href: string; label: string; active?: boolean }[]
  /** The id of the submenu this item leads to, such as "settings". */
  submenu?: string
}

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
