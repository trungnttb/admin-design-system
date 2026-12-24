import type { ReactElement, ReactNode } from "react"

/** What a component hands to `renderLink`. Pass all of it on: the class, the state and the test id are among it. */
export interface RenderLinkProps {
  href: string
  children: ReactNode
  className?: string
  "aria-current"?: "page"
  "data-testid"?: string
  onClick?: () => void
}

/** Returns the router's own link: ({ href, ...rest }) => <Link to={href} {...rest} /> */
export type RenderLink = (props: RenderLinkProps) => ReactElement
