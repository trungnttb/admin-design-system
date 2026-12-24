import { CircleX, Construction, FileQuestion, KeyRound, Lock, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"
import type { TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export type ErrorPageKind = "notFound" | "forbidden" | "failed" | "signedOut" | "maintenance"
const ICONS: Record<ErrorPageKind, LucideIcon> = { notFound: FileQuestion, forbidden: Lock, failed: CircleX, signedOut: KeyRound, maintenance: Construction }

export interface ErrorPageProps extends TestIdProps {
  kind: ErrorPageKind
  title: string
  /** What the user can do about it. */
  description?: string
  /** The ways out: back to the list, ask for access, reload. */
  children?: ReactNode
  className?: string
}

/** Takes the place of a whole page: no such record, no permission, signed out, under maintenance, or the page broke. Inside a page use ErrorState. */
export function ErrorPage({ kind, title, description, children, className, "data-testid": test = "error-page" }: ErrorPageProps) {
  const Icon = ICONS[kind]
  return (
    <div data-testid={test} data-kind={kind} className={cn("mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center", className)}>
      <span className="mb-5 grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">
        <Icon aria-hidden className="size-6" />
      </span>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {description && <p className="mt-2 text-muted-foreground">{description}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}
