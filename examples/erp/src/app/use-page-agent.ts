import { useEffect } from "react"

import { useI18n } from "@/i18n/use-i18n"
import { createPageAgent, offerPageAgent } from "@/lib/page-agent"

/** Offers the app's pages to an AI in the browser. */
export function usePageAgent() {
  const { t } = useI18n()
  useEffect(
    () =>
      offerPageAgent(
        createPageAgent({
          // The browser's own dialog is no part of the page, so an AI that works through the page cannot answer it.
          allow: ({ reason }) =>
            window.confirm(t("agent.ask", { step: reason })),
        })
      ),
    [t]
  )
}
