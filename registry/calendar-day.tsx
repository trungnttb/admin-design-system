import { useEffect, useRef, type ComponentProps } from "react"
import { useDayPicker } from "react-day-picker"

import { CalendarDayButton } from "@/components/ui/calendar"
import { testId, type TestIdProps } from "@/lib/test-id"

export interface CalendarDayProps extends ComponentProps<typeof CalendarDayButton>, TestIdProps {}

/** A day that takes the focus when an arrow key reaches it. shadcn's own day on Base UI does not, so give this one to `Calendar` as `components={{ DayButton: CalendarDay }}`. */
export function CalendarDay({ "data-testid": test = "calendar-day", ...props }: CalendarDayProps) {
  const { dayPickerProps } = useDayPicker()
  const button = useRef<HTMLButtonElement>(null)
  const { focused } = props.modifiers
  useEffect(() => {
    if (focused) button.current?.focus()
  }, [focused])
  // It passes every prop on to its button, but its type does not list `ref`.
  const all = { ...props, ref: button }
  return <CalendarDayButton data-testid={testId(test, props.day.isoDate)} locale={dayPickerProps.locale} {...all} />
}
