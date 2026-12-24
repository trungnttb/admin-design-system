import { addIsoDays } from "../../lib/calendar-model.ts"

export const SLOTS = ["morning", "afternoon", "night"] as const
export type Slot = (typeof SLOTS)[number]
export const SLOT_HOURS: Record<Slot, string> = {
  morning: "06:00",
  afternoon: "14:00",
  night: "22:00",
}
export const PRESENCE = ["present", "late", "absent"] as const
export type Presence = (typeof PRESENCE)[number]

const TEAMS = ["A", "B", "C"] as const
const TEAM_SIZE = 4

export interface Shift {
  /** The day and the slot, which no two shifts share. */
  id: string
  day: string
  slot: Slot
  team: (typeof TEAMS)[number]
  state?: "moved" | "cancelled" | "special"
}

/** The Monday of the week a day is in. */
export const mondayOf = (day: string) =>
  addIsoDays(day, -((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7))

/** Monday to Saturday. */
export const workDays = (monday: string) =>
  Array.from({ length: 6 }, (_, index) => addIsoDays(monday, index))

const CHANGES: Record<string, Shift["state"]> = {
  "2026-12-22-afternoon": "moved",
  "2026-12-24-night": "cancelled",
  "2026-12-26-morning": "special",
}

/** Stands in for a server. The teams change slots every week. */
export function shiftsOf(monday: string): Shift[] {
  const week = Math.round(Date.parse(monday) / (7 * 86_400_000))
  return workDays(monday).flatMap((day, dayIndex) =>
    SLOTS.filter((slot) => dayIndex < 5 || slot === "morning").map((slot) => {
      const id = `${day}-${slot}`
      return {
        id,
        day,
        slot,
        team: TEAMS[(week + SLOTS.indexOf(slot)) % TEAMS.length],
        state: CHANGES[id],
      }
    })
  )
}

/** The people of a team, out of the whole list. */
export const membersOf = <Person>(team: Shift["team"], people: Person[]) => {
  const first = TEAMS.indexOf(team) * TEAM_SIZE
  return people.slice(first, first + TEAM_SIZE)
}
