// Opens the built docs. "pages" looks at every page in light, dark and 400px wide; "use" tries what the site does.
// Run: npm run check
import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"

import { openApp } from "./browser.mjs"

const part = process.argv[2]
const root = join(import.meta.dirname, "../docs/content")
const ids = [...readFileSync(join(root, "components.ts"), "utf8").matchAll(/^ {4}id: "([\w-]+)"/gm)].map(([, id]) => `/components/${id}`)
const registry = JSON.parse(readFileSync(join(root, "../../registry.json"), "utf8"))
const guides = readdirSync(join(root, "guides/vi")).map((file) => file.replace(".md", ""))
const PAGES = ["/", "/preview/home", "/preview/home/business", "/components", "/docs/changelog", ...guides.map((slug) => `/docs/${slug}`), ...ids]

const { url, send, js, sleep, until, press, type, size, click, screenshot, check, consoleProblems, PROBE, a11y, finish } = await openApp("docs")

/** Loaded: a title, and nothing that is still on its way. */
const READY = `!!document.querySelector("h1") && !document.querySelector("#content [data-pending]")`
const open = async (path) => {
  await send("Page.navigate", { url: url + path.slice(1) })
  await until(`document.readyState === "complete" && ${READY}`)
  await sleep(120)
}

try {
  await size(1440)
  if (part === "pages") {
    const problems = { empty: [], faint: [], spills: [], sideways: [], narrow: [], barriers: [] }
    for (const path of PAGES) {
      await open(path)
      if (!(await js(READY)) || !(await js(`[...document.querySelectorAll("[data-example]")].every((e) => [...e.children].some((child) => child.offsetWidth > 24 && child.offsetHeight > 15) && !(e.querySelector("table")?.offsetWidth < 200))`))) problems.empty.push(path)
      await js(`document.head.insertAdjacentHTML("beforeend", "<style>*{transition:none!important}</style>"); 1`)
      for (const mode of ["light", "dark"]) {
        await js(`document.documentElement.classList.toggle("dark", ${mode === "dark"}); 1`)
        const { faint, spills, sideways } = await js(PROBE)
        if (faint.length) problems.faint.push({ path, mode, faint })
        if (mode === "light" && spills.length) problems.spills.push({ path, spills })
        if (sideways > 0) problems.sideways.push(path)
        // Dark changes colours only, and PROBE measures those.
        const barriers = mode === "light" ? await a11y() : []
        if (barriers.length) problems.barriers.push({ path, mode, barriers })
      }
      await size(400)
      const { sideways } = await js(PROBE)
      if (sideways > 0) problems.narrow.push({ path, sideways })
      await size(1440)
    }
    check(`${PAGES.length} pages open with their examples`, problems.empty.length === 0, problems.empty)
    check("text has 4.5:1 in light and dark", problems.faint.length === 0, problems.faint)
    check("axe finds nothing on any page", problems.barriers.length === 0, problems.barriers)
    check("no text runs past its card", problems.spills.length === 0, problems.spills)
    check("no page scrolls sideways", problems.sideways.length === 0, problems.sideways)
    check("nor at 400px", problems.narrow.length === 0, problems.narrow)
  } else {
    const code = `document.querySelector("[data-slot=tabs-content]:not([hidden]) .shiki")`
    await open("/components/stat-card")
    await js(`(() => { const tab = document.querySelectorAll("[data-slot=tabs-trigger]")[1]; tab.click(); return 1 })()`)
    check("the code of an example shows", await until(`${code}?.innerText.includes("export default function Example")`))
    await js(`document.head.insertAdjacentHTML("beforeend", "<style>*{transition:none!important}</style>"); 1`)
    const faint = []
    for (const preset of ["neutral", "blue", "coffee", "midnight"])
      for (const style of ["default", "macos"])
        for (const mode of ["light", "dark"]) {
          await js(`Object.assign(document.documentElement.dataset, { preset: "${preset}", style: "${style}" }); document.documentElement.classList.toggle("dark", ${mode === "dark"}); 1`)
          const result = await js(PROBE)
          if (result.faint.length) faint.push({ preset, style, mode, text: result.faint })
        }
    check("code and tables have 4.5:1 in 4 colours, 2 styles, 2 modes", faint.length === 0, faint)
    check("props come from the source", await js(`document.getElementById("props").innerText.includes("Against the period before")`))

    const answers = await js(`Promise.all(["/llms.txt", "/llms-full.txt", "/r/ai.json", "/r/data-table.json", "/components/data-table.md", "/docs/rules.md"].map((path) => fetch(path).then((response) => response.text()).then((text) => [path, text.length > 1000 && !text.startsWith("<!doctype")])))`)
    check("the pages for AI are there", answers.every(([, ok]) => ok), answers)
    const dead = await js(`fetch("/llms.txt").then((r) => r.text()).then((text) => Promise.all([...text.matchAll(/\\]\\(${registry.homepage.replaceAll("/", "\\/")}(\\/[^)]+)\\)/g)].map(([, path]) => fetch(path).then((r) => r.text()).then((body) => body.startsWith("<!doctype") ? path : null)))).then((all) => [all.length, all.filter(Boolean)])`)
    check("every link in llms.txt opens", dead[0] > 30 && dead[1].length === 0, dead)

    await open("/components/charts")
    check("the menu shows where you are", (await js(`document.querySelector("aside [aria-current=page]")?.innerText`)) === "Charts")
    await js(`document.getElementById("props").scrollIntoView(); 1`)
    check("the list beside the page follows", await until(`document.querySelector("[aria-current=location]")?.innerText === "Props"`))
    await click("Data table")
    await sleep(300)
    check("a link opens another page at its top", await js(`location.pathname === "/components/data-table" && scrollY === 0 && document.querySelector("h1").innerText === "Data table"`))

    await send("Input.dispatchKeyEvent", { type: "keyDown", key: "k", code: "KeyK", windowsVirtualKeyCode: 75, modifiers: 2 })
    await sleep(300)
    await type("cap nhat")
    await sleep(200)
    await press("Enter")
    check("Ctrl+K finds a page without tone marks", await until(`location.pathname === "/docs/updating"`), await js("location.pathname"))
    await until(`!!document.querySelector(".guide a[href='/docs/changelog']")`)
    await js(`window.kept = 1; document.querySelector(".guide a[href='/docs/changelog']").click(); 1`)
    check("a link in a guide changes the page without loading it again", await until(`location.pathname === "/docs/changelog" && window.kept === 1`))

    await open("/docs/installation")
    check("every block of code in a guide can be copied", await js(`(() => {
      const blocks = [...document.querySelectorAll(".guide .shiki")]
      let copied
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (text) => ((copied = text), Promise.resolve()) } })
      return blocks.length > 3 && blocks.every((block) => { block.parentElement.parentElement.querySelector("button").click(); return copied === block.innerText.replace(/\\n$/, "") })
    })()`))
    for (const code of ["vi", "en", "ja"]) {
      await js(`localStorage.setItem("docs.language", "${code}"); 1`)
      await open("/docs/installation")
      const prompt = await js(`(() => {
        let copied = ""
        Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (text) => ((copied = text), Promise.resolve()) } })
        document.querySelector("[data-testid=setup-prompt-copy]").click()
        return [copied, document.querySelector("[data-prompt] p:last-child").innerText]
      })()`)
      check(`the prompt for AI is copied whole in ${code}`, prompt[0].length > 400 && prompt[0].replace(/\s+/g, " ") === prompt[1].replace(/\s+/g, " ") && ["installation.md", "starter.json", "ai.json", "git status"].every((part) => prompt[0].includes(part)), prompt)
    }
    const userAgent = await js("navigator.userAgent")
    for (const [asks, code] of [["ja-JP,ja", "ja"], ["fr-FR,fr", "en"], ["vi", "vi"]]) {
      await js(`localStorage.clear(); 1`)
      await send("Emulation.setUserAgentOverride", { userAgent, acceptLanguage: asks })
      await open("/preview/home/business")
      const sample = await js("document.documentElement.lang")
      await open("/docs/installation")
      check(`a first visit from a browser in ${asks} is in ${code}`, sample === code && (await js("document.documentElement.lang")) === code, [sample, await js("[document.documentElement.lang, navigator.languages.join()]")])
    }
    await js(`localStorage.setItem("docs.language", "en"); 1`)
    await open("/docs/installation")
    check("English after a reload", await js(`document.documentElement.lang === "en" && document.querySelector("h1").innerText === "Installation"`))
    await js(`localStorage.setItem("docs.language", "ja"); 1`)
    await open("/docs/languages")
    check("Japanese after a reload", await js(`document.documentElement.lang === "ja" && document.querySelector("h1").innerText === "多言語対応"`))
    check("each Japanese heading has an address of its own", await js(`(() => { const ids = [...document.querySelectorAll(".guide h2")].map((e) => e.id); return ids.length > 3 && ids.every(Boolean) && new Set(ids).size === ids.length })()`))
    await js(`localStorage.clear(); 1`)

    await open("/components/app-shell")
    await until(`!!document.querySelector("iframe").contentDocument.querySelector("h1")`)
    const inFrame = `document.querySelector("iframe").contentDocument.documentElement`
    await js(`document.querySelector("header [title][data-slot=sheet-trigger]:last-of-type, header [data-slot=sheet-trigger]:not(.lg\\\\:hidden)").click(); 1`)
    await sleep(400)
    await click("macOS")
    check("a framed example follows the theme", await until(`${inFrame}.dataset.style === "macos" && document.documentElement.dataset.style === "macos"`))
    check("the panel stands beside the page", await js(`document.querySelector("article").getBoundingClientRect().right <= document.querySelector("[data-docked]").getBoundingClientRect().left`))
    await screenshot("docs-macos")
    await js(`localStorage.clear(); 1`)

    await open("/")
    const frame = `document.querySelector("[data-stage] iframe").contentDocument`
    const loaded = () => until(`!!${frame}?.querySelector("h1")`)
    await loaded()
    check("the home page shows a whole admin screen", await until(`${frame}.querySelectorAll("[data-slot=sidebar] a").length > 12 && !!${frame}.querySelector(".recharts-line path")`))
    check("and every component, with nothing to scroll sideways", await js(`new Set([...document.querySelectorAll("#content ul a[href^='/components/']:not([href$='.md'])")].map((a) => a.pathname)).size === ${ids.length} && document.documentElement.scrollWidth <= innerWidth`))
    check("the card that an AI writes with the documentation runs beside its code", await until(`document.querySelectorAll("#ai .shiki").length === 2 && !!document.querySelector("#ai [data-testid=stat-card]")`))
    const source = JSON.parse(readFileSync(join(root, "../../package.json"), "utf8")).repository.url.replace(/^git\+|\.git$/g, "")
    const toGitHub = await js(`["github", "github-hero", "github-star", "github-issues"].map((id) => document.querySelector("[data-testid=" + id + "]")?.href)`)
    check("the top bar and the home page lead to GitHub", toGitHub.join() === [source, source, source, `${source}/issues`].join(), toGitHub)
    const crowded = []
    for (const width of [1024, 1200, 1280]) {
      await size(width)
      for (const code of ["vi", "en", "ja"]) {
        await js(`localStorage.setItem("docs.language", "${code}"); dispatchEvent(new Event("storage")); 1`)
        await until(`document.documentElement.lang === "${code}"`)
        await sleep(100)
        const problems = await js(`(() => {
          const bar = document.querySelector("header.sticky"), name = bar.querySelector("a .truncate"), lines = document.createRange()
          const wrapped = [...bar.querySelectorAll("nav a")].filter((link) => (lines.selectNodeContents(link), lines.getClientRects().length > 1)).map((link) => link.innerText)
          return [...wrapped, ...(name.scrollWidth > name.clientWidth ? ["name"] : []), ...(document.documentElement.scrollWidth > innerWidth ? ["sideways"] : [])]
        })()`)
        if (problems.length) crowded.push({ width, code, problems })
      }
    }
    check("the top bar stays on one line, with its whole name", crowded.length === 0, crowded)
    await js(`localStorage.clear(); 1`)
    await size(1440)
    await open("/")
    await loaded()
    /** The look of the page and of the screen in it: attributes, and the main colour as it is really painted, on a button and on the mark of the app. */
    const looks = `[document, ${frame}].map((doc) => { const { preset, style } = doc.documentElement.dataset; const button = doc.querySelector(doc === document ? "#content .bg-primary" : "[data-slot=sidebar] .bg-primary"); return [preset, style, doc.documentElement.classList.contains("dark"), button.ownerDocument.defaultView.getComputedStyle(button).backgroundColor].join(" ") })`
    const [before] = await js(looks)
    const follows = async (start) => (await until(`(([page, screen]) => page === screen && page.startsWith("${start}"))(${looks})`)) || js(looks)
    await js(`document.querySelector("[data-swatch=blue] input").click(); 1`)
    const blue = await follows("blue default false")
    check("a colour on the home page changes the page and the screen", blue === true && (await js(looks))[0].split(" ").slice(3).join(" ") !== before.split(" ").slice(3).join(" "), blue)
    await js(`document.querySelector("[data-swatch=blue] input").focus(); 1`)
    await press("ArrowRight")
    const keyboard = await follows("plum default false")
    check("so do the arrow keys", keyboard === true, keyboard)
    await click("Tối")
    const night = await follows("plum default true")
    check("dark follows", night === true, night)
    await click("macOS")
    const macos = await follows("plum macos true")
    check("the macOS style follows", macos === true, macos)
    await js(`${frame}.querySelector("[data-slot=sidebar] a[href$='/tasks']").click(); 1`)
    check("the sidebar of the screen opens its other pages", await until(`${frame}.location.pathname === "/preview/home/tasks" && ${frame}.querySelector("h1").innerText === "Công việc" && location.pathname === "/"`))
    const language = (doc) => `${doc}.querySelector("[data-testid=language-menu]").click(); 1`
    const speak = async (doc, name) => {
      await js(language(doc))
      await until(`!!${doc}.querySelector("[role=menuitemradio]")`)
      await js(`[...${doc}.querySelectorAll("[role=menuitemradio]")].find((e) => e.innerText === "${name}").click(); 1`)
    }
    const both = (code) => until(`document.documentElement.lang === "${code}" && ${frame}.documentElement.lang === "${code}"`)
    await speak(frame, "English")
    check("a language chosen in the screen is the page's too", await both("en"))
    await speak("document", "Tiếng Việt")
    check("and the other way round", await both("vi"))
    await open("/")
    await loaded()
    check("the look is kept after a reload", (await follows("plum macos true")) === true)
    await js(`localStorage.clear(); 1`)

    await open("/components/skeletons")
    const height = (id) => js(`document.querySelector("[data-testid=chart-show]").parentElement.querySelector("[data-testid=${id}]")?.getBoundingClientRect().height ?? 0`)
    await js(`document.querySelector("[data-testid=chart-show]").click(); 1`)
    await until(`!!document.querySelector("[data-testid=chart-show] ~ * [data-testid=chart-card-skeleton]")`)
    const grey = await height("chart-card-skeleton")
    await until(`!!document.querySelector("[data-testid=chart-show] ~ [data-testid=chart-card]")`)
    const real = await height("chart-card")
    check("a lazy chart takes the place of its skeleton at the same height", grey > 200 && Math.abs(real - grey) <= 1, { grey, real })

    await open("/components")
    const cards = `[...document.querySelectorAll("#content [data-component]")]`
    check("every component has a drawing, and none is a frame", await js(`${cards}.length === ${ids.length} && ${cards}.every((card) => card.querySelectorAll("svg *").length > 5) && !document.querySelector("iframe")`))
    const filter = async (words) => {
      await js(`(() => { const box = document.querySelector("#content input[type=search]"); box.focus(); box.select(); return 1 })()`)
      await type(words)
      await sleep(150)
      return js(`${cards}.map((card) => card.dataset.component)`)
    }
    const byName = await filter("kanban")
    check("the filter finds a component by its name", byName.join() === "kanban" && (await js(`document.querySelectorAll("#content section").length === 1 && document.querySelector("#content [role=status]").innerText === "1 trong ${ids.length} component"`)), byName)
    const byTopic = await filter("bieu do")
    check("and in Vietnamese without tone marks", byTopic.includes("charts") && byTopic.length < 5, byTopic)
    await open("/components?q=calendar")
    check("a link opens the list already filtered", await js(`${cards}.length > 0 && ${cards}.length < 5 && document.querySelector("#content input[type=search]").value === "calendar"`))
    const none = await filter("zzz")
    check("no match says so", none.length === 0 && (await js(`document.querySelector("#content").innerText.includes("Không có component nào khớp với “zzz”")`)), none)
    await click("Xóa bộ lọc")
    check("clearing shows them all again", await js(`${cards}.length === ${ids.length} && location.search === ""`))

    await open("/preview/list-page?q=thep&page=1")
    await until(`document.querySelectorAll("tbody tr").length > 3 && !document.querySelector("[aria-busy=true]")`)
    check("the list page reads its filters from the address", await js(`document.body.innerText.includes("Tìm: thep") && [...document.querySelectorAll("tbody tr")].every((row) => row.innerText.includes("Thép"))`))
    await click("Xem Thép")
    await click("Sửa mức tối thiểu")
    await press("Escape")
    check("Escape in an inline edit leaves the panel open", await js(`!!document.querySelector("[data-docked][data-open]") && !document.querySelector("[data-docked] input")`))
    await press("Escape")
    check("the next Escape closes it", await until(`!document.querySelector("[data-docked][data-open]")`))

    await open("/components/nothing")
    check("an unknown page says so", await js(`document.body.innerText.includes("Không có trang này")`))
    await size(400)
    await open("/")
    await click("Mở menu")
    await sleep(300)
    await click("Kanban")
    check("the menu works on a phone", await until(`location.pathname === "/components/kanban" && !document.querySelector("[data-slot=sheet-content]")`))
  }
  check("no errors in the console", consoleProblems.size === 0, [...consoleProblems])
} catch (error) {
  check("the check itself ran", false, String(error.stack ?? error))
}
await finish()
