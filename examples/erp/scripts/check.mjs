// Opens the built app and checks every page. Run it with `npm run check`; needs `npm ci` in the design system's folder as well, and Chrome or Edge.
import { spawn } from "node:child_process"

import { fewAtOnce, openApp } from "../../../scripts/browser.mjs"

const PARTS = ["flows", "new-screens", "a11y-first", "a11y-second", "macos-light", "macos-dark", "default-light", "default-dark", "macos-dark-coffee", "macos-dark-midnight"]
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

const { send, js, sleep, size, click, press, type, check, PROBE, a11y, until, offCentre, consoleProblems, finish, url } = await openApp("examples/erp")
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
