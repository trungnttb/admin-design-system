import { useEffect, useState } from "react"
import { Outlet, useLocation, useNavigation } from "react-router"

import { useApp } from "@/app/context"
import { PageSkeleton } from "@/components/skeletons"

/** A page that is there sooner than this never shows a skeleton, which would only flash. */
const WAIT = 200

/** They start with a row of figures. The other pages start with a list or a form. */
const WITH_FIGURES = ["/", "/business", "/payments", "/purchasing"]

/** True once `key` has stayed the same for a while. Null is nothing to wait for. */
function useSlow(key: string | null) {
  const [slow, setSlow] = useState<string | null>(null)
  useEffect(() => {
    if (key === null) return
    const timer = setTimeout(() => setSlow(key), WAIT)
    return () => clearTimeout(timer)
  }, [key])
  return key !== null && slow === key
}

function Loading({ path }: { path: string }) {
  const { ui } = useApp()
  return (
    <PageSkeleton
      label={ui.loading}
      stats={WITH_FIGURES.includes(path) ? 4 : 0}
    />
  )
}

/** In the frame while the code of the first page is on its way. */
export function FirstPageLoading() {
  const { pathname } = useLocation()
  return useSlow(pathname) ? <Loading path={pathname} /> : null
}

/** The page. While the code of the next one takes long, a skeleton instead of the page that was left. */
export function PageOutlet() {
  const { pathname } = useLocation()
  const next = useNavigation().location
  // Filters are in the URL too: they change the search of the same page and load nothing.
  const slow = useSlow(next && next.pathname !== pathname ? next.key : null)
  return slow && next ? <Loading path={next.pathname} /> : <Outlet />
}
