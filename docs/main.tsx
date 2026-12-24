import { lazy, StrictMode, Suspense } from "react"
import { createRoot } from "react-dom/client"
import { BrowserRouter } from "react-router"

import "./index.css"
import { TooltipProvider } from "@/components/ui/tooltip"
import { applyAppearance, loadAppearance, type AppearanceConfig } from "@/lib/appearance"

import { App } from "./app"
import { LanguageProvider } from "./language"
import { SAMPLE } from "./sample"
import { SharedAppearance } from "./shared-appearance"

const SampleApp = lazy(() => import("./sample-app"))

const config: AppearanceConfig = { storageKey: "docs.appearance" }
applyAppearance(loadAppearance(config))
// GitHub Pages adds a slash to an address that is also a folder. The pages compare addresses without it.
if (location.pathname !== import.meta.env.BASE_URL && location.pathname.endsWith("/")) history.replaceState(null, "", location.pathname.slice(0, -1) + location.search + location.hash)
// The sample app has a router of its own, and one router cannot lie in another.
const inSample = `${location.pathname}/`.startsWith(`${SAMPLE}/`)

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SharedAppearance config={config}>
      <TooltipProvider>
        {inSample ? (
          <Suspense>
            <SampleApp />
          </Suspense>
        ) : (
          <LanguageProvider>
            <BrowserRouter basename={import.meta.env.BASE_URL}>
              <App />
            </BrowserRouter>
          </LanguageProvider>
        )}
      </TooltipProvider>
    </SharedAppearance>
  </StrictMode>
)
