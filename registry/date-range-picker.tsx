import { CalendarDays } from "lucide-react"
import { useState, type ComponentProps } from "react"
import type { DateRange as DayRange } from "react-day-picker"

import { CalendarDay } from "@/components/calendar-day"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { formatDate, isoToLocalDate, localDateToIso, monthCaption, shortWeekday } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

/** Both days are included. ISO dates, YYYY-MM-DD. */
export interface DateRange {
  from: string
  to: string
}

export interface DateRangePickerProps extends TestIdProps {
  value: DateRange | null
  onChange: (value: DateRange | null) => void
  /** The ranges people ask for most, first. */
  presets: { /** Names the preset for tests. Without it its place in the list does. */ id?: string; label: string; range: DateRange }[]
  locale: string
  calendarLocale?: ComponentProps<typeof Calendar>["locale"]
  labels: { name: string; any: string }
  className?: string
}

export function DateRangePicker({ value, onChange, presets, locale, calendarLocale, labels, className, "data-testid": test = "date-range-picker" }: DateRangePickerProps) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<DayRange | undefined>()
  const same = (range: DateRange) => range.from === value?.from && range.to === value.to
  const preset = presets.find((item) => same(item.range))
  const text = preset?.label ?? (value ? `${formatDate(value.from, locale)} – ${formatDate(value.to, locale)}` : labels.any)

  function choose(range: DateRange | null) {
    onChange(range)
    setOpen(false)
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setDraft(value ? { from: isoToLocalDate(value.from), to: isoToLocalDate(value.to) } : undefined)
        setOpen(next)
      }}
    >
      <PopoverTrigger render={<Button type="button" variant="outline" data-testid={test} aria-label={`${labels.name}: ${text}`} className={cn("font-normal tabular-nums", className)} />}>
        <CalendarDays aria-hidden data-icon="inline-start" className="text-muted-foreground" />
        {text}
      </PopoverTrigger>
      <PopoverContent data-testid={testId(test, "menu")} aria-label={labels.name} align="start" className="flex w-auto flex-col gap-0 p-0 sm:flex-row">
        <div className="flex flex-wrap gap-1 border-b p-2 sm:w-40 sm:flex-col sm:border-r sm:border-b-0">
          {[{ id: "any", label: labels.any, range: null }, ...presets].map((item, index) => {
            const active = item.range ? same(item.range) : value === null
            return (
              <Button type="button" key={item.label} data-testid={testId(test, "preset", item.id ?? index)} variant={active ? "secondary" : "ghost"} aria-pressed={active} className="justify-start" onClick={() => choose(item.range)}>
                {item.label}
              </Button>
            )
          })}
        </div>
        <Calendar
          mode="range"
          components={{ DayButton: CalendarDay }}
          locale={calendarLocale}
          formatters={{ formatWeekdayName: (day) => shortWeekday(day, locale), formatCaption: (day) => monthCaption(day, locale) }}
          defaultMonth={draft?.from}
          selected={draft}
          onSelect={(_, day) => {
            // The first click starts a new range, the second one ends it, in either direction.
            if (!draft?.from || draft.to) return setDraft({ from: day, to: undefined })
            const [from, to] = day < draft.from ? [day, draft.from] : [draft.from, day]
            choose({ from: localDateToIso(from), to: localDateToIso(to) })
          }}
        />
      </PopoverContent>
    </Popover>
  )
}
