const EMPTY = "0%"

/** The width of a bar in percent. A value above zero never disappears, and one above the maximum fills the bar. */
export function barWidth(value: number, max: number) {
  if (!(value > 0) || !(max > 0)) return EMPTY
  return `${Math.round(Math.min(100, Math.max(1, (value / max) * 100)) * 10) / 10}%`
}
