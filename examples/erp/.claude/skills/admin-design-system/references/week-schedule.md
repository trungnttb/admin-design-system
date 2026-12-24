# Week schedule

A week by time slot: shifts, classes, rooms. Moved, cancelled and special entries have their own icon and word.

Item: `week-schedule`

## Imports

- `@/components/week-schedule`: `ScheduleState`, `ScheduleEntry`, `WeekScheduleProps`, `WeekSchedule`

## Rules

- Rows are time slots, columns are days. For a month use the Month calendar.
- A cancelled entry stays, struck through and marked “Cancelled”, so whoever saw the old plan knows it changed.
- On a narrow screen the table scrolls sideways and the times stay at the left.
- Opening an entry shows a Detail panel, with the schedule still beside it.

## Example: Basic

```tsx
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
```

## Props and functions

`?` marks an optional one.

```ts
/** A week of shifts, classes or rooms by time slot. For events on any day of a month use a MonthCalendar. */
<WeekSchedule> {
  label: string
  /** The columns, in order. The ISO date is the best id. */
  days: { id: string; label: string; note?: string; today?: boolean }[]
  /** The rows, in order. */
  slots: { id: string; label: string }[]
  entries: ScheduleEntry[]
  /** Makes every entry a button. */
  onOpen?: (id: string) => void
  labels: { time: string; today: string; states: Record<ScheduleState, string> }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

type ScheduleState = "moved" | "cancelled" | "special"

interface ScheduleEntry {
  id: string
  /** The id of its day and of its time slot. */
  day: string
  slot: string
  title: string
  /** The room, the person. */
  description?: string
  /** Left out for one that goes on as planned. */
  state?: ScheduleState
}
```
