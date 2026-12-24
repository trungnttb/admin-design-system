import { useId, type ReactElement, type ReactNode } from "react"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

/** Settings about one thing, in a frame. A menu of many such pages goes in the AppShell, as its submenu. */
export function SettingGroup({ title, description, children, className, "data-testid": test = "setting-group" }: { title: string; description?: string; children: ReactNode; className?: string } & TestIdProps) {
  return (
    <section data-testid={test} className={cn("grid gap-3", className)}>
      <div>
        <h2 className="font-medium">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="divide-y rounded-xl border bg-card text-card-foreground">{children}</div>
    </section>
  )
}

export interface SettingRowProps extends TestIdProps {
  title: string
  description?: string
  /** A Switch or a Select. Spread the props on it. */
  children: (props: { id: string; "data-testid": string; "aria-describedby"?: string }) => ReactElement
  className?: string
}

/** One setting that takes effect at once. */
export function SettingRow({ title, description, children, className, "data-testid": test = "setting" }: SettingRowProps) {
  const id = useId()
  return (
    <div data-testid={testId(test, "row")} className={cn("flex items-center justify-between gap-4 p-4 text-sm", className)}>
      <div className="min-w-0">
        <label htmlFor={id} className="font-medium">
          {title}
        </label>
        {description && (
          <p id={`${id}-hint`} className="text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {children({ id, "data-testid": test, "aria-describedby": description ? `${id}-hint` : undefined })}
    </div>
  )
}
