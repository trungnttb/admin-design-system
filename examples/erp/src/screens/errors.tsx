import type { ComponentProps } from "react"
import { Link } from "react-router"

import { ErrorPage } from "@/components/error-page"
import { Button, buttonVariants } from "@/components/ui/button"

import { useApp, useText } from "@/app/context"
import { shellText } from "@/app/shell-text"
import { cn } from "@/lib/utils"

type Kind = ComponentProps<typeof ErrorPage>["kind"]

/** Inside the frame, so the menu still works. */
export function ShellErrorPage({ kind }: { kind: Kind }) {
  const { ui } = useApp()
  const t = useText(shellText)
  return (
    <ErrorPage kind={kind} {...ui[kind]}>
      <Link
        data-testid="error-home"
        to="/"
        className={cn(buttonVariants({ variant: "outline" }))}
      >
        {t.home}
      </Link>
      {kind === "failed" && (
        <Button
          data-testid="error-retry"
          onClick={() => window.location.reload()}
        >
          {ui.retry}
        </Button>
      )}
    </ErrorPage>
  )
}

export function BrokenPage() {
  return <ShellErrorPage kind="failed" />
}

/** Without the frame: nobody is signed in, or nothing behind it answers. */
export function FullErrorPage({ kind }: { kind: "signedOut" | "maintenance" }) {
  const { ui } = useApp()
  const t = useText(shellText)
  return (
    <main className="grid min-h-dvh place-items-center">
      <title>{`${ui[kind].title} · ${t.app}`}</title>
      <ErrorPage kind={kind} {...ui[kind]}>
        {kind === "signedOut" ? (
          <Link
            data-testid="error-sign-in"
            to="/sign-in"
            className={cn(buttonVariants())}
          >
            {t.signIn}
          </Link>
        ) : (
          <Button
            data-testid="error-retry"
            onClick={() => window.location.reload()}
          >
            {ui.retry}
          </Button>
        )}
        <Link
          data-testid="error-home"
          to="/"
          className={cn(buttonVariants({ variant: "outline" }))}
        >
          {t.home}
        </Link>
      </ErrorPage>
    </main>
  )
}
