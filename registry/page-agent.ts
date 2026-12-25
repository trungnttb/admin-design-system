const HIDDEN = "[data-agent-hidden], [aria-hidden=true], [inert]"

/** One thing for the page to do. With `value` it fills in, chooses or switches; without, it presses. */
export interface PageStep {
  /** The name that `look` gives: a `data-testid`, or kind and label for a control without one. */
  id: string
  /** The text of a field, the value or label of an option, or true and false for a checkbox or a switch. */
  value?: string | number | boolean
}

/** A step that waits for a person's yes. */
export interface PageRequest extends PageStep {
  /** The name of the control, as a person hears it. */
  label: string
  /** What `data-agent-confirm` says about it. */
  reason: string
}

export interface PageAgentOptions {
  /** Asks the person about a control marked with `data-agent-confirm`. Without it those steps are refused. */
  allow?: (request: PageRequest) => boolean | Promise<boolean>
  /** How long to wait for the page to come to rest after a step, in milliseconds. */
  patience?: number
}

export interface PageAgent {
  /** The controls that can be used now, with their state, the rows of tables, and messages. */
  look: () => string
  /** The words of the page, or of the dialog that is open. */
  read: () => string
  /** Does the steps in order and stops at the first that fails. Answers with what each did and what changed on the page. */
  act: (steps: readonly PageStep[]) => Promise<string>
}

const CONTROLS = "button, a[href], input, textarea, select, [role=button], [role=checkbox], [role=switch], [role=radio], [role=combobox], [role=tab], [role^=menuitem], [role=option], [role=treeitem]"
const SECRET = "[data-agent-secret], [type=password], [autocomplete*=password], [autocomplete=one-time-code], [autocomplete^=cc-]"
const DIALOGS = "[role=dialog], [role=alertdialog]"
/** What a list of options may hold before it is cut. */
const MOST = 40

interface Control {
  id: string
  kind: "text" | "choice" | "switch" | "link" | "button" | "option"
  label: string
  element: HTMLElement
  /** The buttons of a choice whose options are all in view. */
  options?: HTMLElement[]
}

const clean = (text: string | null | undefined) => (text ?? "").replace(/\s+/g, " ").trim()
/** "Đà Nẵng" is "da nang", so an option is found however it is typed. */
const fold = (text: string) => clean(text).normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase()
const nameIn = (element: Element) => element.getAttribute("data-testid") ?? ""
const roleOf = (element: Element) => element.getAttribute("role") ?? ""
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The words of an element without the parts that are kept from an AI. */
function words(element: Element): string {
  if (element.matches(HIDDEN) || element.matches("script, style, svg")) return ""
  if (element.matches(SECRET)) return "(secret)"
  return clean([...element.childNodes].map((node) => (node instanceof Text ? node.data : node instanceof Element ? ` ${words(node)} ` : "")).join(""))
}
const named = (ids: string | null) => clean((ids ?? "").split(/\s+/).map((id) => (id && document.getElementById(id) ? words(document.getElementById(id)!) : "")).join(" "))

function labelOf(element: HTMLElement) {
  const labels = "labels" in element ? [...((element as HTMLInputElement).labels ?? [])].map(words).join(" ") : ""
  return clean(element.getAttribute("aria-label")) || named(element.getAttribute("aria-labelledby")) || clean(labels) || words(element) || clean(element.title) || clean(element.getAttribute("placeholder"))
}

function seen(element: HTMLElement) {
  if (element.closest(HIDDEN) || !element.checkVisibility({ visibilityProperty: true })) return false
  const { width, height } = element.getBoundingClientRect()
  return width > 1 && height > 1
}

