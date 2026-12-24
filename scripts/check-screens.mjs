// Opens every sample screen: contrast in light and dark, a phone's width, names of controls, leftover words of the other
// language. Then uses the ones that do something. Run: npm run check
import { openApp } from "./browser.mjs"

if (process.argv[2] === "sidebars") process.env.SHOW_SCROLLBARS = "1"

const { url, send, media, js, sleep, until, press, type, size, named, click, screenshot, check, consoleProblems, PROBE, a11y, offCentre, finish } = await openApp("screens")
/** The parts light, dark, macos and use run side by side, see check.mjs. Without a name both run here. */
const [part = "all"] = process.argv.slice(2).filter((word) => !word.startsWith("--"))

const PAGES = `/ /business /payments /transactions /mail /channels /tasks /users /chats /calendar /assistant /board /plans /plans/compare /plans/single
/errors/not-found /errors/forbidden /errors/failed /errors/signed-out /errors/maintenance /settings/profile /settings/account /settings/appearance
/settings/notifications /settings/menu /help /sign-in /sign-in/split /sign-up /sign-up/split /reset-password /reset-password/split`.split(/\s+/)

const go = async (path) => {
  await send("Page.navigate", { url: url.slice(0, -1) + path })
  for (let tries = 0; tries < 100; tries++) {
    await sleep(25)
    if (await js(`document.readyState === "complete" && !!document.querySelector("h1")`).catch(() => false)) break
  }
  await js("document.fonts.ready.then(() => 1)")
  await sleep(60)
}
/** Opens a page inside the running app: much faster than loading it. */
const open = async (path) => {
  await js(`history.pushState(null, "", "${path}"); dispatchEvent(new PopStateEvent("popstate")); 1`)
  await sleep(130)
  // On a slow computer the page is still being drawn by now: go on once the browser has nothing left to do.
  await js(`new Promise((done) => requestIdleCallback(() => requestAnimationFrame(() => done(1)), { timeout: 3000 }))`)
}
/** Changes page the way a click on a link does, without a reload, so the sample data stays. */
const link = async (href) => {
  await js(`document.querySelector('a[href="${href}"]').click(); 1`)
  await sleep(200)
}
const set = (key, value) => js(value === null ? `localStorage.removeItem("${key}"); 1` : `localStorage.setItem("${key}", ${JSON.stringify(value)}); 1`)
const text = (selector = "#content") => js(`document.querySelector(${JSON.stringify(selector)})?.innerText ?? ""`)
const DIALOG = `document.querySelector("[data-slot=dialog-content]")`
const field = async (name, value) => {
  await js(`(() => { const e = document.querySelector("[name=${name}]"); e.focus(); e.select() })(); 1`)
  await type(value)
}
const submit = async () => {
  await js(`(${DIALOG} ?? document).querySelector("[type=submit]").click(); 1`)
  await sleep(300)
}
const toast = () => js(`[...document.querySelectorAll("[data-sonner-toast]")].map((e) => e.innerText).join("|")`)
const rowCount = () => js(`document.querySelectorAll("#content tbody tr").length`)
const VIETNAMESE = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i

