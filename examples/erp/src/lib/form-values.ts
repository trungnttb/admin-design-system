export function isIsoDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (!match) return false
  const date = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}

/** The same language and region, always with the Gregorian calendar and the digits 0 to 9. Thai and Persian would otherwise
 *  count the years differently and Arabic write other digits, which nobody could type back. */
export const gregorian = (locale: string) => new Intl.Locale(locale, { calendar: "gregory", numberingSystem: "latn" }).toString()

/** Full-width letters, digits and marks of a Japanese keyboard become plain ones. The marks that only steer the direction of text go. */
const plain = (text: string) =>
  text.replace(/[\uff01-\uff5e]/g, (wide) => String.fromCharCode(wide.charCodeAt(0) - 0xfee0)).replace(/[\u200e\u200f\u061c]/g, "")

/** Number text as people type it. NaN means "not a number", null means "empty". */
export function parseNumber(text: string, locale: string, decimals = 0): number | null {
  const trimmed = plain(text).replace(/\s/g, "").replace(/^\u2212/, "-")
  if (!trimmed) return null
  const tag = gregorian(locale)
  const parts = new Intl.NumberFormat(tag).formatToParts(12345.6)
  const group = parts.find((part) => part.type === "group")?.value ?? ","
  const decimal = parts.find((part) => part.type === "decimal")?.value ?? "."
  const [whole, fraction, ...rest] = trimmed.split(decimal)
  if (rest.length > 0 || (fraction !== undefined && !/^\d+$/.test(fraction))) return NaN
  if ((fraction?.length ?? 0) > decimals) return NaN
  const unsigned = whole.replace(/^-/, "")
  const digits = unsigned.split(group).join("")
  if (!/^\d+$/.test(digits) || !Number.isSafeInteger(Number(digits))) return NaN
  // Separators must stand where this locale puts them: "1.5" typed in Vietnamese is refused rather than read as 15.
  if (unsigned !== digits && plain(new Intl.NumberFormat(tag, { useGrouping: "always" }).format(BigInt(digits))).replace(/\s/g, "") !== unsigned) return NaN
  return Number(`${whole.startsWith("-") ? "-" : ""}${digits}${fraction ? `.${fraction}` : ""}`)
}

export const formatNumber = (value: number, locale: string, decimals = 0) =>
  new Intl.NumberFormat(gregorian(locale), { maximumFractionDigits: decimals }).format(value)

/** Reads 22/12/2026, 22-12-26, 22.12.2026 or 22122026 in the locale's own order. Null when it is not a real date from 1900 on.
 *  A year of two digits is at most 20 years ahead: 26 is 2026, 85 is 1985. In Thai a year needs four digits. */
export function parseDate(text: string, locale: string, thisYear = new Date().getFullYear()): string | null {
  // Thailand writes 2026 as 2569 or 69. Refused rather than stored 543 or 57 years off.
  const thai = new Intl.Locale(locale).language === "th"
  const accept = (iso: string) => (isIsoDate(iso) && iso >= "1900" && !(thai && iso >= "2400") ? iso : null)
  const parts = new Intl.DateTimeFormat(gregorian(locale)).formatToParts(0)
  // Some languages end a date with a dot or a word: "22. 12. 2026.", "22.12.2026 г.".
  const last = parts.at(-1)
  const end = last?.type === "literal" ? last.value.trim() : ""
  const typed = plain(text).trim()
  const trimmed = (end && typed.endsWith(end) ? typed.slice(0, -end.length) : typed).replace(/日$/, "").trim()
  if (isIsoDate(trimmed)) return accept(trimmed)
  const digits = /^\d{8}$/.test(trimmed)
  const order: string[] = parts
    .map((part) => part.type)
    .filter((type) => ["day", "month", "year"].includes(type))
  let rest = trimmed
  const pieces = digits
    ? order.map((type) => {
        const length = type === "year" ? 4 : 2
        const piece = rest.slice(0, length)
        rest = rest.slice(length)
        return piece
      })
    : trimmed.split(/[/.\-\s年月]+/)
  if (pieces.length !== 3 || !pieces.every((piece) => /^\d{1,4}$/.test(piece))) return null
  const at = (type: string) => pieces[order.indexOf(type)]
  const short = 2000 + Number(at("year"))
  const year = at("year").length === 2 ? String(short > thisYear + 20 ? short - 100 : short) : at("year")
  if (thai && at("year").length === 2) return null
  const iso = `${year}-${at("month").padStart(2, "0")}-${at("day").padStart(2, "0")}`
  return accept(iso)
}

/** What a date field hands on: the ISO date, or the text as typed for the schema to refuse. A year that was refused may still
 *  look like an ISO date, such as 2569-12-22 in Thai: a space at the end keeps it from passing for one. */
export function typedDate(text: string, locale: string) {
  return parseDate(text, locale) ?? (isIsoDate(text) ? `${text} ` : text)
}

export const formatDate = (iso: string, locale: string) =>
  new Intl.DateTimeFormat(gregorian(locale), { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }).format(new Date(iso))

/** For the calendar, which works in the browser's own time zone. */
export const isoToLocalDate = (iso: string) => new Date(`${iso}T00:00:00`)
export const localDateToIso = (day: Date) =>
  [day.getFullYear(), String(day.getMonth() + 1).padStart(2, "0"), String(day.getDate()).padStart(2, "0")].join("-")

/** T2 or M: the calendar's columns are too narrow for more. */
export const shortWeekday = (day: Date, locale: string) => new Intl.DateTimeFormat(gregorian(locale), { weekday: "narrow" }).format(day)

/** "Tháng 12 năm 2026". */
export function monthCaption(day: Date, locale: string) {
  const text = new Intl.DateTimeFormat(gregorian(locale), { month: "long", year: "numeric" }).format(day)
  return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1)
}

/** Lower case without tone marks and accents, for searching. Japanese keeps its marks, because ガス and カス are different words. */
export const foldText = (text: string) =>
  text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase()

interface Choice {
  value: string
  label: string
}

/** The options, then each chosen value that is not among them. */
export function withUnknown<Option extends Choice>(options: readonly Option[], chosen: readonly string[], labelOf: (value: string) => string = (value) => value): (Option | (Choice & Partial<Option>))[] {
  const known = new Set(options.map((option) => option.value))
  return [...options, ...chosen.filter((value) => !known.has(value)).map((value) => ({ value, label: labelOf(value) }) as Choice & Partial<Option>)]
}

/** Ticks or unticks one value. The values come in the order of the options, those that are not among them last. */
export function toggleValue(chosen: readonly string[], value: string, options: readonly Choice[]): string[] {
  const next = new Set(chosen)
  if (!next.delete(value)) next.add(value)
  return [...options.map((option) => option.value).filter((known) => next.delete(known)), ...next]
}