function kindOf(element: HTMLElement): Control["kind"] | undefined {
  const role = roleOf(element)
  if (role === "combobox" && !(element instanceof HTMLInputElement)) return "choice"
  if (element instanceof HTMLSelectElement) return "choice"
  if (/^(checkbox|switch|radio|menuitemcheckbox|menuitemradio)$/.test(role)) return "switch"
  if (element instanceof HTMLInputElement) return /^(checkbox|radio)$/.test(element.type) ? "switch" : /^(file|hidden)$/.test(element.type) ? undefined : /^(submit|button|reset)$/.test(element.type) ? "button" : "text"
  if (element instanceof HTMLTextAreaElement) return "text"
  if (role === "option") return "option"
  return element instanceof HTMLAnchorElement ? "link" : "button"
}

/** Everything that can be used now. Behind an open dialog the page is inert, so only the dialog is in it. */
function controls(): Control[] {
  const found: Control[] = []
  const groups = new Map<Element, Control>()
  const times = new Map<string, number>()
  const add = (control: Control) => {
    const count = (times.get(control.id) ?? 0) + 1
    times.set(control.id, count)
    if (count > 1) control.id += `#${count}`
    found.push(control)
    return control
  }
  for (const element of document.querySelectorAll<HTMLElement>(CONTROLS)) {
    const kind = kindOf(element)
    if (!kind || !seen(element)) continue
    // Buttons that stand for one choice are one line with its options, not a line each.
    const group = element.hasAttribute("aria-pressed") || roleOf(element) === "radio" ? element.closest<HTMLElement>("[role=group][data-testid], [role=radiogroup][data-testid]") : null
    if (group) {
      const known = groups.get(group)
      if (known) known.options!.push(element)
      else groups.set(group, add({ id: nameIn(group), kind: "choice", label: clean(group.getAttribute("aria-label")) || named(group.getAttribute("aria-labelledby")), element: group, options: [element] }))
      continue
    }
    const label = labelOf(element)
    add({ id: nameIn(element) || `${kind}:${label}`, kind, label, element })
  }
  return found
}

const on = (element: HTMLElement) => (element.getAttribute("aria-checked") ?? element.getAttribute("aria-pressed") ?? String((element as HTMLInputElement).checked ?? false)) === "true"
const off = (element: HTMLElement) => element.matches(":disabled, [aria-disabled=true]")
/** "orders-tab-option-approved" of "orders-tab" is "approved". */
const optionName = (option: HTMLElement, id: string) => (nameIn(option).startsWith(`${id}-option-`) ? nameIn(option).slice(id.length + 8) : words(option))

function valueOf({ element, kind, options, id }: Control) {
  if (element.closest(SECRET)) return "(secret)"
  if (options) return options.filter(on).map((option) => optionName(option, id)).join(", ")
  if (kind === "switch") return on(element) ? "on" : "off"
  if (element instanceof HTMLSelectElement) return clean(element.selectedOptions[0]?.label)
  return kind === "text" ? (element as HTMLInputElement).value : words(element)
}

const quote = (text: string) => JSON.stringify(text.length > 160 ? `${text.slice(0, 160)}…` : text)

function line(control: Control) {
  const { id, kind, label, element, options } = control
  const facts = [`${id}: ${kind}`]
  if (label && id !== `${kind}:${label}`) facts.push(quote(label))
  if (kind === "text" || kind === "choice" || kind === "switch") facts.push(`= ${quote(valueOf(control))}`)
  if (options) facts.push(`of ${options.map((option) => optionName(option, id)).join(", ")}`)
  if (element.getAttribute("aria-current")) facts.push("(current)")
  if (element.getAttribute("aria-expanded") === "true") facts.push("(open)")
  if (off(element)) facts.push("(disabled)")
  if (element.closest("[data-agent-confirm]")) facts.push("(asks a person)")
  if (element.getAttribute("aria-invalid") === "true") facts.push(`(wrong: ${named(element.getAttribute("aria-describedby"))})`)
  return facts.join(" ")
}

const shown = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)].filter(seen)