/** One mode of light and dark. The light half also measures a phone, the dark half also reads the English texts. */
async function sweep(mode) {
  await size(1440)
  await go("/")

  const faint = []
  const nameless = []
  const wide = []
  const spills = []
  const barriers = []
  const crooked = []
  await set("screens.appearance", JSON.stringify({ mode }))
  await go("/")
  await js(`document.head.insertAdjacentHTML("beforeend", "<style>*{transition:none!important;animation:none!important}</style>"); 1`)
  for (const path of PAGES) {
    await open(path)
    const result = await js(PROBE)
    if (result.faint.length) faint.push([mode, path, result.faint])
    if (result.sideways > 0) wide.push([1440, path, result.sideways])
    await screenshot(`${mode}${path.replaceAll("/", "-")}`)
    if (mode === "dark") continue
    // Dark changes colours only, and PROBE measures those.
    const found = await a11y()
    if (found.length) barriers.push([path, found])
    const bare = await js(`[...document.querySelectorAll("button, a[href], input, textarea, [role=combobox]")].filter((e) => e.checkVisibility() && !e.ariaHidden && !(e.getAttribute("aria-label") || e.innerText || e.labels?.[0]?.innerText || "").trim()).map((e) => e.outerHTML.slice(0, 120))`)
    const headings = await js(`document.querySelectorAll("h1").length`)
    if (bare.length || headings !== 1) nameless.push([path, headings, bare.slice(0, 2)])
    // Four cards in a row are narrowest just above the width where they go from two to four.
    await size(1280)
    const laptop = await js(PROBE)
    await size(400)
    const phone = await js(PROBE)
    for (const [width, probe] of [[1440, result], [1280, laptop], [400, phone]]) if (probe.spills.length) spills.push([width, path, probe.spills])
    const off = await offCentre()
    if (off.length) crooked.push([path, off])
    const small = await a11y()
    if (small.length) barriers.push([400, path, small])
    if (phone.sideways > 0) wide.push([400, path, phone.sideways])
    await screenshot(`phone${path.replaceAll("/", "-")}`)
    await size(1440)
  }
  check(`text has 4.5:1 on ${PAGES.length} screens in ${mode}`, faint.length === 0, faint)
  if (mode === "light") check(`axe finds nothing on ${PAGES.length} screens at 1440 and 400px`, barriers.length === 0, barriers)
  if (mode === "light") check("icons stand in the middle of their buttons at 400px", crooked.length === 0, crooked)
  if (mode === "light") check("every screen has one h1, and every control a name", nameless.length === 0, nameless)
  if (mode === "light") check("no screen scrolls sideways at 400 or 1440px", wide.length === 0, wide)
  if (mode === "light") check("no text runs out of its card at 400, 1280 or 1440px", spills.length === 0, spills)
  if (mode === "light") {
    await size(1280, 600)
    await go("/")
    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, modifiers: 2 })
    await sleep(400)
    const hiddenBars = await js(`[...document.querySelectorAll("*")].filter((e) => { const s = getComputedStyle(e); return (/auto|scroll/.test(s.overflowY) && e.scrollHeight > e.clientHeight + 1 || /auto|scroll/.test(s.overflowX) && e.scrollWidth > e.clientWidth + 1) && s.scrollbarWidth === "none" }).map((e) => e.dataset.slot ?? e.className)`)
    const scrolls = await js(`["sidebar-content", "command-list"].map((slot) => { const e = document.querySelector("[data-slot=" + slot + "]"); return e.scrollHeight > e.clientHeight })`)
    check("whatever scrolls shows a scrollbar, the menu and the search results too", hiddenBars.length === 0 && scrolls.every(Boolean), { hiddenBars, scrolls })
    return
  }

  await size(1440)
  for (const [language, name] of [["en", "English"], ["ja", "Japanese"]]) {
    await set("screens.language", language)
    await go("/")
    // The words of the interface only: records keep the language they were written in.
    const left = []
    for (const path of PAGES) {
      await open(path)
      const words = await js(`[...document.querySelectorAll("h1, h1 + p, thead th, label, label ~ p, dt, button, a, [data-slot=status-badge], [data-slot=card-title], [data-slot=card-description], [aria-label], [placeholder]")].filter((e) => e.checkVisibility() && !e.closest("tbody, main li, [data-card], [role=log], article, figure")).flatMap((e) => [e.matches("section, nav, ul, ol, table, form, div") ? "" : e.innerText, e.ariaLabel, e.placeholder]).filter(Boolean)`)
      const found = words.filter((word) => VIETNAMESE.test(word) && !/Phạm Gia Linh|#|thông-báo/.test(word))
      if (found.length) left.push([path, found.slice(0, 3)])
    }
    check(`no Vietnamese is left in the interface in ${name}`, left.length === 0, left)
  }
}

