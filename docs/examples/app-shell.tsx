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
