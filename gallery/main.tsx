import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import { AppToaster } from "@/components/app-toaster"
import { AppearanceProvider } from "@/components/appearance-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { applyAppearance, loadAppearance, type AppearanceConfig } from "@/lib/appearance"

import { App } from "./app"
import { EdgeCases } from "./edge-cases"

const config: AppearanceConfig = { storageKey: "gallery.appearance" }
applyAppearance(loadAppearance(config))

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppearanceProvider config={config}>
      <TooltipProvider>
        {location.pathname === "/edge-cases" ? <EdgeCases /> : <App />}
        <AppToaster labels={{ region: "Notifications", close: "Close" }} />
      </TooltipProvider>
    </AppearanceProvider>
  </StrictMode>
)
