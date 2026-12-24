import { Plus } from "lucide-react"

import { byTime, firstDayOfWeek, monthWeeks, type CalendarEvent } from "@/lib/calendar-model"
import { gregorian } from "@/lib/form-values"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface MonthCalendarProps extends TestIdProps {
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
}

const SHOWN = 3

const format = (locale: string, options: Intl.DateTimeFormatOptions) => {
  const formatter = new Intl.DateTimeFormat(gregorian(locale), { ...options, timeZone: "UTC" })
  return (day: string) => formatter.format(new Date(day))
}

/** A month of events. Where seven columns do not fit it is a list by day. */
export function MonthCalendar({ label, month, events, today, locale, onOpenEvent, onAdd, onShowDay, labels, className, "data-testid": test = "month-calendar" }: MonthCalendarProps) {
  const weeks = monthWeeks(month, firstDayOfWeek(locale))
  const weekday = format(locale, { weekday: "short" })
  const fullDay = format(locale, { weekday: "long", day: "numeric", month: "long" })
  const sorted = events.toSorted(byTime)
  return (
    <div data-testid={test} className={cn("@container", className)}>
      <div className="@2xl:hidden">
        <EventList data-testid={testId(test, "list")} label={label} events={sorted.filter((event) => event.date.startsWith(month))} locale={locale} onOpenEvent={onOpenEvent} empty={labels.empty} />
      </div>
      <table aria-label={label} className="hidden w-full table-fixed border-separate border-spacing-0 overflow-hidden rounded-xl border bg-card text-sm @2xl:table">
        <thead>
          <tr>
            {weeks[0].map((day) => (
              <th key={day} scope="col" className="h-9 border-b font-medium text-muted-foreground not-last:border-r">
                {weekday(day)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week) => (
            <tr key={week[0]} className="group/week">
              {week.map((day) => {
                const own = sorted.filter((event) => event.date === day)
                const inMonth = day.startsWith(month)
                return (
                  <td key={day} data-testid={testId(test, "day", day)} className={cn("group/day h-28 border-b p-1.5 align-top group-last/week:border-b-0 not-last:border-r", !inMonth && "bg-muted/50")}>
                    <div className="mb-1 flex items-center justify-between">
                      <span
                        aria-current={day === today ? "date" : undefined}
                        className={cn("grid size-6 place-items-center rounded-full text-xs tabular-nums", !inMonth && "text-muted-foreground", day === today && "bg-primary font-semibold text-primary-foreground")}
                      >
                        {Number(day.slice(8))}
                      </span>
                      <button
                        type="button"
                        data-testid={testId(test, "add", day)}
                        aria-label={labels.add(fullDay(day))}
                        title={labels.add(fullDay(day))}
                        className="grid size-6 place-items-center rounded-md text-muted-foreground opacity-0 group-hover/day:opacity-100 [@media(hover:none)]:opacity-100 hover:bg-muted hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring"
                        onClick={() => onAdd(day)}
                      >
                        <Plus aria-hidden className="size-3.5" />
                      </button>
                    </div>
                    <ul className="grid grid-cols-1 gap-1">
                      {own.slice(0, own.length > SHOWN ? SHOWN - 1 : SHOWN).map((event) => (
                        <li key={event.id}>
                          <EventButton test={testId(test, "event", event.id)} event={event} onClick={() => onOpenEvent(event.id)} />
                        </li>
                      ))}
                      {own.length > SHOWN && (
                        <li>
                          <button type="button" data-testid={testId(test, "more", day)} className="rounded-sm px-1.5 text-xs text-muted-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring" onClick={() => onShowDay(day)}>
                            {labels.more(own.length - SHOWN + 1)}
                          </button>
                        </li>
                      )}
                    </ul>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function EventButton({ test, event, onClick }: { test: string; event: CalendarEvent; onClick: () => void }) {
  return (
    <button
      type="button"
      data-testid={test}
      title={event.title}
      onClick={onClick}
      style={{ borderColor: `var(--series-${event.color})`, background: `color-mix(in oklab, var(--series-${event.color}) 14%, var(--card))` }}
      className="flex w-full items-baseline gap-1 rounded-sm border-l-3 px-1.5 py-0.5 text-left text-xs focus-visible:outline-2 focus-visible:outline-ring"
    >
      {event.time && <span className="shrink-0 tabular-nums">{event.time}</span>}
      <span className="truncate font-medium">{event.title}</span>
    </button>
  )
}

/** The same events by day, for a small screen or a week's plan. */
export function EventList({ label, events, locale, onOpenEvent, empty, className, "data-testid": test = "event-list" }: { label: string; events: CalendarEvent[]; locale: string; onOpenEvent: (id: string) => void; empty: string; className?: string } & TestIdProps) {
  const fullDay = format(locale, { weekday: "long", day: "numeric", month: "long" })
  const days = [...new Set(events.map((event) => event.date))]
  if (days.length === 0) return <p className="py-6 text-center text-sm text-muted-foreground">{empty}</p>
  return (
    <ol aria-label={label} data-testid={test} className={cn("grid gap-4", className)}>
      {days.map((day) => (
        <li key={day} className="grid gap-1.5">
          <h3 className="text-sm font-medium">{fullDay(day)}</h3>
          <ul className="grid grid-cols-1 gap-1">
            {events
              .filter((event) => event.date === day)
              .map((event) => (
                <li key={event.id}>
                  <EventButton test={testId(test, "event", event.id)} event={event} onClick={() => onOpenEvent(event.id)} />
                </li>
              ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}
