import { useState } from "react"

import { Kanban } from "@/components/kanban"
import { uiLabels } from "@/lib/labels"

const COLUMNS = [
  { id: "new", label: "Mới" },
  { id: "quote", label: "Đang hỏi giá" },
  { id: "ordered", label: "Đã đặt hàng" },
]

export default function Example() {
  const [requests, setRequests] = useState([
    { code: "YC-201", vendor: "Thép Minh Khoa", stage: "new" },
    { code: "YC-202", vendor: "Bao bì Lộc Thịnh", stage: "new" },
    { code: "YC-203", vendor: "Kestrel Tooling", stage: "quote" },
  ])
  return (
    <Kanban
      label="Yêu cầu mua hàng"
      columns={COLUMNS}
      cards={requests}
      cardId={(card) => card.code}
      cardName={(card) => card.code}
      columnOf={(card) => card.stage}
      canMove={(card, column) => !(card.stage === "new" && column === "ordered")}
      onMove={(code, stage) => setRequests(requests.map((card) => (card.code === code ? { ...card, stage } : card)))}
      renderCard={(card) => (
        <>
          <p className="font-medium">{card.vendor}</p>
          <p className="text-muted-foreground">{card.code}</p>
        </>
      )}
      labels={uiLabels.vi.kanban}
    />
  )
}
