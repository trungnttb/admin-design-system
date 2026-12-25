// Measures one AI doing the same task in the built app with browser tools and with the page agent. It spends tokens of the account that
// `claude` is signed in to, so no check runs it. Each run opens one browser.
// Run: npx vite build && node scripts/measure-agent.mjs <create|approve> <browser|agent> [how many runs]
import { spawn, spawnSync } from "node:child_process"
import { mkdtempSync } from "node:fs"
import { createServer } from "node:http"
import { tmpdir } from "node:os"
import { join } from "node:path"

import { openApp } from "../../../scripts/browser.mjs"

const [taskName, way, runs = "1"] = process.argv.slice(2)
if (taskName === "call") {
  // What the measured AI runs: call <port> <tool> [json]
  const [port, tool, input = "{}"] = process.argv.slice(3)
  console.log(
    await (
      await fetch(`http://127.0.0.1:${port}/${tool}`, {
        method: "POST",
        body: input,
      })
    ).text()
  )
  process.exit(0)
}
if (Number(runs) > 1) {
  for (let run = 0; run < Number(runs); run++)
    spawnSync(process.execPath, [import.meta.filename, taskName, way], {
      stdio: "inherit",
    })
  process.exit(0)
}
const { url, send, js, size, until, sleep, press, type, finish } =
  await openApp("examples/erp")

const TASKS = {
  create: {
    path: "purchase-orders/new",
    prompt:
      "Create and send a purchase order: supplier Thép Minh Khoa, approval deadline 28/12/2026, department Sản xuất, currency VND, one line: item 'Găng tay chống cắt', quantity 40, unit 'đôi', unit price 85000. The form is open.",
    right: `(() => { const t = document.querySelector("#content").innerText; return /purchase-orders\\/PO-\\d+$/.test(location.pathname) && ["Thép Minh Khoa", "28/12/2026", "Sản xuất", "Găng tay chống cắt", "40", "đôi", "85.000", "3.400.000"].every((x) => t.includes(x)) })()`,
  },
  approve: {
    path: "purchase-orders",
    prompt:
      "In the list of purchase orders, approve the two orders PO-1053 and PO-1058, and no others. A person will be asked by the browser when needed; that is expected.",
    // The app holds its data in memory, so it is read by going through its own links.
    right: `(async () => {
      const wait = (ms) => new Promise((r) => setTimeout(r, ms))
      document.querySelector("[data-testid=app-shell-nav-purchase-orders]").click(); await wait(500)
      document.querySelector("[data-testid=orders-tab-option-done]").click(); await wait(500)
      const rows = [...document.querySelectorAll("[data-testid^=orders-row-]")].map((r) => r.innerText)
      return rows.length === 2 && ["PO-1053", "PO-1058"].every((c) => rows.some((r) => r.includes(c) && r.includes("Đã duyệt")))
    })()`,
  },
}
const task = TASKS[taskName]

await send("Page.addScriptToEvaluateOnNewDocument", {
  source: `document.modelContext = { tools: {}, registerTool(tool) { this.tools[tool.name] = tool } }; window.confirm = () => true`,
})
await size(1360, 900)
await send("Page.navigate", { url: url + task.path })
await until(
  `!!document.querySelector("h1") && !!document.modelContext?.tools.page_act`
)
await sleep(500)

// An accessibility snapshot with refs, as common browser tools for AI give it.
const SNAPSHOT = `(() => {
  const roles = { A: "link", BUTTON: "button", INPUT: "textbox", TEXTAREA: "textbox", H1: "heading", H2: "heading", H3: "heading", TABLE: "table", TR: "row", TD: "cell", TH: "columnheader", NAV: "navigation", MAIN: "main", UL: "list", LI: "listitem", P: "paragraph", LABEL: "label" }
  window.refs = []
  const out = []
  const walk = (e, depth) => {
    if (e.nodeType === 3) { const t = e.data.replace(/\\s+/g, " ").trim(); if (t) out.push("  ".repeat(depth) + "- text: " + t); return }
    if (e.nodeType !== 1 || /^(SCRIPT|STYLE|SVG)$/i.test(e.tagName) || e.closest("[aria-hidden=true],[inert]") || !e.checkVisibility({ visibilityProperty: true })) return
    const role = e.getAttribute("role") ?? (e.type === "checkbox" ? "checkbox" : roles[e.tagName])
    let next = depth
    if (role) {
      const leaf = [...e.childNodes].every((n) => n.nodeType === 3 || /svg/i.test(n.nodeName))
      const name = e.getAttribute("aria-label") ?? [...(e.labels ?? [])].map((l) => l.innerText).join(" ") ?? ""
      const text = leaf ? e.textContent.trim() : ""
      const usable = /^(link|button|textbox|checkbox|switch|radio|combobox|tab|menuitem|option|searchbox)/.test(role)
      const ref = usable ? " [ref=e" + refs.push(e) + "]" : ""
      const state = ["checked", "expanded", "pressed", "selected", "disabled", "invalid", "current"].filter((k) => e.getAttribute("aria-" + k) && e.getAttribute("aria-" + k) !== "false").map((k) => " [" + k + "]").join("") + (e.disabled ? " [disabled]" : "")
      out.push("  ".repeat(depth) + "- " + role + (name || text ? " " + JSON.stringify(name || text) : "") + ref + state + (e.value && role === "textbox" ? ": " + e.value : ""))
      if (leaf) return
      next++
    }
    for (const child of e.childNodes) walk(child, next)
  }
  walk(document.body, 0)
  return "url: " + location.pathname + location.search + "\\n" + out.join("\\n")
})()`
const mouse = async (ref) => {
  const spot = await js(
    `(() => { const e = window.refs?.[${Number(String(ref).replace(/\D/g, "")) - 1}]; if (!e?.isConnected) return null; e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] })()`
  )
  if (!spot) return false
  for (const kind of ["mouseMoved", "mousePressed", "mouseReleased"])
    await send("Input.dispatchMouseEvent", {
      type: kind,
      x: spot[0],
      y: spot[1],
      button: kind === "mouseMoved" ? "none" : "left",
      clickCount: 1,
    })
  await sleep(350)
  return true
}
const stale = "That ref is not on the page any more. Take a snapshot."
const BROWSER = {
  snapshot: () => js(SNAPSHOT),
  click: async ({ ref }) => ((await mouse(ref)) ? js(SNAPSHOT) : stale),
  type: async ({ ref, text }) => {
    if (!(await mouse(ref))) return stale
    await js(`document.activeElement.select?.()`)
    await type(text)
    await sleep(200)
    return js(SNAPSHOT)
  },
  press: async ({ key }) => {
    await press(key)
    await sleep(250)
    return js(SNAPSHOT)
  },
}
const page = (name) => (input) =>
  js(
    `Promise.resolve(document.modelContext.tools.${name}.execute(${JSON.stringify(input)})).then((a) => a.content[0].text)`
  )