/** The tinted page ground: contrast on every screen, and cards that can be told apart from the page. */
async function tinted() {
  await size(1440)
  await go("/")
  const faint = []
  for (const mode of ["light", "dark"]) {
    await set("screens.appearance", JSON.stringify({ ground: "tinted", preset: "blue", mode }))
    await go("/")
    await js(`document.head.insertAdjacentHTML("beforeend", "<style>*{transition:none!important;animation:none!important}</style>"); 1`)
    for (const path of PAGES) {
      await open(path)
      const result = await js(PROBE)
      if (result.faint.length) faint.push([mode, path, result.faint])
      await screenshot(`tinted-${mode}${path.replaceAll("/", "-")}`)
    }
    await open("/tasks")
    await until(`!!document.querySelector("#content [data-slot=table-body]")`)
    const colours = await js(`["body", "#content [data-slot=table-body]"].map((selector) => { let e = document.querySelector(selector); while (getComputedStyle(e).backgroundColor === "rgba(0, 0, 0, 0)") e = e.parentElement; return getComputedStyle(e).backgroundColor })`)
    check(`cards stand apart from the page in ${mode}`, colours[0] !== colours[1], colours)
  }
  check(`text has 4.5:1 on ${PAGES.length} screens with the tinted ground`, faint.length === 0, faint)
}

/** The sidebar in a low window with visible scrollbars, as on Windows: they take room, which hidden ones do not. */
async function sidebars() {
  await size(1440, 520)
  await go("/")
  const crooked = []
  for (const glass of ["on", "off"]) for (const sidebarVariant of ["sidebar", "inset", "floating"]) {
    await set("screens.appearance", JSON.stringify({ style: "macos", sidebarVariant, glass }))
    await go("/tasks")
    const seen = await js(`(() => {
      const panel = document.querySelector("[data-slot=sidebar-inner]"), box = panel.getBoundingClientRect(), page = document.querySelector("[data-slot=sidebar-inset]").getBoundingClientRect()
      // How far a hard-edged shadow reaches past the panel.
      const reach = Math.max(0, ...getComputedStyle(panel).boxShadow.split(/,(?![^(]*\\))/).map((s) => s.match(/(-?[\\d.]+)px/g)?.map(parseFloat)).filter((n) => n && n[2] === 0).map((n) => n[3]))
      const edges = new Set([...document.querySelectorAll("[data-slot=sidebar] [data-sidebar=menu-button]")].map((e) => { const b = e.getBoundingClientRect(); return Math.round(b.left) + "-" + Math.round(b.right) }))
      const ground = getComputedStyle(document.querySelector("[data-slot=sidebar-wrapper]"))
      return { scrolls: (() => { const e = document.querySelector("[data-slot=sidebar-content]"); return e.scrollHeight > e.clientHeight && e.offsetWidth > e.clientWidth })(), over: Math.round(box.right + reach - page.left), edges: [...edges], lost: ${sidebarVariant === "floating"} && ground.backgroundImage === "none" && ground.backgroundColor === getComputedStyle(panel).backgroundColor, flat: ${sidebarVariant === "floating"} && getComputedStyle(panel).boxShadow === "none" }
    })()`)
    if (seen.over > 1 || seen.edges.length !== 1 || seen.lost || seen.flat || !seen.scrolls) crooked.push([glass, sidebarVariant, seen])
  }
  check("every sidebar keeps off the page, with its items in line, with glass and without", crooked.length === 0, crooked)
  await set("screens.appearance", JSON.stringify({ style: "macos", sidebarMode: "icon" }))
  await go("/tasks")
  await send("Input.dispatchMouseEvent", { type: "mouseWheel", x: 24, y: 250, deltaX: 0, deltaY: 400 })
  await sleep(400)
  const folded = await js(`(() => { const e = document.querySelector("[data-slot=sidebar-content]"); return { top: e.scrollTop, page: scrollY } })()`)
  check("the menu folded to icons scrolls with the wheel", folded.top > 0 && folded.page === 0, folded)
}

