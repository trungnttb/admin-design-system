import { ArrowLeft } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import type { RenderLink } from "@/lib/link"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface PageHeaderProps extends TestIdProps {
  title: string
  /** One line: the count, the period or the owner. */
  description?: ReactNode
  /** A status badge, or whatever belongs to the title. */
  meta?: ReactNode
  /** Before the title: a PersonAvatar or a Thumbnail of the record. */
  leading?: ReactNode
  /** What people look for first on a record, in one row under the title. Two to five. */
  facts?: { /** Names the value for tests. Without it its place in the row does. */ id?: string; label: string; value: ReactNode }[]
  /** At most one primary button. */
  actions?: ReactNode
  back?: { href: string; label: string; renderLink: RenderLink }
  /** 2 or 3 where the page already has its h1, such as a record inside a page. */
  level?: 1 | 2 | 3
  className?: string
}

/** The top of every page, and its only h1. */
export function PageHeader({ title, description, meta, leading, facts, actions, back, level = 1, className, "data-testid": test = "page-header" }: PageHeaderProps) {
  const Title = `h${level}` as const
  return (
    <header data-testid={test} className={cn("flex flex-col items-start gap-3", className)}>
      {back && (
        <Button asChild variant="ghost" className="-ml-2.5">
          {back.renderLink({
            href: back.href,
            "data-testid": testId(test, "back"),
            children: (
              <>
                <ArrowLeft aria-hidden data-icon="inline-start" />
                {back.label}
              </>
            ),
          })}
        </Button>
      )}
      <div className="flex w-full flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="flex min-w-0 items-start gap-4">
          {leading}
          <div className="flex min-w-0 flex-col items-start gap-1.5">
          <Title data-testid={testId(test, "title")} className="text-2xl font-semibold tracking-tight">{title}</Title>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
          {meta}
          </div>
        </div>
        {actions && <div data-testid={testId(test, "actions")} className="flex flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {facts && (
        <dl data-testid={testId(test, "facts")} className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {facts.map((fact, index) => (
            <div key={fact.label} className="grid gap-0.5">
              <dt className="text-muted-foreground">{fact.label}</dt>
              <dd data-testid={testId(test, "fact", fact.id ?? index)} className="font-medium tabular-nums">{fact.value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  )
}