function look() {
  const all = controls()
  const told = new Set<Control>()
  const lines = [`page: ${shown("h1").map(words).join(", ")} (${location.pathname}${location.search})`]
  for (const dialog of shown(DIALOGS)) lines.push(`dialog: ${labelOf(dialog)}. ${named(dialog.getAttribute("aria-describedby"))}`)
  for (const message of shown("[role=alert], [role=status], [data-sonner-toast]")) if (words(message)) lines.push(`message: ${words(message)}`)

  const rows = shown("tbody tr").map((row) => {
    const inside = all.filter(({ element }) => row.contains(element))
    inside.forEach((control) => told.add(control))
    const cells = [...row.querySelectorAll("th, td")].map((cell) => words(cell)).filter(Boolean)
    const uses = inside.map((control) => (control.kind === "switch" || control.kind === "text" || control.kind === "choice" ? `${control.id}=${valueOf(control)}` : control.id) + (off(control.element) ? " (disabled)" : "") + (control.element.closest("[data-agent-confirm]") ? " (asks a person)" : ""))
    return `row: ${cells.join(" | ")}${uses.length ? ` [${uses.join(", ")}]` : ""}`
  })
  const menu = all.filter(({ element }) => element.closest("nav, [role=navigation]"))
  menu.forEach((control) => told.add(control))
  lines.push(...all.filter((control) => !told.has(control)).map(line), ...rows)
  // On every page and long, so it is short: one line, only names.
  if (menu.length) lines.push(`menu: ${menu.map(({ id, label, element }) => `${id} ${quote(label)}${element.getAttribute("aria-current") ? " (current)" : ""}${off(element) ? " (disabled)" : ""}`).join(", ")}`)
  return lines.join("\n")
}

function read() {
  const dialogs = shown(DIALOGS)
  const within = dialogs.at(-1) ?? document.querySelector<HTMLElement>("#content") ?? document.querySelector<HTMLElement>("main") ?? document.body
  const lines: string[] = []
  let block: Element | null = null
  const walker = document.createTreeWalker(within, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const text = clean((walker.currentNode as Text).data)
    const parent = walker.currentNode.parentElement
    if (!text || !parent || parent.closest(`${HIDDEN}, script, style, svg`) || !parent.checkVisibility({ visibilityProperty: true })) continue
    const next = parent.closest("p, li, tr, dt, dd, h1, h2, h3, h4, label, button, a, div, section") ?? parent
    const said = parent.closest(SECRET) ? "(secret)" : text
    if (next === block && lines.length) lines[lines.length - 1] += ` ${said}`
    else lines.push(said)
    block = next
  }
  return lines.join("\n").slice(0, 12_000)
}

/** Resolves when nothing on the page has changed for a moment and nothing says that it is busy. */
async function rest(patience: number) {
  const end = Date.now() + patience
  let changed = Date.now()
  const observer = new MutationObserver(() => (changed = Date.now()))
  observer.observe(document.documentElement, { subtree: true, childList: true, attributes: true, characterData: true })
  try {
    await pause(40)
    while (Date.now() < end && (Date.now() - changed < 80 || shown("[aria-busy=true]").length > 0)) await pause(30)
  } finally {
    observer.disconnect()
  }
}

/** What a mouse would send. Some lists listen for the press, others for the click. */
function pressOn(element: HTMLElement) {
  element.scrollIntoView({ block: "nearest" })
  const { left, top, width, height } = element.getBoundingClientRect()
  const at = { bubbles: true, cancelable: true, composed: true, button: 0, detail: 1, clientX: left + width / 2, clientY: top + height / 2 }
  const pointer = { ...at, pointerId: 1, pointerType: "mouse", isPrimary: true }
  element.dispatchEvent(new PointerEvent("pointermove", pointer))
  element.dispatchEvent(new MouseEvent("mousemove", at))
  element.dispatchEvent(new PointerEvent("pointerdown", { ...pointer, buttons: 1 }))
  element.dispatchEvent(new MouseEvent("mousedown", { ...at, buttons: 1 }))
  element.focus()
  element.dispatchEvent(new PointerEvent("pointerup", pointer))
  element.dispatchEvent(new MouseEvent("mouseup", at))
  element.click()
}

