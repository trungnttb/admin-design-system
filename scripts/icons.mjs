// Draws the icons of the docs site and of the ERP, and the picture shown where a link is shared. Run after `npm run check screens`, which builds a page to draw on: npm run icons
import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

import { openApp } from "./browser.mjs"

const folder = join(import.meta.dirname, "../docs/public")
mkdirSync(folder, { recursive: true })
const write = (name, content) => writeFileSync(join(folder, name), content)

// A sidebar, a top bar and the open page. All on even numbers, so that every edge is sharp at 16 pixels.
const SHAPE = `<path class="frame" d="M7 6h2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM15 6h10a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H15a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z"/><rect class="page" x="14" y="14" width="12" height="12" rx="1"/>`
const LIGHT = ".tile{fill:#171717}.frame{fill:#8a8a8a}.page{fill:#fff}"
const DARK = ".tile{fill:#fafafa}.frame{fill:#8a8a8a}.page{fill:#171717}"
const icon = ({ corner = 7, scale = 1, style = LIGHT } = {}) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><style>${style}</style><rect class="tile" width="32" height="32" rx="${corner}"/><g transform="translate(16 16) scale(${scale}) translate(-16 -16)">${SHAPE}</g></svg>\n`

write("favicon.svg", icon({ style: `${LIGHT}@media (prefers-color-scheme:dark){${DARK}}` }))

const { send, js, finish } = await openApp("screens")
await send("Emulation.setDefaultBackgroundColorOverride", { color: { r: 0, g: 0, b: 0, a: 0 } })
const png = (size, options) => draw(icon(options), size)
const draw = async (svg, width, height = width) => {
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false })
  const source = `data:image/svg+xml,${encodeURIComponent(svg)}`
  await js(`(async () => {
    document.documentElement.innerHTML = '<body style="margin:0;background:none"><img style="display:block;width:100vw;height:100vh"></body>'
    document.documentElement.style.background = "none"
    const image = document.querySelector("img")
    image.src = ${JSON.stringify(source)}
    await image.decode()
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
    return 1
  })()`)
  const { data } = await send("Page.captureScreenshot", { format: "png" })
  return Buffer.from(data, "base64")
}

/** An .ico file is a list of sizes and places, then the pictures themselves. */
const ico = (pictures) => {
  const head = Buffer.alloc(6 + 16 * pictures.length)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(pictures.length, 4)
  let place = head.length
  pictures.forEach(({ size, data }, index) => {
    const at = 6 + 16 * index
    head.writeUInt8(size, at)
    head.writeUInt8(size, at + 1)
    head.writeUInt16LE(1, at + 4)
    head.writeUInt16LE(32, at + 6)
    head.writeUInt32LE(data.length, at + 8)
    head.writeUInt32LE(place, at + 12)
    place += data.length
  })
  return Buffer.concat([head, ...pictures.map(({ data }) => data)])
}

const small = []
for (const size of [16, 32, 48]) small.push({ size, data: await png(size) })
write("favicon.ico", ico(small))
// iOS and Android cut the corners themselves. Android may cut as far as a circle, so there the shape is smaller.
write("apple-touch-icon.png", await png(180, { corner: 0 }))
write("icon-192.png", await png(192))
write("icon-512.png", await png(512))
write("icon-maskable-512.png", await png(512, { corner: 0, scale: 0.85 }))
write("site.webmanifest", `${JSON.stringify({
  name: "Admin Design System",
  short_name: "Admin DS",
  start_url: "./",
  display: "browser",
  background_color: "#ffffff",
  theme_color: "#171717",
  icons: [
    { src: "icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "icon-512.png", sizes: "512x512", type: "image/png" },
    { src: "icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
  ],
}, null, 2)}\n`)

// The mark in the sidebar of the ERP, in its own blue.
const erp = join(import.meta.dirname, "../examples/erp/public")
mkdirSync(erp, { recursive: true })
const hexagon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#1c63e8"/><path transform="translate(4 4)" d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>\n`
writeFileSync(join(erp, "favicon.svg"), hexagon)
const blue = []
for (const size of [16, 32, 48]) blue.push({ size, data: await draw(hexagon, size) })
writeFileSync(join(erp, "favicon.ico"), ico(blue))

// Chat apps cut the edges, so the words keep away from them. The screen may be cut.
const screen = readFileSync(join(import.meta.dirname, "../docs/media/dashboard-light.png")).toString("base64")
const line = (text, y) => `<text x="80" y="${y}" font-size="27" fill="#525252">${text}</text>`
write("share.png", await draw(`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="640" font-family="Helvetica Neue, Arial, sans-serif">
  <rect width="1280" height="640" fill="#f4f4f5"/>
  <svg x="80" y="112" width="72" height="72" viewBox="0 0 32 32"><style>${LIGHT}</style><rect class="tile" width="32" height="32" rx="7"/>${SHAPE}</svg>
  <text x="80" y="268" font-size="60" font-weight="700" letter-spacing="-1.5" fill="#171717">Admin</text>
  <text x="80" y="336" font-size="60" font-weight="700" letter-spacing="-1.5" fill="#171717">Design System</text>
  ${line("React components for dashboards.", 404)}${line("Built on shadcn/ui,", 442)}${line("documented for AI. MIT.", 480)}
  <clipPath id="screen"><rect x="560" y="90" width="960" height="600" rx="12"/></clipPath>
  <rect x="559" y="89" width="962" height="602" rx="13" fill="#d4d4d8"/>
  <image x="560" y="90" width="960" height="600" clip-path="url(#screen)" href="data:image/png;base64,${screen}"/>
</svg>`, 1280, 640))
await finish()
