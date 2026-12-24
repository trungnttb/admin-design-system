import { EmptyState, ErrorState, LoadingState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

export default function Example() {
  return (
    <div className="grid w-full gap-4 [&>*]:rounded-xl [&>*]:border [&>*]:bg-card">
      <div>
        <EmptyState title="Chưa có đơn nào" description="Tạo đơn đầu tiên để gửi duyệt.">
          <Button data-testid="order-add">Tạo đơn</Button>
        </EmptyState>
      </div>
      <div>
        <ErrorState title="Không tải được danh sách đơn" description="Kiểm tra kết nối mạng rồi thử lại." retry={{ label: uiLabels.vi.retry, onClick: () => notify.info("Đang tải lại") }} />
      </div>
      <div className="p-4">
        <LoadingState label={uiLabels.vi.loading} />
      </div>
    </div>
  )
}
