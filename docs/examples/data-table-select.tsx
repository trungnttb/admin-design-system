import { useState } from "react"

import { DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/page-states"
import { SelectionBar } from "@/components/selection-bar"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const ORDERS = [
  { code: "PO-1042", vendor: "Thép Minh Khoa", approved: false },
  { code: "PO-1043", vendor: "Bao bì Lộc Thịnh", approved: false },
  { code: "PO-1044", vendor: "Hóa chất Đông Lâm", approved: true },
]

export default function Example() {
  const [orders, setOrders] = useState(ORDERS)
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["PO-1042"]))
  const [changed, setChanged] = useState<ReadonlySet<string>>()
  const approve = () => {
    const before = orders
    setOrders(orders.map((order) => (selected.has(order.code) ? { ...order, approved: true } : order)))
    setChanged(selected)
    setSelected(new Set())
    notify.success(`Đã duyệt ${selected.size} đơn`, { label: "Hoàn tác", onClick: () => setOrders(before) })
  }
  return (
    <DataTable
      label="Đơn mua hàng"
      columns={[
        { id: "code", label: "Mã đơn", cell: (row) => row.code },
        { id: "vendor", label: "Nhà cung cấp", rowHeader: true, cell: (row) => row.vendor },
        { id: "state", label: "Trạng thái", cell: (row) => (row.approved ? "Đã duyệt" : "Chờ duyệt") },
      ]}
      rows={orders}
      rowId={(row) => row.code}
      rowName={(row) => `${row.code}, ${row.vendor}`}
      selection={{ selected, onChange: setSelected, canSelect: (row) => !row.approved }}
      changed={changed}
      toolbar={
        <SelectionBar count={selected.size} onClear={() => setSelected(new Set())} labels={uiLabels.vi.selectionBar}>
          <Button data-testid="orders-approve-selected" onClick={approve}>
            Duyệt {selected.size} đơn
          </Button>
        </SelectionBar>
      }
      sort={null}
      onSortChange={() => {}}
      page={0}
      onPageChange={() => {}}
      empty={<EmptyState title="Chưa có đơn mua hàng nào" />}
      labels={uiLabels.vi.dataTable}
    />
  )
}
