import { useState } from "react"

import { TreeView } from "@/components/tree-view"

const GROUPS = [
  {
    id: "raw",
    label: "Nguyên liệu",
    count: 48,
    children: [
      {
        id: "steel",
        label: "Thép",
        count: 31,
        children: [
          { id: "plate", label: "Thép tấm", count: 12 },
          { id: "box", label: "Thép hộp", count: 19 },
        ],
      },
      { id: "chemicals", label: "Hóa chất", count: 17 },
    ],
  },
  { id: "packaging", label: "Bao bì", count: 22 },
]

export default function Example() {
  const [selected, setSelected] = useState<string | null>("plate")
  return (
    <div className="w-full max-w-xs rounded-xl border bg-card p-2">
      <TreeView label="Nhóm hàng" nodes={GROUPS} selected={selected} onSelect={setSelected} defaultOpen={["raw", "steel"]} />
    </div>
  )
}
