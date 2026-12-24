import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import { AppearanceProvider } from "@/components/appearance-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { applyAppearance, loadAppearance, type AppearanceConfig } from "@/lib/appearance"

import { App } from "./app"
import { AppProvider } from "./context"

const config: AppearanceConfig = { storageKey: "screens.appearance" }
applyAppearance(loadAppearance(config))

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppearanceProvider config={config}>
      <AppProvider>
        <TooltipProvider>
          <App />
        </TooltipProvider>
      </AppProvider>
    </AppearanceProvider>
  </StrictMode>
)
