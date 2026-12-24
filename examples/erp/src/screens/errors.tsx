import type { ComponentProps } from "react"
import { Link } from "react-router"

import { ErrorPage } from "@/components/error-page"
import { Button } from "@/components/ui/button"

import { useApp, useText } from "@/app/context"
import { shellText } from "@/app/shell-text"

type Kind = ComponentProps<typeof ErrorPage>["kind"]

/** Inside the frame, so the menu still works. */
export function ShellErrorPage({ kind }: { kind: Kind }) {
  const { ui } = useApp()
  const t = useText(shellText)
  return (
    <ErrorPage kind={kind} {...ui[kind]}>
      <Button asChild variant="outline">
        <Link data-testid="error-home" to="/">
          {t.home}
        </Link>
      </Button>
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
          <Button asChild>
            <Link data-testid="error-sign-in" to="/sign-in">
              {t.signIn}
            </Link>
          </Button>
        ) : (
          <Button
            data-testid="error-retry"
            onClick={() => window.location.reload()}
          >
            {ui.retry}
          </Button>
        )}
        <Button asChild variant="outline">
          <Link data-testid="error-home" to="/">
            {t.home}
          </Link>
        </Button>
      </ErrorPage>
    </main>
  )
}
