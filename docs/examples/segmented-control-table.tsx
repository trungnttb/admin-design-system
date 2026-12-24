import { useState } from "react"

import { DataTable } from "@/components/data-table"
import { FormBar } from "@/components/form-layout"
import { EmptyState } from "@/components/page-states"
import { SegmentedControl } from "@/components/segmented-control"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

type Presence = "present" | "late" | "absent"
interface Worker {
  id: string
  name: string
  presence: Presence | null
  note: string
}

const START: Worker[] = [
  { id: "NV-014", name: "Lê Quang Huy", presence: "present", note: "" },
  { id: "NV-021", name: "Phạm Thu Hà", presence: "late", note: "Kẹt xe, báo trước 15 phút" },
  { id: "NV-033", name: "Đỗ Minh Châu", presence: null, note: "" },
]

export default function Example() {
  const [workers, setWorkers] = useState(START)
  const change = (id: string, next: Partial<Worker>) => setWorkers((all) => all.map((worker) => (worker.id === id ? { ...worker, ...next } : worker)))
  const missing = workers.filter((worker) => !worker.presence).length
  return (
    <form
      className="w-full"
      onSubmit={(event) => {
        event.preventDefault()
        notify.success(`Đã lưu điểm danh ${workers.length} người`)
      }}
    >
      <DataTable
        label="Điểm danh ca sáng 23/12/2026"
        data-testid="attendance"
        rows={workers}
        rowId={(worker) => worker.id}
        rowTone={(worker) => (worker.presence ? undefined : "warning")}
        sort={null}
        onSortChange={() => {}}
        page={0}
        onPageChange={() => {}}
        empty={<EmptyState title="Ca này chưa xếp ai" />}
        labels={uiLabels.vi.dataTable}
        columns={[
          { id: "name", label: "Nhân viên", rowHeader: true, cell: (worker) => worker.name },
          {
            id: "presence",
            label: "Điểm danh",
            cell: (worker) => (
              <SegmentedControl<Presence>
                size="sm"
                data-testid={`presence-${worker.id}`}
                label={`Điểm danh ${worker.name}`}
                value={worker.presence}
                onChange={(presence) => change(worker.id, { presence })}
                options={[
                  { value: "present", label: "Có mặt", tone: "success" },
                  { value: "late", label: "Đi trễ", tone: "warning" },
                  { value: "absent", label: "Vắng", tone: "danger" },
                ]}
              />
            ),
          },
          {
            id: "note",
            label: "Ghi chú",
            cell: (worker) => <Input data-testid={`note-${worker.id}`} aria-label={`Ghi chú cho ${worker.name}`} className="min-w-48" value={worker.note} onChange={(event) => change(worker.id, { note: event.target.value })} />,
          },
        ]}
      />
      <div className="mt-4 px-4 pb-4 md:px-6 md:pb-6">
        <FormBar status={missing > 0 ? `Còn ${missing} người chưa điểm danh` : "Đã điểm danh đủ"}>
          <Button type="submit" data-testid="attendance-save" disabled={missing > 0}>
            Lưu điểm danh
          </Button>
        </FormBar>
      </div>
    </form>
  )
}
