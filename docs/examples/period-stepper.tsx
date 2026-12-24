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