/** The macOS style: contrast on every screen, and whether the pointer's place can be told apart. */
async function macos() {
  await size(1440)
  await go("/")
  const faint = []
  for (const mode of ["light", "dark"]) {
    await set("screens.appearance", JSON.stringify({ style: "macos", sidebarVariant: "inset", preset: "blue", mode }))
    await go("/")
    await js(`document.head.insertAdjacentHTML("beforeend", "<style>*{transition:none!important;animation:none!important}</style>"); 1`)
    for (const path of PAGES) {
      await open(path)
      const result = await js(PROBE)
      if (result.faint.length) faint.push([mode, path, result.faint])
    }
    await open("/tasks")
    await screenshot(`macos-${mode}`)
    const greys = await js(`(() => { const s = getComputedStyle(document.documentElement); return ["--background", "--card", "--sidebar"].map((name) => s.getPropertyValue(name).trim()) })()`)
    check(`a colour leaves the macOS greys alone in ${mode}`, greys.every((colour) => !colour.includes("263")), greys)
    const point = async (selector) => {
      const [x, y] = await js(`(() => { const b = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] })()`)
      await send("Input.dispatchMouseEvent", { type: "mouseMoved", x, y })
      await sleep(60)
    }
    // How far the colour under the pointer is from the same thing elsewhere, in steps of 0 to 255 over the three channels.
    const DIFFERENCE = `(a, b) => { const c = document.createElement("canvas").getContext("2d", { willReadFrequently: true }); const paint = (e) => { c.fillStyle = ${JSON.stringify(mode === "dark" ? "#242426" : "#ffffff")}; c.fillRect(0, 0, 1, 1); c.fillStyle = getComputedStyle(e).backgroundColor; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data] }; const [p, q] = [paint(a), paint(b)]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) }`
    const weak = {}
    await point("#content tbody tr:nth-child(3) td")
    weak.row = await js(`Math.min(...[2, 5].map((n) => (${DIFFERENCE})(document.querySelector("#content tbody tr:nth-child(3)"), document.querySelector("#content tbody tr:nth-child(" + n + ")"))))`)
    await screenshot(`macos-${mode}-row`)
    await point("[data-slot=sidebar-content] a[href='/mail']")
    weak.menu = await js(`(${DIFFERENCE})(document.querySelector("[data-slot=sidebar-content] a[href='/mail']"), document.querySelector("[data-slot=sidebar-content] a[href='/users']"))`)
    await point("[aria-label='Chi nhánh: Tất cả chi nhánh']")
    weak.button = await js(`(${DIFFERENCE})(document.querySelector("[aria-label='Chi nhánh: Tất cả chi nhánh']"), document.querySelector("[data-testid=language-menu]"))`)
    check(`the pointer's row, menu item and button stand out in macOS ${mode}`, Object.values(weak).every((step) => step >= 24), weak)
    await js(`document.querySelector("[aria-label^='Thao tác với']").focus(); 1`)
    await press("Enter")
    await sleep(120)
    const menu = await js(PROBE)
    if (menu.faint.length) faint.push([mode, "menu", menu.faint])
    await screenshot(`macos-${mode}-menu`)
    await press("Escape")
    await sleep(120)
    await click("Thêm việc")
    const dialog = await js(PROBE)
    if (dialog.faint.length) faint.push([mode, "dialog", dialog.faint])
    await screenshot(`macos-${mode}-dialog`)
    await press("Escape")
    await open("/board")
    await screenshot(`macos-${mode}-board`)
  }

  const opened = async () => {
    await go("/tasks")
    await click("Thêm việc")
    const style = await js(`(() => { const s = getComputedStyle(document.querySelector("[data-slot=dialog-content]")); return { seconds: parseFloat(s.animationDuration), spring: s.animationTimingFunction.startsWith("linear("), glass: s.backdropFilter !== "none" } })()`)
    await press("Escape")
    return style
  }
  const usual = await opened()
  check("a dialog is glass and opens on a spring", usual.glass && usual.spring && usual.seconds > 0.3 && usual.seconds < 0.45, usual)
  await media({ "prefers-reduced-motion": "reduce", "prefers-reduced-transparency": "reduce" })
  const calm = await opened()
  const solid = await js(`(() => { const c = document.createElement("canvas").getContext("2d"); return ["[data-slot=sidebar-inner]", "[data-navbar]"].map((q) => { c.clearRect(0, 0, 1, 1); c.fillStyle = getComputedStyle(document.querySelector(q)).backgroundColor; c.fillRect(0, 0, 1, 1); return c.getImageData(0, 0, 1, 1).data[3] }) })()`)
  check("with less motion and less transparency nothing springs or shines through", calm.seconds < 0.01 && solid.every((alpha) => alpha === 255), { calm, solid })
  await media()
  await set("screens.appearance", JSON.stringify({ style: "macos", sidebarVariant: "inset", glass: "off", motion: "off" }))
  const off = await opened()
  check("glass and motion can be turned off in the theme", !off.glass && off.seconds < 0.01, off)
  check(`text has 4.5:1 on ${PAGES.length} screens in macOS light and dark`, faint.length === 0, faint)
}

