import { CircleX, Inbox, RotateCw, type LucideIcon } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

function State({ icon: Icon, title, description, children, className, test }: { icon: LucideIcon; title: string; description?: string; children?: ReactNode; className?: string; test?: string }) {
  return (
    <div data-testid={test} className={cn("mx-auto flex max-w-sm flex-col items-center gap-1 px-4 py-10 text-center whitespace-normal", className)}>
      <Icon aria-hidden className="mb-2 size-6 text-muted-foreground" />
      <p className="font-medium">{title}</p>
      {description && <p className="text-sm text-muted-foreground">{description}</p>}
      {children && <div className="mt-4 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  )
}

/** Say why there is nothing here. The children are the way out: create the first one, or clear the filters. */
export function EmptyState({ icon = Inbox, "data-testid": test = "empty-state", ...props }: { icon?: LucideIcon; title: string; description?: string; children?: ReactNode; className?: string } & TestIdProps) {
  return <State icon={icon} test={test} {...props} />
}

export interface ErrorStateProps extends TestIdProps {
  title: string
  /** What the user can do, not the technical message. */
  description?: string
  retry: { label: string; onClick: () => void }
  className?: string
}

/** For content that could not be loaded. For an action that failed, use notify.error. */
export function ErrorState({ title, description, retry, className, "data-testid": test = "error-state" }: ErrorStateProps) {
  return (
    <div role="alert" data-testid={test} className={className}>
      <State icon={CircleX} title={title} description={description}>
        <Button type="button" variant="outline" data-testid={testId(test, "retry")} onClick={retry.onClick}>
          <RotateCw aria-hidden data-icon="inline-start" />
          {retry.label}
        </Button>
      </State>
    </div>
  )
}

/** Grey lines in place of a panel's text. Tables have their own loading rows. */
export function LoadingState({ label, lines = 3, className, "data-testid": test = "loading-state" }: { label: string; lines?: number; className?: string } & TestIdProps) {
  return (
    <div role="status" data-testid={test} className={cn("grid gap-3", className)}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: lines }, (_, index) => (
        <Skeleton key={index} className={index === lines - 1 ? "h-4 w-2/3" : "h-4"} />
      ))}
    </div>
  )
}
