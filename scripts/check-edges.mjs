// Opens the gallery's page of edge cases: what goes wrong only at an odd moment, with odd data or on an odd computer.
// Run: npm run check gallery
import { openApp } from "./browser.mjs"

const { url, send, media, js, sleep, until, press, type, size, check, consoleProblems, a11y, screenshot, finish } = await openApp("gallery")

const part = (id) => `document.querySelector('[data-testid="${id}"]')`
const text = (id) => js(`${part(id)}?.textContent`)
const active = () => js(`document.activeElement.dataset.testid ?? document.activeElement.tagName`)
const point = (selector) => js(`(() => { const e = document.querySelector(${JSON.stringify(selector)}); e.scrollIntoView({ block: "center" }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2] })()`)
const mouse = (kind, [x, y], buttons = 1) => send("Input.dispatchMouseEvent", { type: kind, x, y, button: "left", buttons, clickCount: 1 })
const press1 = async (id) => {
  const at = await point(`[data-testid="${id}"]`)
  await mouse("mouseMoved", at, 0)
  await mouse("mousePressed", at)
  await mouse("mouseReleased", at, 0)
  await sleep(150)
}
const load = async () => {
  await send("Page.navigate", { url: `${url}edge-cases` })
  await until(`document.readyState === "complete" && !!${part("rows")}`)
  await sleep(200)
}
/** Opens the menu of the only row on the last page and chooses, all with the keyboard. */
const fromMenu = async (steps) => {
  await js(`${part("actions-r5")}.focus(); 1`)
  await press("Enter")
  await until(`document.activeElement.role === "menuitem"`)
  for (let step = 0; step < steps; step++) await press("ArrowDown")
  await press("Enter")
  await until(`!!document.querySelector("[role=dialog], [role=alertdialog]")?.contains(document.activeElement)`)
  // Until the menu has gone for good. An Escape before that finds the focus in another place.
  await until(`!document.querySelector("[role=menu]")`)
  await sleep(300)
}
const closed = () => until(`!document.querySelector("[role=dialog], [role=alertdialog], [role=menu]")`)

