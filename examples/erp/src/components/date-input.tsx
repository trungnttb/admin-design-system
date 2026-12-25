import { CalendarDays } from "lucide-react"
import { useRef, useState, type ComponentProps } from "react"

import { CalendarDay } from "@/components/calendar-day"
import { Calendar } from "@/components/ui/calendar"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatDate, isIsoDate, isoToLocalDate, localDateToIso, monthCaption, shortWeekday, typedDate } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface DateInputProps extends Omit<ComponentProps<"input">, "value" | "onChange" | "type" | "min" | "max">, TestIdProps {
  /** YYYY-MM-DD, "" when empty, or the text as typed while it is not a date. */
  value: string
  onChange: (value: string) => void
  locale: string
  /** The calendar's language, from react-day-picker/locale. */
  calendarLocale?: ComponentProps<typeof Calendar>["locale"]
  /** First and last day offered in the calendar. Typed dates are checked by the form's schema. */
  min?: string
  max?: string
  labels: { openCalendar: string }
}

/** Type the date or pick it. Typing 22122026 or 22-12-26 works too. */
export function DateInput({ value, onChange, onFocus, onBlur, locale, calendarLocale, min, max, labels, disabled, readOnly, className, "data-testid": test = "date-input", ...props }: DateInputProps) {
  const [draft, setDraft] = useState("")
  const [editing, setEditing] = useState(false)
  const [open, setOpen] = useState(false)
  const calendar = useRef<HTMLDivElement>(null)
  const valid = isIsoDate(value)
  const shown = valid ? formatDate(value, locale) : value
  const selected = valid ? isoToLocalDate(value) : undefined

  return (
    <InputGroup>
      <InputGroupInput
        {...props}
        data-testid={test}
        disabled={disabled}
        readOnly={readOnly}
        inputMode="numeric"
        autoComplete="off"
        className={cn("tabular-nums", className)}
        placeholder={formatDate("2026-12-31", locale)}
        value={editing ? draft : shown}
        onFocus={(event) => {
          setDraft(shown)
          setEditing(true)
          onFocus?.(event)
        }}
        onChange={(event) => {
          setDraft(event.target.value)
          onChange(typedDate(event.target.value, locale))
        }}
        onBlur={(event) => {
          setEditing(false)
          onBlur?.(event)
        }}
      />
      {!readOnly && (
        <InputGroupAddon align="inline-end">
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger render={<InputGroupButton data-testid={testId(test, "open")} size="icon-xs" disabled={disabled} aria-label={labels.openCalendar} title={labels.openCalendar} />}>
              <CalendarDays aria-hidden />
            </PopoverTrigger>
            <PopoverContent
              ref={calendar}
              data-testid={testId(test, "calendar")}
              aria-label={labels.openCalendar}
              align="end"
              className="w-auto p-0"
              // The chosen day or today, not the arrow of the month before it.
              initialFocus={() => calendar.current?.querySelector<HTMLElement>('button[data-day][tabindex="0"]') ?? true}
            >
              <Calendar
                mode="single"
                components={{ DayButton: CalendarDay }}
                locale={calendarLocale}
                formatters={{ formatWeekdayName: (day) => shortWeekday(day, locale), formatCaption: (day) => monthCaption(day, locale) }}
                selected={selected}
                defaultMonth={selected ?? (min ? isoToLocalDate(min) : undefined)}
                disabled={[...(min ? [{ before: isoToLocalDate(min) }] : []), ...(max ? [{ after: isoToLocalDate(max) }] : [])]}
                onSelect={(day) => {
                  if (day) onChange(localDateToIso(day))
                  setOpen(false)
                }}
              />
            </PopoverContent>
          </Popover>
        </InputGroupAddon>
      )}
    </InputGroup>
  )
}
