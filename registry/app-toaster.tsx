import { CircleCheck, CircleX, Info, TriangleAlert } from "lucide-react"
import type { CSSProperties } from "react"
import { Toaster } from "sonner"

import { useAppearance } from "@/hooks/use-appearance"

/** Render once, at the root. Top centre keeps it clear of the save bar and the top bar's buttons. */
export function AppToaster({ labels }: { labels: { region: string; close: string } }) {
  const { resolvedMode } = useAppearance()
  return (
    <Toaster
      theme={resolvedMode}
      position="top-center"
      containerAriaLabel={labels.region}
      toastOptions={{ closeButtonAriaLabel: labels.close }}
      icons={{
        success: <CircleCheck aria-hidden className="size-4 text-success" />,
        error: <CircleX aria-hidden className="size-4 text-danger" />,
        warning: <TriangleAlert aria-hidden className="size-4 text-warning" />,
        info: <Info aria-hidden className="size-4 text-neutral" />,
      }}
      style={
        {
          fontFamily: "var(--app-font), sans-serif",
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as CSSProperties
      }
    />
  )
}
