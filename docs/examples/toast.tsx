import { Button } from "@/components/ui/button"
import { notify } from "@/lib/notify"

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button data-testid="toast-show-success" variant="outline" onClick={() => notify.success("Đã duyệt PO-1042", { label: "Hoàn tác", onClick: () => notify.info("Đã hoàn tác") })}>
        Duyệt đơn
      </Button>
      <Button data-testid="toast-show-error" variant="outline" onClick={() => notify.error("Không gửi được email", { description: "Kiểm tra địa chỉ rồi gửi lại." })}>
        Gửi email
      </Button>
    </div>
  )
}
