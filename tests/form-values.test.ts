import assert from "node:assert/strict"
import { test } from "node:test"

import { firstDayOfWeek, monthWeeks } from "../registry/calendar-model.ts"
import { foldText, formatDate, formatNumber, isIsoDate, parseDate, parseNumber, toggleValue, typedDate, withUnknown } from "../registry/form-values.ts"
import { uiLabels } from "../registry/labels.ts"
import { initialsOf } from "../registry/person-name.ts"

test("numbers are read with the locale's own separators", () => {
  assert.equal(parseNumber("186.400.000", "vi-VN"), 186_400_000)
  assert.equal(parseNumber("186400000", "vi-VN"), 186_400_000)
  assert.equal(parseNumber("1.234,5", "vi-VN", 2), 1234.5)
  assert.equal(parseNumber("1,234.50", "en-GB", 2), 1234.5)
  assert.equal(parseNumber(" 12 000 ", "vi-VN"), 12_000)
  assert.equal(parseNumber("", "vi-VN"), null)
})

test("text that could be misread is refused, not guessed", () => {
  for (const text of ["1.5", "12.34.567", "1,5", "12a", "1,2,3", "-", ","]) assert.ok(Number.isNaN(parseNumber(text, "vi-VN")), text)
  assert.ok(Number.isNaN(parseNumber("1,234", "vi-VN", 2)), "three decimals where two are allowed")
})

test("what is shown reads back to the same number", () => {
  for (const locale of ["vi-VN", "en-GB", "ja-JP"]) {
    for (const value of [0, 7, 1234, 186_400_000, 8940.25]) assert.equal(parseNumber(formatNumber(value, locale, 2), locale, 2), value)
  }
})

test("dates accept the ways people type them", () => {
  for (const text of ["22/12/2026", "22-12-26", "22.12.2026", "22122026", "2026-12-22"]) assert.equal(parseDate(text, "vi-VN"), "2026-12-22", text)
  assert.equal(parseDate("5/1/2027", "vi-VN"), "2027-01-05")
  assert.equal(parseDate("12/22/2026", "en-US"), "2026-12-22")
  for (const text of ["2026/12/22", "2026-12-22", "20261222"]) assert.equal(parseDate(text, "ja-JP"), "2026-12-22", text)
})

test("a short year is at most 20 years ahead", () => {
  assert.equal(parseDate("15/03/85", "vi-VN", 2026), "1985-03-15")
  assert.equal(parseDate("15/03/46", "vi-VN", 2026), "2046-03-15")
  for (const text of ["22/12/0026", "0001-01-01", "31/12/1899"]) assert.equal(parseDate(text, "vi-VN"), null, text)
})

test("grouping follows the locale, and numbers too long to be exact are refused", () => {
  assert.equal(parseNumber("12,34,567", "en-IN"), 1_234_567)
  assert.ok(Number.isNaN(parseNumber("12,34,567", "en-GB")))
  assert.ok(Number.isNaN(parseNumber("9007199254740993", "vi-VN")))
})

test("dates that do not exist are refused", () => {
  for (const text of ["31/02/2026", "12/22/2026", "22/12", "abc", "1/1/1/1", ""]) assert.equal(parseDate(text, "vi-VN"), null, text)
})

test("folding drops tone marks and case", () => assert.equal(foldText("Điện lạnh"), "dien lanh"))

const LOCALES = ["vi-VN", "en-US", "en-GB", "ja-JP", "ko-KR", "zh-CN", "zh-TW", "th-TH", "de-DE", "de-CH", "fr-FR", "es-ES", "pt-BR", "it-IT", "nl-NL", "pl-PL", "hu-HU", "hr-HR", "bg-BG", "sv-SE", "lt-LT", "hi-IN", "ar-EG", "ar-SA", "fa-IR", "he-IL"]

test("every language reads back what it shows: dates, and numbers below zero", () => {
  for (const locale of LOCALES) {
    assert.equal(parseDate(formatDate("2026-12-05", locale), locale), "2026-12-05", `${locale} ${formatDate("2026-12-05", locale)}`)
    for (const value of [-1234.5, 1_234_567.5, 12]) assert.equal(parseNumber(formatNumber(value, locale, 2), locale, 2), value, `${locale} ${formatNumber(value, locale, 2)}`)
  }
})

test("a Japanese keyboard's full-width digits are read, and dates in words of it", () => {
  assert.equal(parseNumber("１２，３４５", "ja-JP"), 12_345)
  for (const text of ["２０２６/１２/２２", "2026年12月22日"]) assert.equal(parseDate(text, "ja-JP"), "2026-12-22", text)
})

test("search in Japanese tells ガス from カス, and finds half-width letters", () => {
  assert.notEqual(foldText("ガス"), foldText("カス"))
  assert.equal(foldText("ｶﾞｽ"), foldText("ガス"))
  assert.equal(foldText("Crème"), "creme")
})

test("initials follow the order of the name", () => {
  assert.deepEqual(["Lê Quang Huy", "Huy", "山田 太郎", "김민수", "𠮷野 家", ""].map(initialsOf), ["QH", "H", "山", "김", "𠮷", ""])
})

test("a chosen value that is not among the options is kept and named", () => {
  const options = [{ value: "a", label: "A" }, { value: "b", label: "B" }]
  assert.deepEqual(toggleValue(["old", "b"], "a", options), ["a", "b", "old"])
  assert.deepEqual(toggleValue(["old", "b"], "old", options), ["b"])
  assert.deepEqual(withUnknown(options, ["a", "old"], (value) => `${value}?`).map((option) => option.label), ["A", "B", "old?"])
})

test("a month starts on the day its country starts a week", () => {
  assert.deepEqual(["vi-VN", "ja-JP", "en-US", "en-GB"].map(firstDayOfWeek), [1, 7, 7, 1])
  assert.equal(monthWeeks("2026-12", 1)[0][0], "2026-11-30")
  assert.equal(monthWeeks("2026-12", 7)[0][0], "2026-11-29")
  assert.equal(monthWeeks("2026-11", 7)[0][0], "2026-11-01")
  assert.equal(monthWeeks("2026-11", 6)[0][0], "2026-10-31")
})

test("labels group the digits of a count as their language does", () => {
  assert.deepEqual([uiLabels.vi, uiLabels.en, uiLabels.ja].map((labels) => labels.dataTable.range(1, 10, 12_345)), ["1–10 trong 12.345", "1–10 of 12,345", "12,345件中 1〜10件"])
})

test("other marks and years are refused, not guessed", () => {
  assert.ok(Number.isNaN(parseNumber("5\u00b2", "vi-VN")))
  for (const text of ["22/12/2569", "2569-12-22", "22/12/69"]) assert.equal(parseDate(text, "th-TH", 2026), null, text)
  assert.equal(parseDate("22/12/2026", "th-TH"), "2026-12-22")
  for (const [text, locale] of [["2569-12-22", "th-TH"], ["0026-12-22", "vi-VN"]]) assert.ok(!isIsoDate(typedDate(text, locale)), text)
  assert.equal(typedDate("22/12/2026", "vi-VN"), "2026-12-22")
})