try {
  await size(1440)
  // As on a page served over plain http from another computer: there is no crypto.randomUUID.
  await send("Page.addScriptToEvaluateOnNewDocument", { source: "delete Crypto.prototype.randomUUID" })
  await load()

  for (const [style, name, steps] of [["default", "form", 0], ["default", "confirm", 1], ["macos", "form", 0], ["macos", "confirm", 1]]) {
    await js(`document.documentElement.dataset.style = "${style}"; 1`)
    await fromMenu(steps)
    await press("Escape")
    await closed()
    check(`a ${name} dialog opened from a menu gives the focus back to the menu's button, ${style} style`, await until(`document.activeElement === ${part("actions-r5")}`, 20), await active())
  }

  await js(`document.documentElement.dataset.style = "default"; 1`)

  await fromMenu(0)
  await js(`${part("form-dialog-submit")}.focus(); 1`)
  const submit = await active()
  await press("Enter")
  const kept = []
  for (let i = 0; i < 4; i++) {
    kept.push(await active())
    await sleep(100)
  }
  await until(`!!${part("form-dialog-error")}`)
  check("the focus stays on the button while a form saves and after it failed", submit === "form-dialog-submit" && kept.every((id) => id === submit) && (await active()) === submit, { submit, kept, after: await active() })
  await press("Escape")
  await closed()

  // Lists inside a dialog: each key and each click outside closes only what lies on top.
  const dialog = () => js(`!!document.querySelector("[role=dialog] [data-testid=edit-name]")`)
  // A closed Select keeps its list on the page, hidden.
  const listed = `[...document.querySelectorAll("[role=listbox]")].some((e) => e.checkVisibility())`
  const gone = (id) => until(`!${part(id)}`, 20)
  await fromMenu(0)
  await press1("edit-supplier")
  await until(`document.activeElement === ${part("edit-supplier-search")}`)
  await press("Escape")
  check("Escape in a list closes the list, not the dialog around it", (await gone("edit-supplier-menu")) && (await dialog()) && (await until(`document.activeElement === ${part("edit-supplier")}`, 20)), await active())
  await press("Enter")
  await until(`document.activeElement === ${part("edit-supplier-search")}`)
  await type("b")
  await press("Enter")
  check("a choice in a dialog's list is taken by keyboard, and the field has the focus again", (await gone("edit-supplier-menu")) && (await text("edit-supplier")) === "B" && (await until(`document.activeElement === ${part("edit-supplier")}`, 20)), [await text("edit-supplier"), await active()])
  await press1("edit-supplier")
  await until(`!!${part("edit-supplier-menu")}`)
  await sleep(200)
  await press1("edit-name")
  check("a click beside a list closes the list, not the dialog", (await gone("edit-supplier-menu")) && (await dialog()))
  const once = await text("left")
  const tabbed = []
  for (const id of ["edit-supplier", "edit-tags"]) {
    await press1(id)
    await until(`document.activeElement === ${part(`${id}-search`)}`)
    await press("Tab")
    await gone(`${id}-menu`)
    tabbed.push(await text("left"), (await active()) !== id)
  }
  check("a form hears when a field with a list is left: by a click or by Tab, not by Escape or a choice", once === "1" && tabbed.join() === "2,true,3,true", { once, tabbed })
  await js(`${part("edit-currency")}.focus(); 1`)
  const empty = await js(`${part("edit-currency")}.innerText.trim()`)
  await press("Enter")
  await until(`document.activeElement.role === "option"`)
  await press("ArrowDown")
  await press("Enter")
  await until(`!${listed}`)
  check("a select shows its placeholder, then the label of the choice, and sends the value", empty === "Choose" && (await js(`${part("edit-currency")}.innerText.trim()`)) === "Japanese yen" && (await js(`document.querySelector("input[name=currency]").value`)) === "jpy" && (await until(`document.activeElement === ${part("edit-currency")}`, 20)), [empty, await js(`${part("edit-currency")}.innerText`), await js(`document.querySelector("input[name=currency]")?.value`), await active()])
  await press1("edit-delivery-open")
  await until(`${part("edit-delivery-calendar")}?.contains(document.activeElement)`)
  const dayOf = () => js(`document.activeElement.closest("td[data-day]")?.dataset.day ?? ""`)
  const firstDay = await dayOf()
  await press("ArrowRight")
  await until(`document.activeElement.closest("td[data-day]")?.dataset.day !== "${firstDay}"`, 20)
  const nextDay = await dayOf()
  const inDay = firstDay !== "" && Date.parse(nextDay) - Date.parse(firstDay) === 864e5
  await press("Enter")
  check("the calendar opens on a day, an arrow moves to the next one, and Enter takes it", inDay && (await gone("edit-delivery-calendar")) && /^\d\d\/\d\d\/\d{4}$/.test(await js(`${part("edit-delivery")}.value`)) && (await dialog()), [firstDay, nextDay, await js(`${part("edit-delivery")}.value`)])
  await press("Escape")
  await closed()

  await press1("column-picker")
  await press1("column-picker-option-a")
  await press1("column-picker-option-b")
  check("the column menu stays open for more than one choice", (await text("hidden")) === "a,b" && (await js(`!!${part("column-picker-menu")}`)), await text("hidden"))
  await press("Escape")
  await gone("column-picker-menu")
  await press1("language-menu")
  await press1("language-menu-option-vi")
  check("the language menu closes with the choice", (await gone("language-menu-menu")) && (await js(`${part("language-menu")}.innerText.includes("VI")`)))

  await press1("look")
  await until(`${part("detail-panel")}?.contains(document.activeElement)`)
  await sleep(300)
  await press1("form-name")
  const beside = (await active()) === "form-name" && (await js(`!!${part("detail-panel")} && !document.querySelector("main").closest("[aria-hidden=true]")`))
  await press1("panel-select")
  await until(listed)
  await sleep(200)
  await press("Escape")
  const inner = await until(`!${listed} && !!${part("detail-panel")}`, 20)
  await press("Escape")
  check("the page beside a docked panel can be used, and Escape closes a list in it before the panel", beside && inner && (await gone("detail-panel")), { beside, inner })
  check("closing the panel gives the focus back", await until(`document.activeElement === ${part("look")}`, 20), await active())
  await size(700)
  await press1("look")
  await until(`${part("detail-panel")}?.contains(document.activeElement)`)
  await sleep(300)
  const modal = await js(`!!document.querySelector("main").closest("[aria-hidden=true], [inert]") && document.querySelector("[data-slot=sheet-overlay]").checkVisibility()`)
  for (let i = 0; i < 5; i++) await press("Tab")
  check("on a small screen the panel is modal and keeps the focus", modal && (await js(`${part("detail-panel")}.contains(document.activeElement) || document.activeElement.hasAttribute("data-base-ui-focus-guard")`)), [modal, await active()])
  await press("Escape")
  await gone("detail-panel")
  await size(1440)
  check("a link that looks like a button is still a link", await js(`${part("page-header-back")}.matches("a[href]:not([role], [type])") && !document.querySelector("a[role=button]")`))

  await fromMenu(1)
  await press("Tab")
  const confirm = await active()
  await press("Enter")
  await press("Enter")
  await closed()
  await until(`!!${part("actions-r0")}`, 30)
  check("deleting the last row of the last page goes to the page before", (await text("rows-range")) === "1–5 of 5" && (await js(`!!${part("rows-row-r4")}`)), { confirm, range: await text("rows-range") })
  check("a second press while the dialog works does nothing", (await text("confirmed")) === "1", await text("confirmed"))
  check("the focus stays in the table when its row is gone", await until(`${part("rows")}.contains(document.activeElement)`, 20), await active())
  check("a row's checkbox is named after the row", (await js(`${part("rows-select-r0")}.ariaLabel`)) === "Select Row 0")

  await js(`${part("actions-r4")}.focus(); 1`)
  await press("Enter")
  await until(`document.activeElement.role === "menuitem"`)
  await press("ArrowDown")
  await press("ArrowDown")
  await press("Enter")
  await until(`!${part("actions-r4")}`)
  check("the table takes the focus when its row goes later", await until(`${part("rows")}.contains(document.activeElement)`, 20), await active())

  await js(`${part("actions-r3")}.focus(); 1`)
  await press("Enter")
  await until(`document.activeElement.role === "menuitem"`)
  for (let step = 0; step < 3; step++) await press("ArrowDown")
  await press("Enter")
  await until(`!${part("actions-r3")} && !document.querySelector("[role=menu]")`)
  await sleep(300)
  check("the table takes the focus when a choice in a row's menu removes the row", await js(`${part("rows")}.contains(document.activeElement)`), await active())

  await js(`${part("filter-bar-remove-x")}.focus(); 1`)
  await press("Enter")
  await sleep(100)
  const second = await active()
  await press("Enter")
  await sleep(100)
  check("removing a filter moves the focus on", second === "filter-bar-remove-y" && (await active()) === "filter-bar", [second, await active()])

  await js(`(() => { for (const [id, name] of [["file-upload-input", "a.pdf"], ["image-upload-input", "a.png"]]) { const data = new DataTransfer(); data.items.add(new File(["x"], name)); const input = document.querySelector('[data-testid="' + id + '"]'); input.files = data.files; input.dispatchEvent(new Event("change", { bubbles: true })) } ${part("form-name")}.focus() })()`)
  await type("typed later")
  await until(`${part("form-state")}.textContent.includes("a.pdf") && ${part("form-state")}.textContent.includes("picture.png")`, 40)
  check("an upload keeps what was entered while it ran, also over plain http", (await text("form-state")) === '{"name":"typed later","files":["1","2","a.pdf"],"picture":"/picture.png"}', await text("form-state"))

  for (const [id, state] of [["multi-combobox", "many-state"], ["facet-filter", "facet-state"]]) {
    const shown = await text(id)
    await press1(id)
    await press1(`${id}-option-b`)
    const added = await text(state)
    await press1(`${id}-option-old`)
    const removed = await text(state)
    await press("Escape")
    await sleep(200)
    check(`${id} shows and keeps a value that is not among its options, until it is unticked`, shown.includes("old") && added === "a,b,old" && removed === "a,b", { shown, added, removed })
  }
  const chosen = () => js(`${part("select")}.querySelector("[data-slot=select-value]").textContent`)
  check("one choice that is not among the options is shown too", (await text("combobox")) === "old" && (await chosen()) === "old", [await text("combobox"), await chosen()])

  check("a read-only date cannot be changed from the calendar", await js(`${part("date-input")}.readOnly && !${part("date-input-open")}`))
  check("a number without a value is empty", (await js(`${part("number-input")}.value`)) === "", await js(`${part("number-input")}.value`))
  check("a missing row of a heatmap counts as nothing", (await text("heatmap-cell-1-1")) === "0")
  check("a Japanese month starts on Sunday", (await js(`${part("month-calendar")}.querySelector("th").textContent`)) === "日")

  await js(`${part("chat-composer-input")}.focus(); 1`)
  await type("Hello")
  await press("Tab")
  await press("Enter")
  check("sending a message keeps the focus on the button", (await active()) === "chat-composer-send" && (await js(`${part("chat-composer-input")}.value`)) === "", await active())

  await js(`${part("stopping-input")}.focus(); 1`)
  await type("Half a question")
  await press("Tab")
  await press("Enter")
  await sleep(100)
  check("stopping an answer does not send what is typed", (await text("sent")) === "0" && (await js(`${part("stopping-input")}.value`)) === "Half a question" && (await active()) === "stopping-send", [await text("sent"), await active()])

  await js(`${part("kanban-actions-K-1")}.focus(); 1`)
  await press("Enter")
  await until(`!!${part("kanban-move-K-1-done")}`)
  await sleep(200)
  const item = await point(`[data-testid="kanban-move-K-1-done"]`)
  await mouse("mouseMoved", item, 0)
  await mouse("mousePressed", item)
  await mouse("mouseMoved", [item[0] + 6, item[1]])
  await sleep(80)
  const ghost = await js(`!!document.querySelector("[data-slot=drag-ghost]")`)
  await mouse("mouseReleased", [item[0] + 6, item[1]], 0)
  check("a hand that slips on a card's menu still chooses, and drags nothing", !ghost && (await until(`!!document.querySelector("[data-column=done] [data-card=K-1]")`, 20)), { ghost })

  await js(`document.head.insertAdjacentHTML("beforeend", "<style>:root { --success: #010203 !important; --radius: 3px !important; --border: #040506 !important }</style>"); 1`)
  check("a project changes a token with !important", (await js(`(() => { const s = getComputedStyle(document.documentElement); return ["--success", "--radius", "--border"].map((name) => s.getPropertyValue(name)).join() })()`)) === "#010203,3px,#040506")
  await js(`document.documentElement.dataset.preset = "brand"; 1`)
  check("the brand preset without its variables is still usable", await js(`(() => { const s = getComputedStyle(${part("segmented-control-option-one")}); return s.backgroundColor !== "rgba(0, 0, 0, 0)" && s.backgroundColor !== s.color && CSS.supports("color", getComputedStyle(document.documentElement).getPropertyValue("--accent")) })()`))
  await js(`document.documentElement.dataset.preset = "neutral"; 1`)

  for (const scheme of ["light", "dark"]) {
    await media({ "forced-colors": "active", "prefers-color-scheme": scheme })
    await sleep(300)
    await js(`${part("segmented-control")}.scrollIntoView(); 1`)
    await screenshot(`forced-${scheme}`)
    const seen = await js(`(() => {
      const ground = (e) => getComputedStyle(e).backgroundColor
      const bar = document.querySelector("[role=meter] > div"), cells = [...document.querySelectorAll("[data-testid^=heatmap-cell]")]
      return { chosen: ground(${part("segmented-control-option-one")}) !== ground(${part("segmented-control-option-two")}), bar: ground(bar) !== ground(document.body), cells: new Set(cells.map(ground)).size }
    })()`)
    check(`a ${scheme} contrast theme still shows what is chosen, how long a bar is and how busy a cell`, seen.chosen && seen.bar && seen.cells === 3, seen)
  }
  await media()

  const found = await a11y("#content")
  check("axe finds nothing among the edge cases", found.length === 0, found)
  check("the console is clean", consoleProblems.size === 0, [...consoleProblems])
} catch (error) {
  check("the check ran to its end", false, String(error))
}
await finish()
