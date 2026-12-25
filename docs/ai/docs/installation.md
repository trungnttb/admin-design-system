# Set up a project

## What you need

React 19, Tailwind CSS v4 and shadcn/ui on Base UI. A project that has shadcn/ui on Radix changes to Base UI first, see [Updating](https://trungnttb.github.io/admin-design-system/docs/updating.md). For a new project run:

```bash
npx shadcn@latest init -t vite -b base
```

## Install the starter

`starter` has what every app needs: the page frame, tables, filters, forms, messages and labels in three languages. Run this in the project's folder:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/starter.json --overwrite
```

Without `--overwrite` it stops to ask about files that exist. The address always has the newest release; [Updating](https://trungnttb.github.io/admin-design-system/docs/updating.md) says how to install an older one.

## Choose the project's look

Create `src/appearance-config.ts`:

```ts
import type { AppearanceConfig } from "@/lib/appearance"

export const appearanceConfig: AppearanceConfig = {
  storageKey: "hr.appearance",
  defaults: { preset: "blue", ground: "tinted" },
}
```

`storageKey` is the key in localStorage. Apps on the same domain and port share that storage, so each needs its own key. Otherwise one app picks up the choices made in another.

## Connect it to the app

In `src/main.tsx` call `applyAppearance` before the first render, so the page does not change colour right after it opens:

```tsx
import { createRoot } from "react-dom/client"

import { AppToaster } from "@/components/app-toaster"
import { AppearanceProvider } from "@/components/appearance-provider"
import { TooltipProvider } from "@/components/ui/tooltip"
import { applyAppearance, loadAppearance } from "@/lib/appearance"
import { uiLabels } from "@/lib/labels"

import App from "./App"
import { appearanceConfig } from "./appearance-config"
import "./index.css"

applyAppearance(loadAppearance(appearanceConfig))

createRoot(document.getElementById("root")!).render(
  <AppearanceProvider config={appearanceConfig}>
    <TooltipProvider>
      <App />
      <AppToaster labels={uiLabels.en.toaster} />
    </TooltipProvider>
  </AppearanceProvider>
)
```

Then build the frame with [App shell](https://trungnttb.github.io/admin-design-system/components/app-shell.md).

## Add one component

Each component's page has its command. For charts:

```bash
npx shadcn@latest add https://trungnttb.github.io/admin-design-system/r/charts.json --overwrite
```

## Add the documentation for AI

With Claude Code also install `ai.json`, so that it knows these components. See [Using it with AI](https://trungnttb.github.io/admin-design-system/docs/ai).