function write(element: HTMLElement, value: string) {
  // In a window without the focus the browser moves it but tells nobody, and a field that formats or checks on blur would miss it.
  const silent = !document.hasFocus()
  element.focus()
  if (silent) element.dispatchEvent(new FocusEvent("focusin", { bubbles: true }))
  // React keeps its own copy of the value and ignores a change that did not go through the browser's setter.
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(element) as object, "value")!.set!.call(element, value)
  element.dispatchEvent(new Event("input", { bubbles: true }))
  element.dispatchEvent(new Event("change", { bubbles: true }))
}

function leave(element: HTMLElement) {
  const silent = !document.hasFocus()
  element.blur()
  if (silent) element.dispatchEvent(new FocusEvent("focusout", { bubbles: true }))
}

function pick(options: HTMLElement[], id: string, value: string) {
  const usable = options.filter((option) => !off(option))
  const only = (found: HTMLElement[]) => (found.length === 1 ? found[0] : undefined)
  return (
    usable.find((option) => optionName(option, id) === value || words(option) === value) ??
    only(usable.filter((option) => fold(optionName(option, id)) === fold(value) || fold(words(option)) === fold(value))) ??
    only(usable.filter((option) => fold(words(option)).includes(fold(value))))
  )
}
const noSuch = (options: HTMLElement[], id: string, value: string) => options.length === 0 ? "its list is empty or did not open. In a background tab some lists stay closed: bring the page to the front" : `no single option for ${quote(value)}. Options: ${options.slice(0, MOST).map((option) => `${optionName(option, id)} ${quote(words(option))}`).join(", ")}${options.length > MOST ? ", …" : ""}`

/** Fills in or chooses. Answers with what went wrong, if anything did. */
async function set({ id, kind, element, options }: Control, value: string | number | boolean, patience: number): Promise<string | undefined> {
  const text = String(value)
  if (kind === "switch") {
    const wanted = value === true || text === "true" || text === "on"
    if (on(element) !== wanted) pressOn(element)
    return
  }
  if (options) {
    const option = pick(options, id, text)
    if (!option) return noSuch(options, id, text)
    if (!on(option)) pressOn(option)
    return
  }
  if (element instanceof HTMLSelectElement) {
    const option = [...element.options].find((item) => item.value === text || fold(item.label) === fold(text))
    if (!option) return `no option ${quote(text)}. Options: ${[...element.options].map((item) => quote(item.label)).join(", ")}`
    write(element, option.value)
    return
  }
  if (kind === "text") {
    write(element, text)
    leave(element)
    return
  }
  if (kind !== "choice") return "it takes no value. Leave the value out to press it"

  const listed = () => {
    const list = document.getElementById(element.getAttribute("aria-controls") ?? "")
    return shown("[role=option]").filter((option) => (list ? list.contains(option) : nameIn(option).startsWith(`${id}-option-`)))
  }
  if (element.getAttribute("aria-expanded") !== "true") pressOn(element)
  await rest(patience)
  let list = listed()
  let option = pick(list, id, text)
  const search = document.querySelector<HTMLInputElement>(`[data-testid="${CSS.escape(`${id}-search`)}"]`)
  if (!option && search && seen(search)) {
    write(search, text)
    await rest(patience)
    option = pick(listed(), id, text)
    if (!option) {
      write(search, "")
      await rest(patience)
      list = listed()
    }
  }
  const problem = option ? undefined : noSuch(list, id, text)
  if (option) pressOn(option)
  await rest(patience)
  // A list for several values stays open, and the page behind it could not be used.
  if (element.getAttribute("aria-expanded") === "true") {
    const inside = document.activeElement ?? element
    inside.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true }))
    await rest(patience)
  }
  return problem
}

