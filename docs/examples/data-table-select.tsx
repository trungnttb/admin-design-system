import { useState } from "react"

import { DataTable } from "@/components/data-table"
import { EmptyState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const ORDERS = [
  { code: "PO-1042", vendor: "Thép Minh Khoa", closed: false },
  { code: "PO-1043", vendor: "Bao bì Lộc Thịnh", closed: false },
  { code: "PO-1044", vendor: "Hóa chất Đông Lâm", closed: true },
]

export default function Example() {
  const [selected, setSelected] = useState<ReadonlySet<string>>(new Set(["PO-1042"]))
  const approve = () => {
    // The button is not `disabled`, which would drop the keyboard focus once the selection is cleared.
    if (selected.size === 0) return
    notify.success(`Đã duyệt ${selected.size} đơn`)
    setSelected(new Set())
  }
  return (
    <DataTable
      label="Đơn chờ duyệt"
      columns={[
        { id: "code", label: "Mã đơn", cell: (row) => row.code },
        { id: "vendor", label: "Nhà cung cấp", rowHeader: true, cell: (row) => row.vendor },
        { id: "state", label: "Trạng thái", cell: (row) => (row.closed ? "Đã đóng" : "Chờ duyệt") },
      ]}
      rows={ORDERS}
      rowId={(row) => row.code}
      selection={{ selected, onChange: setSelected, canSelect: (row) => !row.closed }}
      toolbar={
        <Button data-testid="orders-approve-selected" aria-disabled={selected.size === 0} onClick={approve}>
          Duyệt {selected.size} đơn
        </Button>
      }
      sort={null}
      onSortChange={() => {}}
      page={0}
      onPageChange={() => {}}
      empty={<EmptyState title="Không còn đơn nào chờ duyệt" />}
      labels={uiLabels.vi.dataTable}
    />
  )
}
