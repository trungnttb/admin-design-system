// Opens the built app and checks every page. Run it with `npm run check`; needs `npm ci` in the design system's folder as well, and Chrome or Edge.
import { spawn } from "node:child_process"

import { fewAtOnce, openApp } from "../../../scripts/browser.mjs"

const PARTS = ["flows", "by-hand", "agent", "new-screens", "a11y-first", "a11y-second", "macos-light", "macos-dark", "default-light", "default-dark", "macos-dark-coffee", "macos-dark-midnight"]
const part = process.argv[2]
if (!part) {
  const codes = await fewAtOnce(
    PARTS,
    (name) =>
      new Promise((resolve) => {
        const child = spawn(process.execPath, [import.meta.filename, name], { stdio: ["ignore", "pipe", "pipe"] })
        let output = ""
        child.stdout.on("data", (chunk) => (output += chunk))
        child.stderr.on("data", (chunk) => (output += chunk))
        child.on("close", (code) => {
          console.log(`\n${name}\n${output.trim()}`)
          resolve(code)
        })
      })
  )
  process.exit(codes.some(Boolean) ? 1 : 0)
}

const { send, js, sleep, size, click, press, type, check, PROBE, a11y, until, offCentre, settled, consoleProblems, finish, url } = await openApp("examples/erp")
const go = async (p) => {
  await send("Page.navigate", { url: url + p })
  for (let i = 0; i < 60; i++) {
    await sleep(60)
    if (await js(`document.readyState === "complete" && !!document.querySelector("h1")`)) break
  }
  await sleep(180)
}
const search = () => js("location.search")
const body = () => js("document.body.innerText")
const TABLES = ["", "transactions", "tasks", "users", "purchasing", "purchase-orders?tab=all", "suppliers", "suppliers/NCC-002"]
const PAGES = [
  "",
  "business",
  "payments",
  "transactions",
  "purchasing",
  "purchase-orders?tab=all",
  "purchase-orders/new",
  "purchase-orders/PO-1042",
  "suppliers",
  "suppliers/NCC-002",
  "suppliers/NCC-090",
  "products",
  "shifts",
  "mail",
  "channels",
  "tasks",
  "users",
  "chats",
  "calendar",
  "assistant",
  "board",
  "plans",
  "plans/compare",
  "plans/single",
  "settings/profile",
  "settings/account",
  "settings/appearance",
  "settings/notifications",
  "settings/menu",
  "help",
  "sign-in",
  "sign-in/split",
  "sign-up",
  "sign-up/split",
  "reset-password",
  "reset-password/split",
  "errors/not-found",
  "errors/forbidden",
  "errors/failed",
  "errors/signed-out",
  "errors/maintenance",
  "nope",
]
await size(1440)
if (part === "flows") {
  for (const p of TABLES) {
    await go(p)
    const r = await js(
      `(() => { const n = [...document.querySelectorAll("[data-slot=pagination]")]; const rows = document.querySelectorAll("#content [data-slot=table-body] tr").length; return { pagers: n.length, rows, sizes: document.querySelectorAll("#content [data-slot=select-trigger][aria-label='Số dòng mỗi trang']").length, buttons: n[0]?.querySelectorAll("li button").length } })()`
    )
    check(`table of /${p} has page numbers and rows per page`, r.pagers === 1 && r.sizes === 1 && r.rows > 0, r)
    if (r.buttons > 1) {
      const first = await js(`document.querySelector("#content [data-slot=table-body] tr").innerText`)
      await js(`[...document.querySelectorAll("[data-slot=pagination] li button")].find((e) => e.innerText.trim() === "2").click()`)
      await sleep(200)
      check(`  page 2 of /${p} shows other rows`, first !== (await js(`document.querySelector("#content [data-slot=table-body] tr").innerText`)))
    }
  }
  await go("")
  await click("Xem dạng bảng")
  await sleep(200)
  check("the table of a chart has pages", (await js(`document.querySelectorAll("[data-slot=pagination]").length`)) === 2)
  const figures = `[...document.querySelectorAll("#content a[href^='/purchase-orders?tab=']")].map((e) => e.innerText)`
  const onOverview = JSON.stringify(await js(figures))
  await go("purchasing")
  check("the overview has the figures of purchasing", onOverview.length > 40 && onOverview === JSON.stringify(await js(figures)), onOverview)
  check("no branch to choose in purchasing", !(await js(`!!document.querySelector("button[aria-label^='Chi nhánh']")`)))
  check("badge of waiting orders", (await js(`document.querySelector("a[href='/purchase-orders']").closest("li").innerText`)).includes("24"))
  for (const [address, filter] of [["purchase-orders", "orders-department"], ["suppliers", "suppliers-category"]]) {
    await go(address)
    const shown = await js(`document.querySelector("[data-testid='${filter}']").innerText.trim()`)
    check(`${filter} shows a label, not its value`, shown.startsWith("Tất cả"), shown)
  }
  await go("purchase-orders")
  await js(`document.querySelector("[data-slot=table-body] input[type=checkbox]").click()`)
  await sleep(200)
  await click("Duyệt 1")
  await sleep(400)
  check("approving updates the menu badge", (await js(`document.querySelector("a[href='/purchase-orders']").closest("li").innerText`)).includes("23"))
  const follow = async (path) => {
    await js(`document.querySelector("[data-slot=sidebar] a[href='${path}']").click()`)
    await sleep(500)
    return JSON.stringify(await js(figures))
  }
  const approved = [await follow("/"), await follow("/purchasing")]
  check("after approving, the overview and purchasing agree on new figures", approved[0] === approved[1] && approved[0] !== onOverview, approved)
  await js(`[...document.querySelectorAll("[data-sonner-toast] button")].find((e) => e.innerText.trim() === "Hoàn tác").click()`)
  await sleep(400)
  check("undo brings the old figures back", (await follow("/")) === onOverview)
  for (const [word, path] of [
    ["1045", "/purchase-orders/PO-1045"],
    ["thep minh", "/suppliers/"],
  ]) {
    await go("board")
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, modifiers: 2 })
    await until(`document.activeElement.role === "combobox"`)
    await type(word)
    await until(`document.activeElement.value === "${word}" && !!document.querySelector("[cmdk-item][aria-selected=true]")`)
    await sleep(100)
    await press("Enter")
    await until(`location.pathname.startsWith("${path}") && !!document.querySelector("nav[aria-label='Đường dẫn'] a")`)
    check(`search "${word}" opens ${path}`, (await js("location.pathname")).startsWith(path), await js("location.pathname"))
  }
  check("breadcrumb leads back", await js(`!!document.querySelector("nav[aria-label='Đường dẫn'] a[href='/suppliers']")`))
  await go("")
  await js("window.scrollTo(0, 600); 1")
  await click("Kinh doanh")
  await sleep(400)
  check("a link opens the next page at its top", (await js("location.pathname + scrollY")) === "/business0", await js("location.pathname + scrollY"))
  for (const address of ["users?size=-3", "purchase-orders?page=1.5&size=7", "transactions?page=x"]) {
    await go(address)
    check(`/${address} still shows a proper page`, /(^|\n)1–10 trong/.test(await body()), await body().then((t) => t.match(/.*trong \d+/)?.[0]))
  }
  await size(400)
  await go("purchase-orders/PO-1042")
  check(
    "a phone shows the whole total of an order",
    await js(
      `(() => { const e = [...document.querySelectorAll("p span")].find((e) => e.innerText === "186.400.000 VND").getBoundingClientRect(); return e.left >= 0 && e.right <= innerWidth })()`
    )
  )
  await size(1440)
  await go("settings/profile")
  check("settings has its own menu", (await body()).includes("Quay lại menu chính"))
  await go("settings/appearance")
  check("macOS offers glass and motion", (await body()).includes("Nền kính") && (await body()).includes("Chuyển động"))
  await go("purchase-orders/new")
  check("new order names the page", (await js("document.title")) === "Tạo đơn mua hàng · ERP Admin", await js("document.title"))
  for (const [locale, name] of [["en", "English"], ["ja", "Japanese"]]) {
    await js(`localStorage.setItem("erp.locale", "${locale}"); 1`)
    const left = []
    for (const p of PAGES) {
      await go(p)
      const w = await js(
        `[...document.querySelectorAll("h1, h1 + p, h2, h2 + p, thead th, label, dt, button, a, [data-slot=card-title], [data-slot=card-description], [aria-label], [placeholder]")].filter((e) => e.checkVisibility() && !e.closest("tbody, main li, [data-card], [role=log], article, figure")).flatMap((e) => [e.matches("section, nav, ul, ol, table, form, div") ? "" : e.innerText, e.ariaLabel, e.placeholder]).filter(Boolean)`
      )
      const f = w.filter((x) => /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i.test(x) && !/Phạm Gia Linh|Bao bì Lộc Thịnh/.test(x))
      if (f.length) left.push([p, [...new Set(f)].slice(0, 3)])
    }
    check(`no Vietnamese left in the interface in ${name}`, left.length === 0, left)
  }
} else if (part === "agent") {
  // An AI in the browser works through WebMCP. Here the tools are caught instead, and the person's answer is set by hand.
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `if (location.search !== "?without") document.modelContext = { tools: {}, registerTool(tool, { signal }) { this.tools[tool.name] = tool; signal.addEventListener("abort", () => { if (this.tools[tool.name] === tool) delete this.tools[tool.name] }) } }; window.asked = []; window.confirm = (text) => { asked.push(text); return window.yes === true }`,
  })
  const tool = (name, input = {}) => js(`Promise.resolve(document.modelContext.tools.${name}.execute(${JSON.stringify(input)})).then((answer) => answer.content[0].text)`)
  const act = (...steps) => tool("page_act", { steps })
  const look = () => tool("page_look")

  await go("purchase-orders/new")
  const form = await look()
  const ids = form.split("\n").flatMap((line) => /^([\w.-]+): (?:text|choice|switch|button|link)/.exec(line)?.[1] ?? [])
  check("the page lists its controls, each name once", ids.length > 15 && new Set(ids).size === ids.length && ids.includes("field-vendor"), ids)
  const wrong = await act({ id: "field-department", value: "Không có" }, { id: "order-form-submit" })
  check("a wrong option names the right ones and stops there", /^FAILED field-department.*production "Sản xuất"/.test(wrong) && wrong.includes("not done: the 1 after it"), wrong)
  const filled = await act({ id: "field-vendor", value: "thep minh khoa" }, { id: "field-dueAt", value: "28/12/2026" }, { id: "field-department", value: "Sản xuất" }, { id: "field-lines.0.name", value: "Găng tay" }, { id: "field-lines.0.quantity", value: 40 }, { id: "field-lines.0.unit", value: "đôi" }, { id: "field-lines.0.unitPrice", value: 85000 }, { id: "order-form-submit" })
  check("a whole form is filled in and sent in one go", !filled.includes("FAILED") && /page: .*purchase-orders\/PO-\d+\)/.test(filled) && (await tool("page_read")).includes("3.400.000"), filled)

  await go("purchase-orders?tab=all")
  const no = await act({ id: "orders-select-PO-1042", value: true }, { id: "orders-approve-selected" })
  check("approving asks the person, and a no stops it", no.includes("FAILED orders-approve-selected: the person said no") && (await js("asked.length")) === 1 && !(await look()).includes("186.400.000 VND | 20/12/2026 | Đã duyệt"), no)
  check("the person reads what is asked", (await js("asked[0]")).includes("Duyệt 1 đơn"), await js("asked[0]"))
  await js("window.yes = true")
  const yes = await act({ id: "orders-approve-selected" })
  check("a yes does it", yes.includes("ok orders-approve-selected") && yes.includes("186.400.000 VND | 20/12/2026 | Đã duyệt"), yes)

  await go("suppliers")
  await act({ id: "supplier-add" })
  const inDialog = await look()
  check("behind a dialog nothing can be used", inDialog.includes("dialog: ") && !inDialog.includes("app-shell-nav"), inDialog)
  const several = await act({ id: "field-categories", value: "materials" }, { id: "field-name", value: "Thép Thử Nghiệm" })
  check("a list for several values closes again, and the dialog stays", !several.includes("FAILED") && (await look()).includes("dialog: ") && (await js(`document.querySelector("[data-testid=field-categories]").ariaExpanded`)) === "false", several)

  await go("sign-in")
  check("before signing in nothing is offered", await js(`Object.keys(document.modelContext.tools).length === 0`))
  await go("purchase-orders")
  await js(`document.querySelector("[data-testid=orders-search]").type = "password"; document.querySelector("[data-testid=orders-search]").value = "abc123"; document.querySelector("[data-testid=orders-export]").dataset.agentHidden = ""`)
  const kept = `${await look()}\n${await tool("page_read")}`
  check("a password is neither read nor filled in", kept.includes('orders-search: text "Tìm kiếm" = "(secret)"') && !kept.includes("abc123") && (await act({ id: "orders-search", value: "x" })).includes("a person has to fill this in"), kept.slice(0, 600))
  check("a part marked as hidden is not there", !kept.includes("orders-export") && !kept.includes("Xuất CSV") && (await act({ id: "orders-export" })).includes("not on the page"))

  await go("?without")
  check("without WebMCP the app runs as before", await js(`!document.modelContext && document.querySelectorAll("h1").length === 1`))
} else if (part === "by-hand") {
  // What a person does with a mouse and a keyboard: real presses, because element.click() skips the pointer and the focus.
  const at = (id) => `document.querySelector('[data-testid="${id}"]')`
  const says = (id) => js(`${at(id)}?.innerText.trim() ?? ""`)
  const mouse = (kind, [x, y], buttons = 1) => send("Input.dispatchMouseEvent", { type: kind, x, y, button: kind === "mouseMoved" && !buttons ? "none" : "left", buttons, clickCount: 1 })
  const middle = (id) => js(`(() => { const e = ${at(id)}; e.scrollIntoView({ block: "nearest", inline: "nearest" }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] })()`)
  const tap = async (id) => {
    if (!(await until(`!!${at(id)}`))) throw new Error(`Nothing on the page is ${id}`)
    await settled()
    const point = await middle(id)
    await mouse("mouseMoved", point, 0)
    await mouse("mousePressed", point)
    await mouse("mouseReleased", point, 0)
  }
  const drawn = (id) => until(`!!${at(id)}?.checkVisibility()`)
  const gone = (id) => until(`!${at(id)}?.checkVisibility()`)
  const focused = (id) => until(`document.activeElement === ${at(id)}`)
  const focus = () => js(`document.activeElement.dataset.testid ?? document.activeElement.outerHTML.slice(0, 160)`)

  await go("purchase-orders?tab=all")
  const top = () => js(`${at("orders-table")}.getBoundingClientRect().top`)
  const before = await top()
  await tap("orders-select-PO-1042")
  const bar = await drawn("orders-approve-selected")
  check("choosing a row shows the actions and does not move the table", bar && (await top()) === before, [bar, before, await top()])
  await tap("orders-approve-selected")
  check("the approved row lights up", await until(`${at("orders-row-PO-1042")}.getAnimations({ subtree: true }).some((a) => a.animationName === "row-changed")`, 20))
  check("and stops", await until(`!document.getAnimations().some((a) => a.animationName === "row-changed")`))

  await js(`window.scrollTo(0, 0); 1`)
  await tap("orders-tab-option-all")
  await tap("orders-select-PO-1038")
  await drawn("orders-selection-clear")
  await tap("orders-selection-clear")
  check("emptying the selection is said to a screen reader", await until(`${at("orders-selection-status")}.innerText.trim() === "Chưa chọn dòng nào"`, 40), await says("orders-selection-status"))
  await tap("date-range-picker")
  await drawn("date-range-picker-menu")
  const days = await js(`(() => { document.querySelector("[data-testid=date-range-picker-menu] td[data-day] button[tabindex='0']").focus(); return document.activeElement.closest("td").dataset.day })()`)
  await press("ArrowRight")
  check("arrows move between the days of a range too", await until(`Date.parse(document.activeElement.closest("td[data-day]")?.dataset.day) - Date.parse("${days}") === 864e5`, 40), [days, await focus()])

  await go("transactions")
  const marks = () => js(`[...document.querySelectorAll("[data-slot=sidebar] a")].filter((e) => e.checkVisibility() && (e.ariaCurrent === "page" || "active" in e.dataset)).map((e) => e.dataset.testid).join()`)
  check("the menu marks one item, the page itself", (await marks()) === "app-shell-nav-transactions", await marks())
  const spare = await js(`(() => { const e = document.querySelector("[data-slot=sidebar-content]"); return e.scrollWidth - e.clientWidth })()`)
  check("an open submenu does not make the menu scroll sideways", spare === 0, spare)
  await tap("app-shell-sidebar-toggle")
  check("folded to icons, the item above it is marked instead", await until(`document.querySelector("[data-slot=sidebar]").dataset.state === "collapsed" && document.querySelector("[data-testid=app-shell-nav-group-payments]").ariaCurrent === "page"`, 40), await marks())
  await tap("app-shell-sidebar-toggle")

  await go("board")
  const card = await js(`document.querySelector("[data-column] [data-card]").dataset.card`)
  const columns = await js(`[...document.querySelectorAll("[data-column]")].map((e) => e.dataset.column)`)
  const cardIn = (column) => until(`!!document.querySelector('[data-column="${column}"] [data-card="${card}"]')`, 40)
  const kanban = await js(`document.querySelector("[data-card]").dataset.testid.replace(/-card-.*/, "")`)
  await tap(`${kanban}-actions-${card}`)
  await tap(`${kanban}-move-${card}-${columns[1]}`)
  check("the menu of a card moves it, and the focus goes along", (await cardIn(columns[1])) && (await focused(`${kanban}-actions-${card}`)), await focus())
  await settled()
  const from = await js(`(() => { const b = ${at(`${kanban}-card-${card}`)}.getBoundingClientRect(); return [b.x + 20, b.bottom - 8] })()`)
  const to = await js(`(() => { const b = ${at(`${kanban}-column-${columns[2]}`)}.getBoundingClientRect(); return [b.x + 60, b.y + 80] })()`)
  await mouse("mouseMoved", from, 0)
  await mouse("mousePressed", from)
  for (let step = 1; step <= 8; step++) await mouse("mouseMoved", [from[0] + ((to[0] - from[0]) * step) / 8, from[1] + ((to[1] - from[1]) * step) / 8])
  const ghost = await js(`!!document.querySelector("[data-slot=drag-ghost]")`)
  await mouse("mouseReleased", to, 0)
  check("a card can be dragged to another column", ghost && (await cardIn(columns[2])), ghost)

  await go("assistant")
  await send("Browser.grantPermissions", { permissions: ["clipboardReadWrite", "clipboardSanitizedWrite"], origin: new URL(url).origin })
  await js(`[...document.querySelectorAll("#content button")].find((e) => e.checkVisibility() && e.innerText.trim() && !e.ariaHasPopup).click(); 1`)
  await until(`!!${at("assistant-copy-0-action")}`, 400)
  await tap("assistant-copy-0-action")
  const ticked = await until(`${at("assistant-copy-0-status")}.innerText !== "" && !!${at("assistant-copy-0-action")}.querySelector(".lucide-check")`, 20)
  const copied = await js(`navigator.clipboard.readText()`)
  check("the answer is copied and the button shows a tick", ticked && copied.length > 20, [ticked, copied])
  check("for two seconds", await until(`${at("assistant-copy-0-status")}.innerText === "" && !!${at("assistant-copy-0-action")}.querySelector(".lucide-copy")`, 80))

  await go("suppliers")
  const rows = () => js(`document.querySelectorAll("[data-testid^=suppliers-row-]").length`)
  const all = await rows()
  await tap("suppliers-category")
  const category = await until(`!!document.querySelector("[role=option]")`) && (await js(`document.querySelectorAll("[role=option]")[1].dataset.testid`))
  const label = await says(category)
  await tap(category)
  check("a category filters the suppliers, and the filter shows its label", (await until(`${at("suppliers-category")}.innerText.trim() === ${JSON.stringify(label)} && document.querySelectorAll("[data-testid^=suppliers-row-]").length < ${all}`)) && (await rows()) > 0, [label, await says("suppliers-category"), all, await rows()])
  const heads = `document.querySelectorAll("[data-testid=suppliers-table] thead th").length`
  const shown = await js(heads)
  const picker = await js(`[...document.querySelectorAll("#content [data-testid]")].find((e) => /columns?(-picker)?$|column-picker/.test(e.dataset.testid) && e.tagName === "BUTTON").dataset.testid`)
  await tap(picker)
  await until(`!!document.querySelector("[role=menuitemcheckbox]")`)
  await tap(await js(`document.querySelector("[role=menuitemcheckbox]").dataset.testid`))
  check("a column can be hidden, and the menu stays open for the next one", (await until(`${heads} === ${shown - 1}`)) && (await js(`!!document.querySelector("[role=menuitemcheckbox]")?.checkVisibility()`)), [shown, await js(heads)])
  await press("Escape")
  check("Escape gives the focus back to the button of the columns", await focused(picker), await focus())

  await tap("supplier-add")
  await drawn("supplier-form")
  await tap("supplier-form-submit")
  check("a new supplier says what is missing", await until(`${at("supplier-form")}.querySelectorAll("[aria-invalid=true]").length >= 4`), await says("supplier-form"))
  await tap("field-name")
  await type("Công ty Thử Nghiệm")
  await tap("field-categories")
  // The list is drawn a moment before the keyboard is in it.
  await focused("field-categories-search")
  await until(`!!document.querySelector("[data-testid=field-categories-menu] [role=option]")`)
  await press("Enter")
  await press("Escape")
  const stays = (await gone("field-categories-menu")) && (await js(`!!${at("supplier-form")}?.checkVisibility()`))
  for (const [field, text] of [["field-contact", "Trần An"], ["field-phone", "0900000000"], ["field-paymentDays", "30"]]) {
    await tap(field)
    await js(`${at(field)}.select(); 1`)
    await type(text)
  }
  await tap("field-currency")
  await tap("field-currency-option-USD")
  const currency = await until(`${at("field-currency")}.innerText.trim() === "USD"`, 40)
  await tap("supplier-form-submit")
  check("a filled in form adds the supplier, and Escape in its list closes only the list", stays && currency && (await gone("supplier-form")) && (await until(`document.body.innerText.includes("Công ty Thử Nghiệm")`)), [stays, currency, await says("supplier-form")])

  for (const width of [1440, 400]) {
    await size(width)
    await go("suppliers")
    const wrong = []
    for (const [trigger, popup] of [["command-palette", "command-palette-input"], ["notifications", "notifications-menu"], ["language-menu", "language-menu-menu"], ["theme-customizer", "theme-customizer-panel"]]) {
      await tap(trigger)
      const opened = await drawn(popup)
      await settled()
      await press("Escape")
      if (!opened || !(await gone(popup)) || !(await focused(trigger))) wrong.push([trigger, opened, await focus()])
    }
    check(`the menus of the top bar open, close on Escape and give the focus back at ${width}px`, wrong.length === 0, wrong)
  }

  // Last, because leaving a form with something in it makes the browser ask, and wait for an answer.
  await size(1440)
  await go("purchase-orders/new")
  await tap("field-vendor")
  await drawn("field-vendor-menu")
  await until(`${at("field-vendor-menu")}.contains(document.activeElement)`)
  await press("Tab")
  check("leaving the supplier empty says so below it", (await until(`${at("field-vendor")}.getAttribute("aria-invalid") === "true"`)) && (await body()).includes("Chọn nhà cung cấp."), await focus())
  await focused("field-dueAt")
  const day = `document.activeElement.closest("[data-day]")?.dataset.day`
  await tap("field-dueAt-open")
  const byMouse = await until(`!!${day}`)
  await press("Escape")
  const back = (await gone("field-dueAt-calendar")) && (await focused("field-dueAt-open"))
  await press("Enter")
  const byKeyboard = await until(`!!${day}`)
  const first = await js(day)
  await press("ArrowRight")
  const next = await until(`!!${day} && ${day} !== ${JSON.stringify(first)}`)
  await press("Enter")
  const taken = await until(`/^\\d\\d\\/\\d\\d\\/\\d{4}$/.test(${at("field-dueAt")}.value)`)
  check("the calendar opens on a day, arrows move and Enter takes it", byMouse && back && byKeyboard && next && taken, { byMouse, back, byKeyboard, next, taken, focus: await focus() })
} else if (part.startsWith("a11y")) {
  const half = Math.ceil(PAGES.length / 2)
  const pages = part === "a11y-first" ? PAGES.slice(0, half) : PAGES.slice(half)
  // They stand in a row or a card that has a name, and are found through it.
  const REPEATED = /^(status-badge|person(-avatar)?|thumbnail)$/
  const found = { barriers: [], crooked: [], twice: [], nameless: [], outside: [] }
  for (const p of pages) {
    await go(p)
    const wide = await a11y()
    if (wide.length) found.barriers.push([p, 1440, wide])
    const ids = await js(
      `(() => { const seen = {}; for (const e of document.querySelectorAll("[data-testid]")) if (e.checkVisibility()) (seen[e.dataset.testid] ??= []).push(e); return Object.keys(seen).filter((id) => seen[id].length > 1) })()`
    ).then((all) => all.filter((id) => !REPEATED.test(id)))
    if (ids.length) found.twice.push([p, ids])
    const bare = await js(
      `[...document.querySelectorAll("button, a[href], input:not([type=hidden]), textarea, [role=combobox], [aria-pressed], [role=switch]")].filter((e) => e.checkVisibility() && !e.dataset.testid && !e.closest("[aria-hidden=true], [data-sonner-toaster]")).map((e) => e.outerHTML.slice(0, 160))`
    )
    if (bare.length) found.nameless.push([p, bare.length, bare[0]])
    await size(400)
    await sleep(80)
    const outside = await js(
      `(() => {
        const scrolls = (e) => { for (let up = e.parentElement; up && up !== document.body; up = up.parentElement) if (/auto|scroll/.test(getComputedStyle(up).overflowX) && up.getBoundingClientRect().right <= innerWidth + 1) return true }
        const past = [...document.querySelectorAll("button, a[href], input, textarea, h1, h2, h3")].filter((e) => e.checkVisibility() && !e.closest(".sr-only") && e.getBoundingClientRect().right > innerWidth + 1 && !scrolls(e))
        return [document.documentElement.scrollWidth - innerWidth, ...past.map((e) => e.dataset.testid ?? e.tagName)]
      })()`
    )
    if (outside[0] > 0 || outside.length > 1) found.outside.push([p, outside.slice(0, 5)])
    const phone = await a11y()
    if (phone.length) found.barriers.push([p, 400, phone])
    const off = await offCentre()
    if (off.length) found.crooked.push([p, off])
    await size(1440)
  }
  check(`axe finds nothing on ${pages.length} pages at 1440 and 400px`, found.barriers.length === 0, JSON.stringify(found.barriers).slice(0, 6000))
  check("nothing goes past the right edge at 400px", found.outside.length === 0, JSON.stringify(found.outside))
  check("icons stand in the middle of their buttons at 400px", found.crooked.length === 0, found.crooked)
  check("every control on every page has a data-testid", found.nameless.length === 0, found.nameless)
  check("no data-testid is on a page twice", found.twice.length === 0, JSON.stringify(found.twice))
} else if (part === "new-screens") {
  const at = (id) => `document.querySelector('[data-testid="${id}"]')`
  const tap = async (id) => {
    await js(`${at(id)}.click(); 1`)
    await sleep(300)
  }

  // On a slow line the frame stays, with a skeleton where the page will be.
  const seen = async (expression) => {
    for (let tries = 0; tries < 400; tries++) {
      if (await js(expression)) return true
      await sleep(40)
    }
    return false
  }
  const latency = (milliseconds) => send("Network.emulateNetworkConditions", { offline: false, latency: milliseconds, downloadThroughput: -1, uploadThroughput: -1 })
  const grey = `${at("page-skeleton")} && document.querySelector("[data-slot=sidebar]") && !document.querySelector("h1")`
  await send("Network.enable")
  await send("Network.setCacheDisabled", { cacheDisabled: true })
  await go("help")
  await latency(1000)
  await js(`document.querySelector('[data-slot=sidebar] a[href="/tasks"]').click(); 1`)
  check("a page that loads slowly shows a skeleton in the frame", await seen(`!!(${grey})`))
  check("and then the page itself", await seen(`!${at("page-skeleton")} && location.pathname === "/tasks" && !!document.querySelector("h1")`))
  await send("Page.navigate", { url: url + "products" })
  check("so does the first page that is opened", await seen(`location.pathname === "/products" && !!(${grey})`))
  check("and that page follows too", await seen(`!${at("page-skeleton")} && !!document.querySelector("h1")`))
  await latency(0)
  await send("Network.setCacheDisabled", { cacheDisabled: false })
  const says = (id) => js(`${at(id)}?.innerText ?? ""`)
  await go("shifts")
  const week = await says("shifts-week")
  await tap("shifts-week-next")
  check("the next week has its own address", (await search()) === "?week=2026-12-28" && (await says("shifts-week")) !== week, await search())
  await tap("shifts-week-today")
  check("and there is a way back to this week", (await search()) === "" && (await says("shifts-week")) === week, await search())
  await js(`${at("shifts")}.querySelector("tbody button").click(); 1`)
  await until(`!!document.querySelector("[role=dialog]")`)
  const barriers = await a11y()
  check("axe finds nothing with a shift open", barriers.length === 0, barriers)
  await js(`document.querySelector("[data-testid^=attendance-choice-] [aria-pressed]").click(); 1`)
  await sleep(150)
  check("attendance counts who has been checked", (await body()).includes("Đã điểm danh 1/4 người"))
  await go("shifts?week=nonsense")
  check("an address nobody can read shows this week", (await says("shifts-week")) === week)

  await go("products")
  check("the first eight products and a second page", (await js(`document.querySelectorAll("[data-testid^=product-edit-]").length`)) === 8 && (await js(`!!${at("products-pagination")}`)))
  await tap("products-level-option-out")
  check("a level shows only its products, and is in the address", (await js(`document.querySelectorAll("[data-testid^=product-edit-]").length`)) === 2 && (await search()) === "?level=out", await search())
  await tap("product-add")
  await tap("product-form-submit")
  const missing = await body()
  check("a new product says what is missing", ["Nhập tên hàng.", "Chọn nhà cung cấp.", "Nhập số lớn hơn 0.", "Nhập đơn vị tính."].every((words) => missing.includes(words)))
  const form = await a11y()
  check("axe finds nothing in the form with its errors", form.length === 0, form)
  await go("products")
  await tap("product-edit-HH-204")
  await js(`${at("field-left")}.focus(); ${at("field-left")}.select(); 1`)
  await type("60")
  await tap("product-form-submit")
  check("a changed amount shows on the card", (await says("product-HH-204")).includes("60 / 500 đôi") && (await says("toast-success")).includes("Găng tay"), await says("product-HH-204"))

  await go("suppliers/NCC-001")
  const hidden = await says("supplier-bank-account")
  await js(`${at("supplier-bank-account")}.querySelector("button").click(); 1`)
  await sleep(100)
  check("a bank account is hidden until asked for", !hidden.includes("0000") && (await says("supplier-bank-account")).includes("0000"), hidden)
  await tap("supplier-toggle-active")
  check("an inactive supplier says so on its page", (await says("supplier-inactive")).includes("Không thể tạo thêm đơn mua"))
  await go("purchase-orders/PO-1042")
  check("a late order says by how many days", (await says("order-late")).includes("2 ngày"), await says("order-late"))
  await go("purchase-orders/new")
  await js(`${at("order-lines-add")}.click(); 1`)
  await sleep(200)
  check("a new order line gets the cursor", (await js(`document.activeElement.name`)) === "lines.1.name", await js(`document.activeElement.outerHTML.slice(0, 200)`))
} else {
  const [style, mode, preset] = part.split("-")
  await go("")
  await js(`localStorage.setItem("erp.appearance", ${JSON.stringify(JSON.stringify({ style, mode, ...(preset && { preset }) }))}); 1`)
  const bad = []
  for (const p of PAGES)
    for (const w of [1440, 1280, 400]) {
      await size(w)
      if (w === 1440) await go(p)
      await js(
        `document.getElementById("still") || document.head.insertAdjacentHTML("beforeend", "<style id=still>*{transition:none!important;animation:none!important}</style>"); 1`
      )
      const r = await js(PROBE),
        h = await js(`document.querySelectorAll("h1").length`)
      if (r.faint.length || r.spills.length || r.sideways > 0 || h !== 1) bad.push([p, w, h, r])
    }
  check(`${PAGES.length} pages at 3 widths, ${part}`, bad.length === 0, JSON.stringify(bad).slice(0, 1500))
}
check("console clean", consoleProblems.size === 0, [...consoleProblems].slice(0, 3))
await finish()
