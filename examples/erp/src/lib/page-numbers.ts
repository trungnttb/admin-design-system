const PLACES = 7

/**
 * The page buttons to show, counted from 0, with "gap" for the pages left out. From eight pages on there are always seven
 * places, so the buttons do not move under the pointer.
 */
export function pageNumbers(current: number, count: number): (number | "gap")[] {
  if (count <= PLACES) return Array.from({ length: count }, (_, index) => index)
  const last = count - 1
  if (current <= 3) return [0, 1, 2, 3, 4, "gap", last]
  if (current >= last - 3) return [0, "gap", last - 4, last - 3, last - 2, last - 1, last]
  return [0, "gap", current - 1, current, current + 1, "gap", last]
}

/** What someone typed to go to, counted from 1, as a page counted from 0. Past the end is the last page. Null for no number. */
export function readPage(text: string, count: number): number | null {
  const number = /^\d+$/.test(text.trim()) ? Number(text) : 0
  return number < 1 ? null : Math.min(number, count) - 1
}