/**
 * Lets an AI use the page through the controls that people use, by their names. It knows nothing of the server and adds no rights:
 * it can do what the person who is signed in can do, so the server checks each request as before.
 */
export function createPageAgent({ allow, patience = 5000 }: PageAgentOptions = {}): PageAgent {
  const step = async ({ id, value }: PageStep): Promise<string | undefined> => {
    const find = () => controls().find((control) => control.id === id)
    let control = find()
    if (!control) return "not on the page now. Look again"
    if (off(control.element)) return "it is disabled"
    if (value !== undefined && control.element.closest(SECRET)) return "a person has to fill this in"
    const marked = control.element.closest("[data-agent-confirm]")
    if (marked) {
      const { label } = control
      const reason = marked.getAttribute("data-agent-confirm") || label
      if (!allow) return `needs a person: ${reason}`
      if (!(await allow({ id, value, label, reason }))) return `the person said no: ${reason}`
      // The page may have changed while the person was thinking, and the yes was for what they saw.
      control = find()
      if (!control || off(control.element) || control.label !== label) return "the page changed while a person was asked. Look again"
    }
    if (value !== undefined) return set(control, value, patience)
    pressOn(control.element)
  }

  return {
    look,
    read,
    act: async (steps) => {
      const [before, place] = [look(), location.pathname]
      const results: string[] = []
      for (const item of steps) {
        const problem = await step(item)
        await rest(patience)
        results.push(problem ? `FAILED ${item.id}: ${problem}` : `ok ${item.id}`)
        if (problem) break
      }
      const skipped = steps.length - results.length
      if (skipped) results.push(`not done: the ${skipped} after it`)
      const [after, known] = [look(), new Set(before.split("\n"))]
      const moved = location.pathname !== place
      const fresh = after.split("\n").filter((text) => !known.has(text))
      return [...results, "", moved ? after : fresh.length ? `new on the page:\n${fresh.join("\n")}` : "nothing else changed on the page"].join("\n")
    },
  }
}

interface ModelContext {
  registerTool: (tool: object, options?: { signal?: AbortSignal }) => unknown
}

/**
 * Offers the agent to the browser's AI through WebMCP. Without that in the browser it does nothing. Returns a function that takes the offer back.
 */
export function offerPageAgent(agent: PageAgent): () => void {
  const context = (document as { modelContext?: ModelContext }).modelContext ?? (navigator as { modelContext?: ModelContext }).modelContext
  const offer = new AbortController()
  const answer = (text: string) => ({ content: [{ type: "text", text }] })
  const none = { type: "object", properties: {} }
  const tools = [
    { name: "page_look", description: "Lists the controls on the page with their ids and state, the rows of tables and messages. Start here.", inputSchema: none, annotations: { readOnlyHint: true, untrustedContentHint: true }, execute: () => answer(agent.look()) },
    { name: "page_read", description: "Reads the words of the page, or of the open dialog.", inputSchema: none, annotations: { readOnlyHint: true, untrustedContentHint: true }, execute: () => answer(agent.read()) },
    {
      name: "page_act",
      description: "Does steps in order, by the ids from page_look. {id} presses. {id, value} fills in a field, chooses an option by its value or label, or sets a switch to true or false. Send all the steps you already know in one call. It answers with what changed, so there is no need to look again. A control that asks a person waits for them.",
      inputSchema: { type: "object", properties: { steps: { type: "array", items: { type: "object", properties: { id: { type: "string" }, value: { type: ["string", "number", "boolean"] } }, required: ["id"] } } }, required: ["steps"] },
      annotations: { consequentialHint: true, untrustedContentHint: true },
      execute: async ({ steps }: { steps: PageStep[] }) => answer(await agent.act(steps)),
    },
  ]
  for (const tool of tools) context?.registerTool(tool, { signal: offer.signal })
  return () => offer.abort()
}
