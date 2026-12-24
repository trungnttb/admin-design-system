import assert from "node:assert/strict"
import { test } from "node:test"

import { addMonths, byTime, monthWeeks } from "../registry/calendar-model.ts"
import { pageNumbers, readPage } from "../registry/page-numbers.ts"
import { initialsOf } from "../registry/person-name.ts"

test("a month is drawn in whole weeks from Monday", () => {
  const weeks = monthWeeks("2026-12")
  assert.equal(weeks[0][0], "2026-11-30")
  assert.equal(weeks.at(-1)![6], "2027-01-03")
  assert.ok(weeks.every((week) => week.length === 7))
  assert.equal(monthWeeks("2027-02").length, 4, "February 2027 fills exactly four weeks")
  assert.equal(monthWeeks("2028-02").flat().filter((day) => day.startsWith("2028-02")).length, 29)
})

test("months go over the end of a year", () => {
  assert.equal(addMonths("2026-12", 1), "2027-01")
  assert.equal(addMonths("2027-01", -1), "2026-12")
})

test("an event for the whole day comes before the timed ones of that day", () => {
  const event = (id: string, date: string, time?: string) => ({ id, title: id, date, time, color: 1 as const })
  assert.deepEqual([event("b", "2026-12-02", "09:00"), event("c", "2026-12-03"), event("a", "2026-12-02")].sort(byTime).map(({ id }) => id), ["a", "b", "c"])
})

test("initials are the last two words of a name", () => {
  assert.equal(initialsOf("Lê Quang Huy"), "QH")
  assert.equal(initialsOf("  đặng ánh "), "ĐÁ")
  assert.equal(initialsOf("Linh"), "L")
  assert.equal(initialsOf(""), "")
})

test("page buttons keep the first, the last and the neighbours, in seven places", () => {
  assert.deepEqual(pageNumbers(0, 3), [0, 1, 2])
  assert.deepEqual(pageNumbers(0, 30), [0, 1, 2, 3, 4, "gap", 29])
  assert.deepEqual(pageNumbers(14, 30), [0, "gap", 13, 14, 15, "gap", 29])
  assert.deepEqual(pageNumbers(29, 30), [0, "gap", 25, 26, 27, 28, 29])
  for (let count = 8; count < 20; count++)
    for (let page = 0; page < count; page++) {
      const shown = pageNumbers(page, count)
      assert.equal(shown.length, 7)
      assert.ok(shown.includes(page))
      // A gap that stands for one page would take the room of its button.
      shown.forEach((item, index) => item === "gap" && assert.ok(Number(shown[index + 1]) - Number(shown[index - 1]) > 2, `${page} of ${count}`))
    }
})

test("a typed page is counted from one and stays within the list", () => {
  assert.equal(readPage("1", 9), 0)
  assert.equal(readPage(" 4 ", 9), 3)
  assert.equal(readPage("99", 9), 8)
  assert.equal(readPage("0", 9), null)
  assert.equal(readPage("", 9), null)
  assert.equal(readPage("-2", 9), null)
})
