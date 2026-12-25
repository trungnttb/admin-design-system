// Opens the site of `npm run site` under the path it has on GitHub Pages, and looks for what goes wrong only there: addresses that forget the path, and pages that do not open by themselves.
import { openApp } from "./browser.mjs"
import { answer, base, homepage } from "./pages.mjs"

const { url, send, js, until, click, size, check, consoleProblems, finish } = await openApp(".", { base, answer })
const titled = (words) => until(`document.readyState === "complete" && document.querySelector("h1")?.innerText === ${JSON.stringify(words)}`)
const open = (path) => send("Page.navigate", { url: url + path })
const status = (path) => js(`fetch(${JSON.stringify(base + path)}).then((response) => response.status)`)
/** Every address a page names on this server, with those that lead nowhere. */
const dead = () =>
  js(`Promise.all([...new Set([...document.querySelectorAll("a[href], link[href], iframe[src], img[src]")].map((e) => e.href || e.src).filter((address) => address.startsWith(location.origin)).map((address) => address.split("#")[0]))].map((address) => fetch(address).then((r) => (r.ok ? null : address)))).then((all) => [all.length, all.filter(Boolean)])`)

try {
  await size(1440)
  await js(`localStorage.clear(); 1`).catch(() => {})
  for (const [path, title] of [["", null], ["docs/installation", "Cài đặt"], ["docs/ai", "Dùng với AI"], ["components", "Component"], ["components/data-table", "Data table"]]) {
    await open(path)
    const there = title ? await titled(title) : await until(`!!document.querySelector("[data-stage] iframe")?.contentDocument?.querySelector("h1")`)
    await until(`!document.querySelector("#content [data-pending]")`)
    check(`/${path} opens by itself`, there && (await status(path)) === 200)
    const [count, lost] = await dead()
    check(`  and its ${count} addresses lead somewhere`, count > 20 && lost.length === 0, lost)
  }
  check("the install command has the site's address", await js(`document.getElementById("install").innerText.includes("add " + location.origin + "${base}r/data-table.json")`))
  await open("docs/installation")
  await until(`!!document.querySelector("[data-prompt]")`)
  const named = await js(`(async () => {
    let copied = ""
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: (text) => ((copied = text), Promise.resolve()) } })
    document.querySelector("[data-testid=setup-prompt-copy]").click()
    const addresses = [...copied.matchAll(/https?:[^\\s,。]+\\.(?:md|json)/g)].map(([address]) => address)
    return Promise.all(addresses.map(async (address) => [address, address.startsWith(location.origin + "${base}") && (await fetch(address)).ok]))
  })()`)
  check("the prompt for AI names addresses of this site that open", named.length === 3 && named.every(([, ok]) => ok), named)
  await open("docs/updating")
  await until(`!!document.querySelector(".guide a[href='${base}docs/changelog']")`)
  await js(`window.kept = 1; document.querySelector(".guide a[href='${base}docs/changelog']").click(); 1`)
  check("a link in a guide stays in the site", await until(`location.pathname === "${base}docs/changelog" && window.kept === 1 && document.querySelector("h1").innerText === "Changelog"`))
  const known = await js(`fetch("${base}llms.txt").then((r) => r.text()).then((text) => Promise.all([...text.matchAll(/\\]\\(([^)]+)\\)/g)].map(([, address]) => fetch(address.replace("${homepage}/", "${base}")).then((r) => (r.ok ? null : address))))).then((all) => [all.length, all.filter(Boolean)])`)
  check("so do the links for AI", known[0] > 30 && known[1].length === 0, known)
  const tags = await js(`fetch("${base}components/charts").then((r) => r.text()).then((html) => { const page = new DOMParser().parseFromString(html, "text/html"); const of = (name) => page.querySelector("[property='og:" + name + "']").content; return [page.title, of("title"), of("url"), of("image")] })`)
  check("a shared link has its own title and a picture", tags[0].startsWith("Charts") && tags[1] === tags[0] && tags[2] === `${homepage}/components/charts` && tags[3] === `${homepage}/share.png` && (await status("share.png")) === 200, tags)

  await open("")
  await until(`!!document.querySelector("header nav")`)
  await js(`document.querySelector("header nav a[href='${base}examples/erp/']").click(); 1`)
  check("the menu opens the ERP", await until(`location.pathname === "${base}examples/erp/" && !!document.querySelector("[data-slot=sidebar]") && !!document.querySelector("h1")`))
  await js(`document.querySelector("[data-slot=sidebar] a[href='${base}examples/erp/suppliers']").click(); 1`)
  check("the menu of the ERP stays in it", await until(`location.pathname === "${base}examples/erp/suppliers" && document.querySelector("h1").innerText === "Nhà cung cấp"`), await js("location.pathname"))
  const [count, lost] = await js(`[...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).reduce(([all, bad], href) => [all + 1, /^\\/(?!admin-design-system\\/)/.test(href) ? [...bad, href] : bad], [0, []])`)
  check("and so do its other links", count > 10 && lost.length === 0, lost)
  const problems = [...consoleProblems]
  check("no errors in the console", problems.length === 0, problems)

  // From here on Chrome itself reports the status 404.
  await send("Page.reload")
  check("a page of the ERP can be reloaded", await until(`location.pathname === "${base}examples/erp/suppliers" && document.querySelector("h1")?.innerText === "Nhà cung cấp"`))
  await open("examples/erp/purchase-orders/PO-1042?from=mail")
  check("a record of the ERP opens from its address", await until(`document.querySelector("h1") && document.body.innerText.includes("PO-1042") && location.search === "?from=mail"`))
  await open("components/nothing")
  check("an unknown page says so, in the docs", await until(`document.body?.innerText.includes("Không có trang này")`))
  await click("Về trang chủ")
  check("and leads home", await until(`location.pathname === "${base}" && !!document.querySelector("[data-stage]")`), await js("location.pathname"))
} catch (error) {
  check("the check itself ran", false, String(error.stack ?? error))
}
await finish()
