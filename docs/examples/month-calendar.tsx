import { useState } from "react"

import { MonthCalendar } from "@/components/month-calendar"
import { PeriodStepper } from "@/components/period-stepper"
import { addMonths } from "@/lib/calendar-model"
import { monthCaption } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"
import { notify } from "@/lib/notify"

const KINDS = [
  { color: 1 as const, label: "Họp" },
  { color: 2 as const, label: "Kiểm kho" },
  { color: 3 as const, label: "Nhận hàng" },
]
const EVENTS = [
  { id: "1", title: "Họp duyệt đơn", date: "2026-12-08", time: "09:30", color: 1 as const },
  { id: "2", title: "Nhận hàng thép", date: "2026-12-10", time: "14:00", color: 3 as const },
  { id: "3", title: "Kiểm kho", date: "2026-12-22", color: 2 as const },
]
const THIS_MONTH = "2026-12"

export default function Example() {
  const [month, setMonth] = useState(THIS_MONTH)
  const name = monthCaption(new Date(`${month}-01T00:00:00`), "vi-VN")
  return (
    <div className="grid w-full gap-3">
      <PeriodStepper
        text={name}
        onPrevious={() => setMonth(addMonths(month, -1))}
        onNext={() => setMonth(addMonths(month, 1))}
        onToday={month === THIS_MONTH ? undefined : () => setMonth(THIS_MONTH)}
        labels={uiLabels.vi.monthStepper}
      />
      <MonthCalendar
        label={`Lịch ${name}`}
        month={month}
        today="2026-12-22"
        locale="vi-VN"
        events={EVENTS}
        onOpenEvent={(id) => notify.info(EVENTS.find((event) => event.id === id)!.title)}
        onAdd={(day) => notify.info(`Thêm sự kiện vào ${day}`)}
        onShowDay={(day) => notify.info(`Xem ngày ${day}`)}
        labels={uiLabels.vi.calendar}
      />
      <ul className="flex flex-wrap gap-4 text-sm text-muted-foreground">
        {KINDS.map(({ color, label }) => (
          <li key={color} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-full" style={{ background: `var(--series-${color})` }} />
            {label}
          </li>
        ))}
      </ul>
    </div>
  )
}
