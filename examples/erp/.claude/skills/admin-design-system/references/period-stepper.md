# Period stepper

Buttons to go one week, month or year back or forward, and one back to the current period.

Item: `period-stepper`

## Imports

- `@/components/period-stepper`: `PeriodStepperProps`, `PeriodStepper`

## Rules

- For pages that always show one period: a calendar, a timesheet, a payroll. For any range of days use a Date range picker.
- Keep the period in the URL, so that it can be shared.
- Where there is nothing earlier or later, leave out `onPrevious` or `onNext` and the button turns grey.

## Example: Basic

```tsx
import { useState } from "react"

import { PeriodStepper } from "@/components/period-stepper"
import { addMonths } from "@/lib/calendar-model"
import { monthCaption } from "@/lib/form-values"
import { uiLabels } from "@/lib/labels"

const THIS_MONTH = "2026-12"

export default function Example() {
  const [month, setMonth] = useState(THIS_MONTH)
  return (
    <PeriodStepper
      text={monthCaption(new Date(`${month}-01T00:00:00`), "vi-VN")}
      onPrevious={() => setMonth(addMonths(month, -1))}
      onNext={month < THIS_MONTH ? () => setMonth(addMonths(month, 1)) : undefined}
      onToday={month === THIS_MONTH ? undefined : () => setMonth(THIS_MONTH)}
      labels={uiLabels.vi.monthStepper}
    />
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Moves a page one week, month or year at a time. The caller holds the period, so it can live in the URL. */
<PeriodStepper> {
  /** The period in view: "Tháng 12 năm 2026", "22/12 – 28/12/2026". */
  text: string
  /** Leave out when there is nothing earlier. */
  onPrevious?: () => void
  /** Leave out when there is nothing later. */
  onNext?: () => void
  /** Back to the current period. Leave out while it is in view. */
  onToday?: () => void
  /** Say the unit: "Tháng trước", not "Trước". `name` names the group. */
  labels: { name: string; previous: string; next: string; today: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
