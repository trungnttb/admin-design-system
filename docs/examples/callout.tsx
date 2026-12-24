import { useState } from "react"

import { Callout } from "@/components/callout"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [open, setOpen] = useState(true)
  return (
    <div className="grid w-full gap-3">
      <Callout tone="warning" title="3 nhà cung cấp chưa có mã số thuế" action={<Button data-testid="supplier-tax-fix" variant="outline">Bổ sung</Button>}>
        Đơn mua của các nhà cung cấp này chưa xuất được hóa đơn.
      </Callout>
      <Callout tone="danger" title="Kỳ tháng 11 đã khóa sổ">
        Chỉ kế toán trưởng mở lại được kỳ này.
      </Callout>
      {open && (
        <Callout title="Từ 01/01/2027 đơn trên 50 triệu cần hai người duyệt" onDismiss={() => setOpen(false)} labels={uiLabels.vi.callout} />
      )}
    </div>
  )
}
