import { StrictMode } from "react"
import { createRoot } from "react-dom/client"

import "./index.css"
import App from "./App.tsx"
import { appearanceConfig } from "./appearance-config"
import { applyAppearance, loadAppearance } from "@/lib/appearance"

// Applied before the first render so a saved dark theme does not flash light.
applyAppearance(loadAppearance(appearanceConfig))

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>
)
