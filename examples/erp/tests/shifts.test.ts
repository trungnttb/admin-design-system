import assert from "node:assert/strict"
import { test } from "node:test"

import {
  membersOf,
  mondayOf,
  shiftsOf,
  workDays,
} from "../src/screens/data/shifts.ts"

test("any day leads to the Monday of its week, also over a new year", () => {
  assert.equal(mondayOf("2026-12-21"), "2026-12-21")
  assert.equal(mondayOf("2026-12-27"), "2026-12-21")
  assert.equal(mondayOf("2027-01-01"), "2026-12-28")
})

test("a week has six work days, with one shift on Saturday", () => {
  const shifts = shiftsOf("2026-12-21")
  assert.equal(workDays("2026-12-21").at(-1), "2026-12-26")
  assert.equal(shifts.length, 16)
  assert.equal(new Set(shifts.map(({ id }) => id)).size, 16)
  assert.equal(shifts.filter(({ day }) => day === "2026-12-26").length, 1)
})

test("a team keeps its slot for a week, and has another one the week after", () => {
  const morning = (monday: string) =>
    new Set(
      shiftsOf(monday)
        .filter(({ slot }) => slot === "morning")
        .map(({ team }) => team)
    )
  assert.equal(morning("2026-12-21").size, 1)
  assert.notDeepEqual(morning("2026-12-21"), morning("2026-12-28"))
})

test("nobody is in two teams", () => {
  const people = Array.from({ length: 24 }, (_, index) => index)
  const all = (["A", "B", "C"] as const).flatMap((team) =>
    membersOf(team, people)
  )
  assert.equal(new Set(all).size, 12)
})
