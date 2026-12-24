import { useState } from "react"

import { DetailList, DetailPanel } from "@/components/detail-panel"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button data-testid="order-view" variant="outline" onClick={() => setOpen(true)}>
        Xem đơn PO-1042
      </Button>
      <DetailPanel
        open={open}
        onClose={() => setOpen(false)}
        title="Thép Minh Khoa"
        description="PO-1042"
        labels={uiLabels.vi.detailPanel}
        footer={
          <>
            <Button data-testid="order-reject" variant="outline">Từ chối</Button>
            <Button data-testid="order-approve">Duyệt đơn</Button>
          </>
        }
      >
        <DetailList
          items={[
            { label: "Số tiền", value: "186.400.000 VND" },
            { label: "Người tạo", value: "Lê Quang Huy" },
            { label: "Bộ phận", value: "Sản xuất" },
            { label: "Cần trước", value: "28/12/2026" },
          ]}
        />
      </DetailPanel>
    </>
  )
}
