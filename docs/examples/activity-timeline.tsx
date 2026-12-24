import { CircleCheck, FilePlus, TriangleAlert } from "lucide-react"

import { ActivityTimeline } from "@/components/activity-timeline"

export default function Example() {
  return (
    <ActivityTimeline
      label="Lịch sử đơn PO-1042"
      items={[
        { id: "1", icon: FilePlus, title: "Lê Quang Huy tạo đơn", time: "14/12/2026 09:10" },
        { id: "2", icon: TriangleAlert, tone: "danger", title: "Phạm Gia Linh trả lại đơn", time: "14/12/2026 15:32", body: "Thiếu báo giá thứ hai." },
        { id: "3", icon: CircleCheck, tone: "success", title: "Phạm Gia Linh duyệt đơn", time: "15/12/2026 08:45" },
      ]}
    />
  )
}
