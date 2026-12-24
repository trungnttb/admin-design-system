// The two pictures at the top of the README. Run after `npm run check screens`, which builds the sample app: node scripts/readme-pictures.mjs
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { openApp } from "./browser.mjs"

const folder = join(import.meta.dirname, "../docs/media")
mkdirSync(folder, { recursive: true })
const { url, send, js, sleep, size, finish } = await openApp("screens")

await size(1440, 900)
for (const [mode, look] of [["light", { mode: "light" }], ["dark", { mode: "dark" }]]) {
  await send("Page.navigate", { url })
  await sleep(300)
  await js(`localStorage.setItem("screens.language", "en"); localStorage.setItem("screens.appearance", ${JSON.stringify(JSON.stringify(look))}); location.reload(); 1`)
  await sleep(1500)
  const { data } = await send("Page.captureScreenshot")
  writeFileSync(join(folder, `dashboard-${mode}.png`), Buffer.from(data, "base64"))
}
await finish()