const AGENT = {
  page_look: page("page_look"),
  page_read: page("page_read"),
  page_act: page("page_act"),
}
const tools = way === "agent" ? AGENT : BROWSER

let calls = 0
const server = createServer(async (request, response) => {
  let body = ""
  for await (const chunk of request) body += chunk
  const name = request.url.slice(1)
  calls++
  try {
    response.end(
      tools[name]
        ? await tools[name](JSON.parse(body || "{}"))
        : `No such tool. Tools: ${Object.keys(tools).join(", ")}`
    )
  } catch (error) {
    response.end(`Error: ${error.message}`)
  }
})
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve))
const command = `node ${import.meta.filename} call ${server.address().port}`

const HOW = {
  browser: `${command} snapshot
${command} click '{"ref":"e12"}'
${command} type '{"ref":"e12","text":"hello"}'  (replaces what is in the field)
${command} press '{"key":"Enter"}'  (Tab, Enter, Escape, ArrowUp, ArrowDown)
Each answers with an accessibility snapshot of the page after it. Refs are valid only for the latest snapshot.`,
  agent: await js(
    `Object.values(document.modelContext.tools).map((t) => t.name + ": " + t.description).join("\\n")`
  ).then(
    (text) => `${command} page_look
${command} page_read
${command} page_act '{"steps":[{"id":"some-id","value":"text"},{"id":"some-button"}]}'
${text}`
  ),
}
const system = `You use a web app for a person, only through this command in Bash, one tool per call:\n${HOW[way]}\nDo the task, check that it worked, then answer with one short sentence.`

const started = Date.now()
const args = [
  "-p",
  task.prompt,
  "--system-prompt",
  system,
  "--tools",
  "Bash",
  "--allowedTools",
  `Bash(${command}:*)`,
  "--disable-slash-commands",
  "--strict-mcp-config",
  "--setting-sources",
  "",
  "--no-session-persistence",
  "--output-format",
  "json",
  "--model",
  "sonnet",
]
const child = spawn("claude", args, {
  cwd: mkdtempSync(join(tmpdir(), "bench-")),
  stdio: ["ignore", "pipe", "pipe"],
})
let [out, problems] = ["", ""]
child.stdout.on("data", (chunk) => (out += chunk))
child.stderr.on("data", (chunk) => (problems += chunk))
const limit = setTimeout(() => child.kill(), 280_000)
await new Promise((resolve) => child.on("close", resolve))
clearTimeout(limit)
const seconds = Math.round((Date.now() - started) / 100) / 10
let result = {}
try {
  result = JSON.parse(out)
} catch {
  console.log("no JSON:", out.slice(0, 300), problems.slice(0, 300))
}
const right = await js(task.right)
const u = result.usage ?? {}
const row = {
  task: taskName,
  way,
  right,
  calls,
  seconds,
  turns: result.num_turns,
  tokens:
    (u.input_tokens ?? 0) +
    (u.cache_creation_input_tokens ?? 0) +
    (u.cache_read_input_tokens ?? 0) +
    (u.output_tokens ?? 0),
  output: u.output_tokens,
  usd: result.total_cost_usd,
  models: Object.keys(result.modelUsage ?? {}),
  denied: result.permission_denials?.length,
  said: String(result.result ?? "").slice(0, 160),
}
console.log(JSON.stringify(row))
server.close()
await finish()
