// Pictures of a component's examples in both styles, light and dark, to look at what no check can measure.
// Run after `npm run check docs`, which builds the site: npm run picture stat-card
// Another colour: PRESET=coffee npm run picture stat-card
import { mkdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { openApp } from "./browser.mjs"

const ids = process.argv.slice(2)
if (ids.length === 0) {
  console.error("Name a component as in the address of its docs page, such as stat-card")
  process.exit(1)
}
const folder = join(import.meta.dirname, "../docs/shots")
mkdirSync(folder, { recursive: true })
const { url, send, js, sleep, size, check, finish } = await openApp("docs")

for (const id of ids) {
  for (const style of ["default", "macos"]) {
    for (const mode of ["light", "dark"]) {
      await size(1440, 1000)
      await send("Page.navigate", { url })
      await sleep(300)
      await js(`localStorage.setItem("docs.appearance", ${JSON.stringify(JSON.stringify({ style, mode, preset: process.env.PRESET ?? "neutral" }))}); 1`)
      await send("Page.navigate", { url: `${url}components/${id}` })
      await sleep(1200)
      const height = await js(`document.getElementById("examples") ? Math.ceil(document.getElementById("examples").getBoundingClientRect().bottom + 24) : 0`)
      if (!height) {
        check(`a page called ${id}`, false)
        break
      }
      await size(1440, Math.min(height, 4000))
      await sleep(200)
      const { data } = await send("Page.captureScreenshot", { clip: { x: 300, y: 56, width: 860, height: Math.min(height, 4000) - 56, scale: 1 } })
      const file = join(folder, `${id}-${style}-${mode}.png`)
      writeFileSync(file, Buffer.from(data, "base64"))
      console.log(file)
    }
  }
}
await finish()
