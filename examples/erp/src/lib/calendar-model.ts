const DAY = 86_400_000

const iso = (time: number) => new Date(time).toISOString().slice(0, 10)

export const addIsoDays = (day: string, count: number) => iso(Date.parse(day) + count * DAY)

/** "2026-12" and -1 give "2026-11". */
export function addMonths(month: string, count: number) {
  const [year, number] = month.split("-").map(Number)
  return iso(Date.UTC(year, number - 1 + count, 1)).slice(0, 7)
}

/** 1 is Monday, 7 is Sunday. Monday where the browser does not know. */
export function firstDayOfWeek(locale: string): number {
  const known = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } }
  return (known.getWeekInfo?.() ?? known.weekInfo)?.firstDay ?? 1
}

/** The weeks that cover a month, as ISO dates. `firstDay` is 1 for Monday to 7 for Sunday. */
export function monthWeeks(month: string, firstDay = 1): string[][] {
  const first = Date.parse(`${month}-01`)
  const start = first - ((new Date(first).getUTCDay() + 7 - (firstDay % 7)) % 7) * DAY
  const end = Date.parse(`${addMonths(month, 1)}-01`)
  const weeks: string[][] = []
  for (let week = start; week < end; week += 7 * DAY) weeks.push(Array.from({ length: 7 }, (_, index) => iso(week + index * DAY)))
  return weeks
}

export interface CalendarEvent {
  id: string
  title: string
  /** ISO date, no time part. */
  date: string
  /** "09:30". An event without one lasts all day and comes first. */
  time?: string
  /** One number per calendar or kind. */
  color: 1 | 2 | 3 | 4 | 5
}

export const byTime = (a: CalendarEvent, b: CalendarEvent) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? ""))
