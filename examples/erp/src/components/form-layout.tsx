import type { ReactNode } from "react"

import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

/** One topic of a form: what it is on the left, its fields on the right. Stacks on narrow screens. */
export function FormSection({ title, description, children, className, "data-testid": test = "form-section" }: { title: string; description?: string; children: ReactNode; className?: string } & TestIdProps) {
  return (
    <section data-testid={test} className={cn("grid gap-x-8 gap-y-4 border-t py-6 first-of-type:border-t-0 first-of-type:pt-0 xl:grid-cols-[16rem_minmax(0,1fr)]", className)}>
      <div>
        <h2 className="font-medium">{title}</h2>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

/** Two columns where there is room. Give a wide field className="sm:col-span-2". */
export function FormGrid({ children, className, "data-testid": test = "form-grid" }: { children: ReactNode; className?: string } & TestIdProps) {
  return <div data-testid={test} className={cn("grid items-start gap-x-4 gap-y-5 sm:grid-cols-2", className)}>{children}</div>
}

/** Stays at the bottom of the window, so saving never needs scrolling. Goes last inside the form. */
export function FormBar({ status, invalid = false, children, className, "data-testid": test = "form-bar" }: { status?: ReactNode; invalid?: boolean; children: ReactNode; className?: string } & TestIdProps) {
  return (
    <div data-testid={test} className={cn("sticky bottom-0 z-10 -mx-4 -mb-4 flex flex-wrap items-center justify-end gap-2 border-t bg-background px-4 py-3 md:-mx-6 md:-mb-6 md:px-6", className)}>
      <p role="status" data-testid={testId(test, "status")} className={invalid ? "mr-auto text-sm font-medium text-danger" : "mr-auto text-sm text-muted-foreground"}>
        {status}
      </p>
      {children}
    </div>
  )
}
