import { WeekSchedule } from "@/components/week-schedule"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const DAYS = ["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6"].map((label, index) => ({ id: `2026-12-${21 + index}`, label, note: `${21 + index}/12`, today: index === 2 }))
const SLOTS = [
  { id: "am", label: "07:00" },
  { id: "pm", label: "13:00" },
]

export default function Example() {
  return (
    <WeekSchedule
      className="w-full"
      label="Lịch ca xưởng cắt, tuần 21/12 – 25/12/2026"
      days={DAYS}
      slots={SLOTS}
      entries={[
        { id: "1", day: "2026-12-21", slot: "am", title: "Tổ A", description: "Máy cắt 1" },
        { id: "2", day: "2026-12-21", slot: "pm", title: "Tổ B", description: "Máy cắt 1" },
        { id: "3", day: "2026-12-22", slot: "am", title: "Tổ A", description: "Chuyển từ thứ 4", state: "moved" },
        { id: "4", day: "2026-12-23", slot: "pm", title: "Bảo trì máy cắt 2", description: "Cả xưởng nghỉ", state: "special" },
        { id: "5", day: "2026-12-24", slot: "am", title: "Tổ B", description: "Máy cắt 2", state: "cancelled" },
        { id: "6", day: "2026-12-25", slot: "am", title: "Tổ A", description: "Máy cắt 1" },
        { id: "7", day: "2026-12-25", slot: "am", title: "Tổ C", description: "Máy cắt 2" },
      ]}
      onOpen={(id) => notify.info(`Mở ca số ${id}`)}
      labels={uiLabels.vi.weekSchedule}
    />
  )
}
