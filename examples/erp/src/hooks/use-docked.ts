import { useSyncExternalStore } from "react"

// The same width as the [data-docked] rules in design-system.css.
const QUERY = "(min-width: 64rem)"

function subscribe(listener: () => void) {
  const query = matchMedia(QUERY)
  query.addEventListener("change", listener)
  return () => query.removeEventListener("change", listener)
}

/** Whether a side panel has room beside the page. Without it the panel covers the page, so it must be modal. */
export const useDocked = () =>
  useSyncExternalStore(
    subscribe,
    () => matchMedia(QUERY).matches,
    () => false
  )