async function use() {
  await size(1440)
  await go("/")
  await set("screens.appearance", JSON.stringify({ mode: "light" }))
  // Sidebar
  await go("/tasks")
  check("the sidebar shows on a wide screen", await js(`document.querySelector("[data-slot=sidebar-content]").checkVisibility()`))
  const back = "Quay lại menu chính"
  const menu = () => js(`[...document.querySelectorAll("[data-slot=sidebar-content] [data-slot=sidebar-menu-button]")].map((e) => e.innerText.trim()).join()`)
  const main = await menu()
  await js(`document.querySelector("[data-submenu=settings] a").focus(); 1`)
  await press("Enter")
  await sleep(250)
  const settings = await menu()
  check("Settings puts its own menu in the sidebar, with the way back first", settings === `${back},Hồ sơ,Tài khoản,Thông báo,Giao diện,Menu chính` && (await js("location.pathname")) === "/settings/profile", settings)
  check("the keyboard goes on from the way back", (await js("document.activeElement.innerText.trim()")) === back, (await js("document.activeElement.innerText")).slice(0, 60))
  await press("Enter")
  await sleep(200)
  check("going back shows the main menu and stays on the page", (await menu()) === main && (await js("location.pathname")) === "/settings/profile" && (await js("document.activeElement.innerText.trim()")) === "Cài đặt", (await js("document.activeElement.innerText")).slice(0, 60))
  await press("Enter")
  await sleep(200)
  check("Settings opens its menu again", (await menu()) === settings)
  await go("/settings/appearance")
  check("a link into Settings opens with its menu", (await menu()) === settings)
  await click(back)
  await link("/help")
  await link("/settings/profile")
  check("after leaving Settings, its menu opens again", (await menu()) === settings)
  await size(400)
  await go("/")
  await click("Đóng hoặc mở thanh bên")
  await js(`document.querySelector("[data-mobile=true] [data-submenu=settings] a").click(); 1`)
  await sleep(300)
  check("on a phone the sidebar stays open to show the Settings menu", (await js(`document.querySelector("[data-mobile=true]")?.innerText ?? ""`)).includes(back))
  await screenshot("phone-settings-menu")
  await size(1440)

  // Top bar
  await go("/transactions")
  const all = await text("header + div h1 + p")
  await click("Chi nhánh: Tất cả chi nhánh")
  await screenshot("branches")
  await type("da nang")
  await press("Enter")
  await sleep(200)
  const branch = await text("header + div h1 + p")
  check("choosing a branch changes the page", all.startsWith("48 ") && !branch.startsWith("48 ") && (await js(`!!${named("Chi nhánh: Đà Nẵng")}`)), [all, branch])
  await go("/business")
  check("the branch is kept", await js(`!!${named("Chi nhánh: Đà Nẵng")}`))
  await set("screens.branch", null)
  await go("/")
  await js(`document.querySelector("[data-testid=language-menu]").focus(); 1`)
  await press("Enter")
  await sleep(200)
  await js(`[...document.querySelectorAll("[role=menuitemradio]")].find((e) => e.innerText === "English").click(); 1`)
  await sleep(250)
  check("the language changes at once", (await js("document.documentElement.lang")) === "en" && (await text("h1")) === "Overview")
  await set("screens.language", null)

  // Overview
  await go("/")
  await click("Thêm mục")
  await submit()
  check("a form says what is missing", (await js(`${DIALOG}.innerText`)).includes("Nhập tên mục."))
  await field("name", "Phụ lục kiểm thử")
  await submit()
  await click("Trang 2")
  check("a section is added at the end", (await text()).includes("Phụ lục kiểm thử"))

  // Transactions
  await go("/transactions")
  await click("Trạng thái")
  await press("ArrowDown")
  await press("Enter")
  await press("Escape")
  await sleep(250)
  check("a facet filter works by keyboard and is in the address", (await js("location.search")) === "?state=pending" && (await js(`!!${named("Bỏ lọc Trạng thái: Đang chờ")}`)), await js("location.search"))
  const waitingBefore = await rowCount()
  await click("Chọn tất cả dòng trên trang này")
  await click(`Xác nhận ${waitingBefore} giao dịch`)
  check("several payments are confirmed at once", (await toast()).includes(`Đã xác nhận ${waitingBefore} giao dịch`) && (await text()).includes("Không có giao dịch nào khớp bộ lọc."), waitingBefore)
  await go("/transactions?view=TT-20480")
  check("a link opens one transaction", (await js(`document.querySelector("[data-slot=sheet-content]")?.innerText ?? ""`)).includes("TT-20480"))
  await screenshot("transaction")
  const cut = await js(`[...document.querySelectorAll("header nav li, tbody th .truncate")].filter((e) => e.checkVisibility() && e.scrollWidth > e.clientWidth + 1).map((e) => e.innerText)`)
  check("no name or path is cut off beside an open panel", cut.length === 0, cut)
  await click("Hoàn tiền")
  await js(`document.querySelector("[role=alertdialog] [data-slot=alert-dialog-action]").click(); 1`)
  await sleep(300)
  check("a refund asks first, then shows on the transaction", (await js(`document.querySelector("[data-slot=sheet-content]").innerText`)).includes("Đã hoàn") && (await toast()).includes("Đã hoàn tiền TT-20480"))

  // Tasks and board share their data
  await go("/tasks")
  await click("Thêm việc")
  await field("title", "Việc kiểm thử")
  await submit()
  await link("/board")
  check("a new task is on the board", (await js(`document.querySelector("[data-column=todo]").innerText`)).includes("Việc kiểm thử"))
  await click("Thêm vào Đang làm")
  check("adding from a column starts in that state", (await js(`${DIALOG}.innerText`)).includes("Đang làm"))
  await press("Escape")
  await sleep(200)

  // Users
  await go("/users")
  await click("Mời người dùng")
  await field("name", "Người Thử")
  await field("email", "huy.quang@congty.example")
  await submit()
  check("a used email names its owner", (await js(`${DIALOG}.innerText`)).includes("đã dùng email này."), await js(`${DIALOG}.innerText`))
  await field("email", "thu@congty.example")
  await submit()
  check("a user is invited", (await toast()).includes("Đã mời Người Thử") && (await text()).includes("thu@congty.example"))

  // Mail
  await go("/mail")
  await js(`document.querySelector("[aria-label='Hộp thư đến'] button").click(); 1`)
  await sleep(150)
  check("opening a message reads it", (await text("article h2")) === "Lịch họp ngân sách quý 1" && (await js(`document.querySelector("[aria-label='Hộp thư đến'] button").innerText`)).includes("Chưa đọc") === false)
  await screenshot("mail-open")
  await js(`document.querySelector("article textarea").focus(); 1`)
  await type("Mình sẽ đến.")
  await press("Enter")
  await click("Lưu trữ")
  check("a reply is sent and a message archived", (await toast()).includes("Đã gửi trả lời") && (await toast()).includes("Đã lưu trữ thư") && !(await text("[aria-label='Hộp thư đến']")).includes("Lịch họp"), await toast())
  await size(400)
  await js(`document.querySelector("[aria-label='Hộp thư đến'] button").click(); 1`)
  await sleep(150)
  const phoneOpen = await js(`!document.querySelector("[aria-label='Hộp thư đến']").checkVisibility() && document.querySelector("article h2").checkVisibility()`)
  await screenshot("phone-mail-open")
  await click("Về danh sách")
  check("on a phone the list and the message take turns", phoneOpen && (await js(`document.querySelector("[aria-label='Hộp thư đến']").checkVisibility()`)))
  await size(1440)

  // Chats
  await go("/chats")
  await js(`document.querySelector("[aria-label='Cuộc trò chuyện'] button").click(); 1`)
  await sleep(150)
  await js(`document.querySelector("form textarea").focus(); 1`)
  await type("Nhận hết nhé.")
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "Enter", code: "Enter", windowsVirtualKeyCode: 13, modifiers: 8, text: "\r" })
  await type("Cảm ơn em.")
  await press("Enter")
  check("Shift+Enter breaks the line, Enter sends, and the newest is in view", await js(`(() => { const log = document.querySelector("[role=log]"); return log.innerText.includes("Nhận hết nhé.\\nCảm ơn em.") && log.scrollHeight - log.scrollTop - log.clientHeight < 2 && document.querySelector("form textarea").value === "" })()`), await js(`document.querySelector("[role=log]").innerText.slice(-120)`))
  await screenshot("chat-open")

  // Calendar
  await go("/calendar")
  check("events stay inside their day", await js(`[...document.querySelectorAll("#content td")].every((day) => [...day.querySelectorAll("button")].every((e) => e.getBoundingClientRect().right <= day.getBoundingClientRect().right))`))
  await click("và 2 sự kiện nữa")
  check("a full day shows all its events", (await js(`document.querySelector("[data-slot=sheet-content]")?.innerText ?? ""`)).includes("Đón con"))
  await press("Escape")
  await sleep(250)
  await click("Tháng sau")
  check("the next month is shown", (await text()).includes("Tháng 1 năm 2027") && (await text()).includes("Họp đầu năm"))
  await js(`document.querySelector("[aria-label^='Thêm sự kiện vào Thứ Tư, 6 tháng 1'], [aria-label*='6 tháng 1']").click(); 1`)
  await sleep(250)
  await field("title", "Sự kiện thử")
  await submit()
  check("an event is added on the day that was pressed", await js(`[...document.querySelectorAll("td")].some((e) => e.innerText.startsWith("6") && e.innerText.includes("Sự kiện thử"))`))

  // Assistant
  await go("/assistant")
  await click("Tóm tắt doanh thu tháng này")
  const stops = await js(`!!${named("Dừng trả lời")}`)
  await sleep(1500)
  check("the assistant answers bit by bit and can be stopped", stops && (await js(`document.querySelector("[role=log]").innerText`)).includes("bán chậm hơn") && !(await js(`!!${named("Dừng trả lời")}`)))
  await screenshot("assistant-answer")

  // Sign up and reset
  await go("/sign-up")
  await submit()
  const signUp = await text("main")
  const missing = ["Nhập họ và tên.", "Nhập đúng địa chỉ email", "Mật khẩu cần ít nhất 10 ký tự.", "Bạn cần đồng ý"].filter((message) => !signUp.includes(message))
  check("signing up names every missing field", missing.length === 0, missing)
  await go("/reset-password/split")
  await field("email", "linh@congty.example")
  await submit()
  await field("code", "12 34-56")
  const code = await js(`document.querySelector("[name=code]").value`)
  await screenshot("reset-code")
  await submit()
  await field("password", "mat-khau-thu-nghiem")
  await js(`document.querySelector("[aria-label='Hiện mật khẩu']").click(); 1`)
  await sleep(80)
  const visible = await js(`document.querySelector("[name=password]").type`)
  await field("repeat", "khac")
  await submit()
  const differs = (await text("main")).includes("Hai mật khẩu không giống nhau.")
  await field("repeat", "mat-khau-thu-nghiem")
  await submit()
  check("a password is reset in three steps", code === "123456" && visible === "text" && differs && (await js("location.pathname")) === "/sign-in/split", { code, visible, differs })

  // Settings, help, plans
  await go("/settings/menu")
  await js(`[...document.querySelectorAll("[role=switch]")][0].click(); 1`)
  await click(back)
  check("a page can be taken out of the main menu", !(await menu()).split(",").includes("Thư"))
  await set("screens.hiddenPages", null)
  await go("/help")
  await js(`document.querySelector("#content input[type=search]").focus(); 1`)
  await type("hoan tien")
  check("help is searched without tone marks", (await text()).includes("1 bài phù hợp") && (await text()).includes("Hoàn tiền cho khách"))
  await go("/plans")
  await click("Theo năm")
  check("yearly prices are ten months", (await text()).includes("6.900.000 VND"))
  await send("Input.dispatchKeyEvent", { type: "keyDown", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, modifiers: 2 })
  await sleep(250)
  await type("TT-20470")
  await press("Enter")
  await sleep(300)
  check("quick search opens a record", (await js("location.search")) === "?view=TT-20470")

}

try {
  if (part === "all" || part === "light") await sweep("light")
  if (part === "all" || part === "dark") await sweep("dark")
  if (part === "all" || part === "tinted") await tinted()
  if (part === "all" || part === "macos") await macos()
  if (part === "sidebars") await sidebars()
  if (part === "all" || part === "use") await use()
  check("the console is clean", consoleProblems.size === 0, [...consoleProblems])
} catch (error) {
  check("the check ran to its end", false, String(error))
}
await finish()
