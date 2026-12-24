import { useState } from "react"

import { ConfirmDialog } from "@/components/confirm-dialog"
import { Button } from "@/components/ui/button"
import { notify } from "@/lib/notify"

export default function Example() {
  const [asking, setAsking] = useState(false)
  return (
    <>
      <Button data-testid="draft-remove" variant="outline" onClick={() => setAsking(true)}>
        Xóa đơn nháp
      </Button>
      <ConfirmDialog
        open={asking}
        tone="danger"
        title="Xóa đơn nháp PO-1050?"
        description="Đơn và 3 file đính kèm sẽ bị xóa hẳn, không lấy lại được."
        labels={{ confirm: "Xóa đơn", cancel: "Giữ lại" }}
        onCancel={() => setAsking(false)}
        onConfirm={() => {
          setAsking(false)
          notify.success("Đã xóa PO-1050")
        }}
      />
    </>
  )
}
