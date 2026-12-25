// Serves a built app to headless Chrome or Edge and drives it. Used by the check-*.mjs scripts.
import { spawn } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createServer } from "node:http"
import { createRequire } from "node:module"
import { tmpdir } from "node:os"
import { extname, join } from "node:path"

/** Each browser takes about 50 MB of disk and a good part of the processor, so only this many run at once. */
const AT_ONCE = Number(process.env.BROWSERS) || 2

/** Runs the jobs a few at a time and gives their results in order. */
export async function fewAtOnce(jobs, run) {
  const results = []
  let next = 0
  const worker = async () => {
    while (next < jobs.length) {
      const index = next++
      results[index] = await run(jobs[index])
    }
  }
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, jobs.length) }, worker))
  return results
}

/**
 * @param {string} app The folder whose dist is opened.
 * @param {{ base: string, answer: import("node:http").RequestListener }} [site] A server to use in place of the simple one here, and where on it the app lies.
 */
export async function openApp(app, site) {
  const root = join(import.meta.dirname, "..", app, "dist")
  const shots = process.argv.includes("--shots") ? join(root, "../shots") : null
  if (shots) mkdirSync(shots, { recursive: true })
  const browser = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome",
  ].find((path) => path && existsSync(path))
  if (!browser) throw new Error("No Chrome or Edge found. Set CHROME_PATH.")

  const TYPES = { ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".html": "text/html", ".md": "text/plain; charset=utf-8", ".txt": "text/plain; charset=utf-8" }
  const server = createServer(site?.answer ?? ((request, response) => {
    const path = join(root, new URL(request.url, "http://x").pathname)
    const file = extname(path) && existsSync(path) ? path : join(root, "index.html")
    response.setHeader("content-type", TYPES[extname(file)] ?? "application/octet-stream")
    response.end(readFileSync(file))
  }))
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
  const url = `http://127.0.0.1:${server.address().port}${site?.base ?? "/"}`

  const profile = mkdtempSync(join(tmpdir(), "gallery-check-"))
  // A server has no mouse, and Chrome then answers "hover: none", which switches every hover style off.
  const pointer = "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4"
  // The checks read Vietnamese, which the apps choose only for a browser that asks for it.
  const chrome = spawn(browser, ["--headless=new", pointer, "--accept-lang=vi", ...(process.env.SHOW_SCROLLBARS ? [] : ["--hide-scrollbars"]), "--remote-debugging-port=0", `--user-data-dir=${profile}`, "about:blank"], { stdio: ["ignore", "ignore", "pipe"] })
  // A check that stops halfway never gets to finish(), and its browser would run on.
  process.on("exit", () => chrome.kill())
  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
  const port = await new Promise((resolve) => {
    let log = ""
    chrome.stderr.on("data", (chunk) => {
      log += chunk
      const match = /127\.0\.0\.1:(\d+)/.exec(log)
      if (match) resolve(match[1])
    })
  })
  const target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((page) => page.type === "page")
  const socket = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve) => (socket.onopen = resolve))

  let lastId = 0
  const waiting = new Map()
  const consoleProblems = new Set()
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (message.id) {
      waiting.get(message.id)?.(message.result ?? message)
      waiting.delete(message.id)
    } else if (message.method === "Runtime.exceptionThrown" || (message.method === "Runtime.consoleAPICalled" && /error|warning/.test(message.params.type))) {
      consoleProblems.add(JSON.stringify(message.params.args?.map((item) => item.value ?? item.description) ?? message.params.exceptionDetails).slice(0, 400))
    }
  }
  const send = (method, params = {}) =>
    new Promise((resolve) => {
      waiting.set(++lastId, resolve)
      socket.send(JSON.stringify({ id: lastId, method, params }))
    })
  /** The settings of the person's computer. Whatever is not named goes back to the usual: light, with motion. */
  const media = (features = {}) => send("Emulation.setEmulatedMedia", { features: Object.entries({ "prefers-color-scheme": "light", "prefers-reduced-motion": "no-preference", "prefers-reduced-transparency": "no-preference", "forced-colors": "none", ...features }).map(([name, value]) => ({ name, value })) })
  const js = async (expression) => {
    const result = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true })
    if (result.exceptionDetails) throw new Error(`${expression.slice(0, 120)}\n${result.exceptionDetails.exception?.description}`)
    return result.result.value
  }

  const KEYS = { Tab: 9, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40 }
  const press = async (key) => {
    const event = { key, code: key, windowsVirtualKeyCode: KEYS[key] }
    await send("Input.dispatchKeyEvent", { type: "keyDown", ...event, ...(key === "Enter" ? { text: "\r" } : {}) })
    await send("Input.dispatchKeyEvent", { type: "keyUp", ...event })
    await sleep(80)
  }
  const type = async (text) => {
    await send("Input.insertText", { text })
    await sleep(60)
  }
  const size = async (width, height = 900) => {
    await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false })
    await sleep(200)
  }
  const named = (name) => `[...document.querySelectorAll("button, a, input, [role=menuitem], [role=treeitem]")].findLast((e) => (e.getAttribute("aria-label") || e.innerText).trim().startsWith(${JSON.stringify(name)}))`
  const click = async (name) => {
    if (!(await js(`(() => { const e = ${named(name)}; if (!e) return false; e.focus(); e.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0 })); e.click(); return true })()`))) throw new Error(`Nothing named ${name}`)
    await sleep(280)
  }
  const screenshot = async (name) => {
    if (shots) writeFileSync(join(shots, `${name}.png`), Buffer.from((await send("Page.captureScreenshot")).data, "base64"))
  }

  let failures = 0
  const check = (name, ok, detail = "") => {
    if (!ok) failures++
    console.log(`${ok ? "ok  " : "FAIL"} ${name}${ok || detail === "" ? "" : `: ${typeof detail === "string" ? detail : JSON.stringify(detail)}`}`)
  }

  const PROBE = `(() => {
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
    const paint = (colors) => { canvas.clearRect(0, 0, 1, 1); for (const color of colors) { canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1) } return [...canvas.getImageData(0, 0, 1, 1).data] }
    const light = (rgb) => { const [r, g, b] = rgb.slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
    // The macOS style paints a gradient behind everything: measure on its end that is nearest to the text.
    const dark = document.documentElement.classList.contains("dark")
    const base = document.documentElement.dataset.style === "macos" ? (dark ? "#323234" : "#e6e6ea") : dark ? "#000" : "#fff"
    // The sidebar lies on the wallpaper, and anything can be behind a menu or a dialog: a filled button is the hardest.
    const macos = document.documentElement.dataset.style === "macos"
    const hue = getComputedStyle(document.documentElement).getPropertyValue("--hue") || 258
    const behind = (element) => !macos ? base : element.closest("[data-slot=sidebar-inner]") ? (dark ? "oklch(0.32 0.075 " + hue + ")" : "oklch(0.86 0.075 " + hue + ")") : element.closest("[data-slot$=menu-content], [data-slot=select-content], [data-slot=popover-content], [data-slot$=dialog-content]") ? "#1e6ef4" : base
    // An active item's badge lies on the button beside it, so its ground is not among its parents. Same two colours as a primary button.
    const faint = new Set(), spills = new Set()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    while (walker.nextNode()) {
      const element = walker.currentNode.parentElement, text = walker.currentNode.data.trim()
      if (!text || element.closest("style, script, [data-active] ~ [data-slot=sidebar-menu-badge], :disabled, [disabled], [data-disabled], .sr-only, .recharts-wrapper svg") || !element.checkVisibility({ opacityProperty: true })) continue
      // Text that runs past the edge of its card. A card that scrolls or cuts off its content does so on purpose.
      const range = document.createRange()
      range.selectNodeContents(walker.currentNode)
      for (let e = element; e && !/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX); e = e.parentElement) {
        if (!/rounded-xl/.test(e.className) || !/border/.test(e.className)) continue
        if (range.getBoundingClientRect().right > e.getBoundingClientRect().right + 1) spills.add(text.slice(0, 28))
        break
      }
      const grounds = []
      for (let e = element; e; e = e.parentElement) grounds.unshift(getComputedStyle(e).backgroundColor)
      const ground = paint([behind(element), ...grounds]), ink = paint([behind(element), ...grounds, getComputedStyle(element).color])
      const [a, b] = [light(ink), light(ground)], ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
      if (ratio < 4.5) faint.add(text.slice(0, 28) + " " + ratio.toFixed(2) + " in " + element.className.toString().slice(0, 40))
    }
    return { faint: [...faint].slice(0, 6), spills: [...spills].slice(0, 6), sideways: document.documentElement.scrollWidth - innerWidth }
  })()`

  /** Fields whose edge can hardly be told from the card or page they stand on. WCAG 1.4.11, which axe does not measure. */
  const EDGES = `(() => {
    const canvas = document.createElement("canvas").getContext("2d", { willReadFrequently: true })
    const light = (colors) => { canvas.clearRect(0, 0, 1, 1); for (const color of colors) { canvas.fillStyle = color; canvas.fillRect(0, 0, 1, 1) } const [r, g, b] = [...canvas.getImageData(0, 0, 1, 1).data].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
    const base = document.documentElement.classList.contains("dark") ? "#000" : "#fff"
    return [...document.querySelectorAll("[data-slot=input], [data-slot=textarea], [data-slot=select-trigger], [data-slot=input-group], [role=combobox], [data-slot=checkbox], [data-slot=radio-group-item], [class*='border-(--field)']")].flatMap((e) => {
      const style = getComputedStyle(e)
      if (!e.checkVisibility() || e.matches(":focus, [aria-invalid=true], :has([aria-invalid=true], :focus)")) return []
      const grounds = []
      for (let up = e.parentElement; up; up = up.parentElement) grounds.unshift(getComputedStyle(up).backgroundColor)
      const outside = light([base, ...grounds]), edge = light([base, ...grounds, style.backgroundColor, style.borderTopColor])
      const ratio = (Math.max(outside, edge) + 0.05) / (Math.min(outside, edge) + 0.05)
      return ratio < 3 ? [e.dataset.testid + " " + ratio.toFixed(2)] : []
    }).slice(0, 4)
  })()`

  const require = createRequire(import.meta.url)
  const axe = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8")
  /** What axe finds against WCAG 2.2 A and AA and its own good practice, one line each. `within` is a selector. */
  /** Waits until something is true. A fixed pause is too short on a slow computer. */
  const until = async (expression, tries = 100) => {
    for (let i = 0; i < tries; i++) {
      if (await js(expression)) return true
      await sleep(50)
    }
    return false
  }
  /** Colours fade when the mode changes. An endless animation, such as a skeleton's, never ends. */
  /** A dialog that is not drawn yet counts as moving: axe takes the page behind it for one without a dialog. */
  const settled = () => until(`![...document.querySelectorAll("[role=dialog], [role=alertdialog]")].some((e) => getComputedStyle(e).opacity === "0") && !document.getAnimations().some((a) => a.playState === "running" && a.effect?.getComputedTiming().iterations !== Infinity)`)
  const a11y = async (within) => {
    await settled()
    if (!(await js("!!window.axe"))) await js(`${axe}; 1`)
    // The colours of text are measured by PROBE, which knows the grounds of the macOS style.
    return js(`axe.run(${within ? JSON.stringify(within) : "document"}, { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"], resultTypes: ["violations"], rules: { "color-contrast": { enabled: document.documentElement.dataset.style !== "macos" } } }).then(({ violations }) => violations.flatMap(({ id, nodes }) => nodes.slice(0, 3).map((node) => id + ": " + node.html.slice(0, 160))))`)
  }
  /** Square buttons with one icon whose middle is not the middle of the button. */
  const offCentre = () => js(`[...document.querySelectorAll("button")].filter((e) => e.offsetWidth > 0 && Math.abs(e.offsetWidth - e.offsetHeight) <= 1).flatMap((e) => { const icons = [...e.querySelectorAll("svg")].filter((icon) => icon.getBoundingClientRect().width); if (icons.length !== 1) return []; const a = icons[0].getBoundingClientRect(), b = e.getBoundingClientRect(); const x = a.x + a.width / 2 - b.x - b.width / 2, y = a.y + a.height / 2 - b.y - b.height / 2; return Math.max(Math.abs(x), Math.abs(y)) > 1 ? [(e.ariaLabel || e.textContent) + " " + x + ", " + y] : [] })`)

  /** Prints the result and ends the process. */
  const finish = async () => {
    socket.close()
    chrome.kill()
    server.close()
    await sleep(300)
    try {
      rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
    } catch {
      console.log(`The browser still holds ${profile}. The results stand.`)
    }
    console.log(failures ? `${failures} failed` : "all passed")
    process.exit(failures ? 1 : 0)
  }
  await send("Runtime.enable")
  await send("Page.enable")
  await media()
  return { url, send, media, js, sleep, until, settled, press, type, size, named, click, screenshot, check, consoleProblems, PROBE, EDGES, a11y, offCentre, finish }
}
