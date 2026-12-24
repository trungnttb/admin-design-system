import { useEffect } from "react"

/** The browser's own warning on reload or close. Moving inside the app is the router's job, for example useBlocker. */
export function useUnloadWarning(active: boolean) {
  useEffect(() => {
    if (!active) return
    const warn = (event: BeforeUnloadEvent) => event.preventDefault()
    window.addEventListener("beforeunload", warn)
    return () => window.removeEventListener("beforeunload", warn)
  }, [active])
}
