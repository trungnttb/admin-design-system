import { useState } from "react"

import { InlineEdit } from "@/components/inline-edit"

export default function Example() {
  const [stock, setStock] = useState("120")
  return (
    <div className="flex items-center gap-3 text-sm">
      <span className="text-muted-foreground">Tồn kho tối thiểu</span>
      <InlineEdit
        value={stock}
        onSave={setStock}
        validate={(value) => (/^\d+$/.test(value) ? null : "Nhập số nguyên, ví dụ 120")}
        labels={{ edit: "Sửa tồn kho tối thiểu", failed: "Chưa lưu được. Thử lại." }}
      />
    </div>
  )
}
