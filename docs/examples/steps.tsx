import { Steps } from "@/components/steps"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  return (
    <Steps
      className="w-full"
      label="Tiến độ duyệt"
      labels={uiLabels.vi.steps}
      steps={[
        { id: "create", label: "Tạo đơn", description: "Lê Quang Huy, 14/12", state: "done" },
        { id: "manager", label: "Trưởng phòng", description: "Phạm Gia Linh, 15/12", state: "done" },
        { id: "finance", label: "Kế toán", description: "Hạn 24/12", state: "current" },
        { id: "order", label: "Đặt hàng", state: "todo" },
      ]}
    />
  )
}
