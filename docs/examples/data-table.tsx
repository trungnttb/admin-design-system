import { useState } from "react"

import { DataTable, type DataTableColumn, type DataTableSort } from "@/components/data-table"
import { EmptyState } from "@/components/page-states"
import { formatNumber } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

const VENDORS = ["Thép Minh Khoa", "Bao bì Lộc Thịnh", "Điện lạnh Tân Việt Hà", "Hóa chất Đông Lâm"]
const ORDERS = Array.from({ length: 12 }, (_, index) => ({ code: `PO-${1042 + index}`, vendor: VENDORS[index % 4], amount: (index * 37 + 11) * 100_000 }))

const COLUMNS: DataTableColumn<(typeof ORDERS)[number]>[] = [
  { id: "code", label: "Mã đơn", cell: (row) => row.code, compare: (a, b) => a.code.localeCompare(b.code) },
  { id: "vendor", label: "Nhà cung cấp", rowHeader: true, cell: (row) => row.vendor, compare: (a, b) => a.vendor.localeCompare(b.vendor, "vi") },
  { id: "amount", label: "Số tiền", align: "right", cell: (row) => `${formatNumber(row.amount, "vi-VN")} VND`, compare: (a, b) => a.amount - b.amount },
]

export default function Example() {
  const [sort, setSort] = useState<DataTableSort | null>(null)
  const [page, setPage] = useState(0)
  return (
    <DataTable
      label="Đơn mua hàng"
      columns={COLUMNS}
      rows={ORDERS}
      rowId={(row) => row.code}
      sort={sort}
      onSortChange={setSort}
      page={page}
      pageSize={5}
      onPageChange={setPage}
      empty={<EmptyState title="Chưa có đơn nào" />}
      labels={uiLabels.vi.dataTable}
    />
  )
}
