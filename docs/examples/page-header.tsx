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
