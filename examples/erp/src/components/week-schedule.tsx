import { ArrowRightLeft, Ban, Star } from "lucide-react"

import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export type ScheduleState = "moved" | "cancelled" | "special"

export interface ScheduleEntry {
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

const STATES = {
  moved: { icon: ArrowRightLeft, box: "border-warning/40 bg-warning-soft", ink: "text-warning" },
  cancelled: { icon: Ban, box: "border-danger/40 bg-danger-soft", ink: "text-danger" },
  special: { icon: Star, box: "border-success/40 bg-success-soft", ink: "text-success" },
}

export interface WeekScheduleProps extends TestIdProps {
  label: string
  /** The columns, in order. The ISO date is the best id. */
  days: { id: string; label: string; /** "22/12" */ note?: string; today?: boolean }[]
  /** The rows, in order. */
  slots: { id: string; label: string }[]
  entries: ScheduleEntry[]
  /** Makes every entry a button. */
  onOpen?: (id: string) => void
  labels: {
    /** The heading above the times. */
    time: string
    today: string
    states: Record<ScheduleState, string>
  }
  className?: string
}

/** A week of shifts, classes or rooms by time slot. For events on any day of a month use a MonthCalendar. */
export function WeekSchedule({ label, days, slots, entries, onOpen, labels, className, "data-testid": test = "week-schedule" }: WeekScheduleProps) {
  return (
    <div data-testid={test} role="region" aria-label={label} tabIndex={0} className={cn("relative overflow-x-auto rounded-xl border bg-card text-card-foreground focus-visible:outline-2 focus-visible:outline-ring", className)}>
      <table aria-label={label} className="w-full border-separate border-spacing-0 text-sm" style={{ minWidth: `${5 + days.length * 8}rem` }}>
        <thead>
          <tr>
            <th scope="col" className="sticky left-0 z-10 w-20 border-r border-b bg-card px-3 py-2 text-left font-normal text-muted-foreground">
              {labels.time}
            </th>
            {days.map((day) => (
              <th key={day.id} scope="col" aria-current={day.today ? "date" : undefined} data-testid={testId(test, "day", day.id)} className="border-b px-3 py-2 text-left align-top font-medium not-last:border-r">
                <span className="flex flex-wrap items-center gap-x-2">
                  {day.label}
                  {day.today && <span className="rounded-md bg-primary px-1.5 text-xs/5 text-primary-foreground">{labels.today}</span>}
                </span>
                {day.note && <span className="block text-xs font-normal text-muted-foreground tabular-nums">{day.note}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {slots.map((slot) => (
            <tr key={slot.id} className="group/row">
              <th scope="row" className="sticky left-0 z-10 border-r border-b bg-card px-3 py-2 text-left align-top font-normal whitespace-nowrap text-muted-foreground tabular-nums group-last/row:border-b-0">
                {slot.label}
              </th>
              {days.map((day) => {
                const here = entries.filter((entry) => entry.day === day.id && entry.slot === slot.id)
                return (
                  <td key={day.id} data-testid={testId(test, "cell", day.id, slot.id)} className="h-16 border-b p-1.5 align-top group-last/row:border-b-0 not-last:border-r">
                    {here.length > 0 && (
                      <ul className="grid gap-1.5">
                        {here.map((entry) => (
                          <li key={entry.id}>
                            <Entry entry={entry} test={testId(test, "entry", entry.id)} state={entry.state && labels.states[entry.state]} onOpen={onOpen} />
                          </li>
                        ))}
                      </ul>
                    )}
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

function Entry({ entry, test, state, onOpen }: { entry: ScheduleEntry; test: string; state?: string; onOpen?: (id: string) => void }) {
  const look = entry.state && STATES[entry.state]
  const Icon = look?.icon
  const frame = cn("grid w-full gap-0.5 rounded-md border px-2 py-1.5 text-left", look?.box ?? "border-border bg-muted")
  const content = (
    <>
      <span className={cn("font-medium break-words text-foreground", entry.state === "cancelled" && "line-through")}>{entry.title}</span>
      {entry.description && <span className="text-xs text-foreground">{entry.description}</span>}
      {look && Icon && (
        <span className={cn("flex items-center gap-1 text-xs font-medium", look.ink)}>
          <Icon aria-hidden className="size-3 shrink-0" />
          {state}
        </span>
      )}
    </>
  )
  if (!onOpen) return <div data-testid={test} data-state={entry.state} className={frame}>{content}</div>
  return (
    <button type="button" data-testid={test} data-state={entry.state} className={cn(frame, "cursor-pointer hover:border-ring focus-visible:outline-2 focus-visible:outline-ring")} onClick={() => onOpen(entry.id)}>
      {content}
    </button>
  )
}
