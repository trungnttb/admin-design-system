import type { ReactNode } from "react"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface AuthLayoutProps extends TestIdProps {
  brand: { name: string; mark: ReactNode }
  title: string
  description?: string
  /** Fills the other half of a wide screen: what the product is, or how far the person has come. Without it the form stands in a card. */
  aside?: ReactNode
  /** Language and theme, at the top right. */
  actions?: ReactNode
  /** Under the form: "Chưa có tài khoản? Đăng ký". */
  footer?: ReactNode
  children: ReactNode
}

/** Pages before someone is signed in: sign in, sign up, reset a password. */
export function AuthLayout({ brand, title, description, aside, actions, footer, children, "data-testid": test = "auth-layout" }: AuthLayoutProps) {
  const form = (
    <>
      <div className="grid justify-items-center gap-1.5 text-center">
        <h1 data-testid={testId(test, "title")} className="text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      {children}
      {footer && <p data-testid={testId(test, "footer")} className="text-center text-sm text-muted-foreground">{footer}</p>}
    </>
  )
  return (
    <div data-testid={test} className={aside ? "grid min-h-dvh lg:grid-cols-2" : "min-h-dvh bg-muted/50"}>
      <div className="flex min-h-dvh flex-col">
        <header className="flex items-center gap-2.5 p-4 font-semibold md:p-6">
          <span className="grid size-8 place-items-center rounded-md bg-primary text-primary-foreground">{brand.mark}</span>
          {brand.name}
          {actions && <span className="ml-auto flex gap-2">{actions}</span>}
        </header>
        <main className="grid flex-1 place-items-center p-4 pb-20">
          {aside ? <div className="grid w-full max-w-sm gap-6">{form}</div> : <div className="grid w-full max-w-md gap-6 rounded-xl border bg-card p-6 text-card-foreground">{form}</div>}
        </main>
      </div>
      {aside && <aside className="hidden flex-col justify-center border-l bg-muted/50 p-12 lg:flex">{aside}</aside>}
    </div>
  )
}

/** "hoặc", between signing in with a provider and with a password. */
export function AuthDivider({ children, className, "data-testid": test = "auth-divider" }: { children: ReactNode; className?: string } & TestIdProps) {
  return (
    <p data-testid={test} className={cn("flex items-center gap-3 text-sm text-muted-foreground before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border", className)}>
      {children}
    </p>
  )
}
