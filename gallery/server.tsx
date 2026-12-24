import { renderToString } from "react-dom/server"

import { AppearanceProvider } from "@/components/appearance-provider"
import { TooltipProvider } from "@/components/ui/tooltip"

import { App } from "./app"
import { EdgeCases } from "./edge-cases"

/** For tests/server-render.test.ts. */
export const render = () =>
  renderToString(
    <AppearanceProvider config={{ storageKey: "server" }}>
      <TooltipProvider>
        <App />
        <EdgeCases />
      </TooltipProvider>
    </AppearanceProvider>
  )
