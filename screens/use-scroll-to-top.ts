import { useLayoutEffect, useRef } from "react"
import { useLocation, useNavigationType } from "react-router"

/** A link opens the next page at its top. Going back is left to the browser, and so are filters, which only change the query. */
export function useScrollToTop() {
  const { pathname } = useLocation()
  const type = useNavigationType()
  const shown = useRef(pathname)
  useLayoutEffect(() => {
    if (shown.current === pathname) return
    shown.current = pathname
    if (type !== "POP") window.scrollTo(0, 0)
  }, [pathname, type])
}
