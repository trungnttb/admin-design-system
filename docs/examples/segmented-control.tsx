import { useState } from "react"

import { SegmentedControl } from "@/components/segmented-control"

const OPTIONS = [
  { value: "all", label: "Tất cả", count: 48 },
  { value: "pending", label: "Chờ duyệt", count: 24 },
  { value: "late", label: "Quá hạn", count: 4 },
] as const

export default function Example() {
  const [status, setStatus] = useState<(typeof OPTIONS)[number]["value"]>("all")
  return <SegmentedControl label="Trạng thái đơn" options={[...OPTIONS]} value={status} onChange={setStatus} />
}
