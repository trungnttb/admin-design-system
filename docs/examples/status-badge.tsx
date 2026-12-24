import { CircleCheck, CircleDashed, Clock, TriangleAlert } from "lucide-react"

import { StatusBadge } from "@/components/status-badge"

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusBadge tone="neutral" icon={CircleDashed}>
        Chờ duyệt
      </StatusBadge>
      <StatusBadge tone="success" icon={CircleCheck}>
        Đã duyệt
      </StatusBadge>
      <StatusBadge tone="warning" icon={TriangleAlert}>
        Vượt ngân sách 8%
      </StatusBadge>
      <StatusBadge tone="danger" icon={Clock}>
        Quá hạn duyệt 2 ngày
      </StatusBadge>
    </div>
  )
}
