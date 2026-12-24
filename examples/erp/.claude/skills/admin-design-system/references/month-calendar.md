# Month calendar

A month of events. In a narrow place it becomes a list by day.

Item: `month-calendar`

## Imports

- `@/components/month-calendar`: `MonthCalendarProps`, `MonthCalendar`, `EventList`
- `@/lib/calendar-model`: `addIsoDays`, `addMonths`, `firstDayOfWeek`, `monthWeeks`, `CalendarEvent`, `byTime`

## Rules

- Each kind of event keeps one colour. The page adds the legend and the buttons for another month, as in the example.
- A day with more than three events shows two and a link to all of them.
- Weeks start on the day that is usual in the region of `locale`.

## Example: Basic

```tsx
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
```

## Props and functions

`?` marks an optional one.

```ts
/** A month of events. Where seven columns do not fit it is a list by day. */
<MonthCalendar> {
  label: string
  /** "2026-12" */
  month: string
  events: CalendarEvent[]
  /** ISO date. */
  today: string
  /** An Intl tag. It also says which day a week starts on. */
  locale: string
  onOpenEvent: (id: string) => void
  onAdd: (day: string) => void
  onShowDay: (day: string) => void
  labels: { add: (day: string) => string; more: (count: number) => string; empty: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** The same events by day, for a small screen or a week's plan. */
<EventList> {
  label: string
  events: CalendarEvent[]
  locale: string
  onOpenEvent: (id: string) => void
  empty: string
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

addIsoDays(day: string, count: number): string

/** "2026-12" and -1 give "2026-11". */
addMonths(month: string, count: number): string

/** 1 is Monday, 7 is Sunday. Monday where the browser does not know. */
firstDayOfWeek(locale: string): number

/** The weeks that cover a month, as ISO dates. `firstDay` is 1 for Monday to 7 for Sunday. */
monthWeeks(month: string, firstDay: number = 1): string[][]

byTime(a: CalendarEvent, b: CalendarEvent): number

interface CalendarEvent {
  id: string
  title: string
  /** ISO date, no time part. */
  date: string
  /** "09:30". An event without one lasts all day and comes first. */
  time?: string
  /** One number per calendar or kind. */
  color: 1 | 2 | 3 | 4 | 5
}
```
