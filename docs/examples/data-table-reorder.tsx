import { useState } from "react"

import { DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/page-states"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [vendors, setVendors] = useState(["Thép Minh Khoa", "Bao bì Lộc Thịnh", "Hóa chất Đông Lâm", "Kestrel Tooling"])
  return (
    <DataTable
      label="Thứ tự ưu tiên"
      columns={[{ id: "name", label: "Nhà cung cấp ưu tiên", rowHeader: true, cell: (row) => row }]}
      rows={vendors}
      rowId={(row) => row}
      reorder={{
        rowName: (row) => row,
        onMove: (id, to) => setVendors((all) => all.filter((row) => row !== id).toSpliced(to, 0, id)),
      }}
      sort={null}
      onSortChange={() => {}}
      page={0}
      onPageChange={() => {}}
      empty={<EmptyState title="Chưa có nhà cung cấp nào" />}
      labels={uiLabels.vi.dataTable}
    />
  )
}
