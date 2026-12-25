import { Menu } from "lucide-react"
import { useEffect, useRef, useState, type MouseEvent } from "react"
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams } from "react-router"
import propTables from "virtual:props"

import { AppToaster } from "@/components/app-toaster"
import { CommandPalette } from "@/components/command-palette"
import { LanguageMenu } from "@/components/language-menu"
import { ErrorPage } from "@/components/error-page"
import { ThemeCustomizer } from "@/components/theme-customizer"
import { Button, buttonVariants } from "@/components/ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { uiLabels } from "@/lib/labels"
import { themeCustomizerLabels } from "@/lib/theme-customizer-labels"
import { cn } from "@/lib/utils"

import { version } from "../package.json"
import registry from "../registry.json"
import { BASE, ERP, REPOSITORY } from "./base"
import { filesOf, tablesOf } from "./build/items"
import type { Heading } from "./build/markup"
import { ComponentIndex } from "./component-index"
import { COMPONENTS, type ComponentPage } from "./content/components"
import { GUIDES, type GuidePage } from "./content/guides"
import { loadGuide } from "./content/load-guide"
import { Home } from "./home"
import { useLanguage } from "./language"
import { Page, Section, useStable } from "./page"
import { addCommand, useApps, usePages } from "./pages"
import { Command, Example, FramedExample, GitHubMark, GuideText, Pending, Props, Rich, SetupPrompt, Source, Tokens } from "./parts"
import { LANGUAGES } from "./text"

/** The page that is open is said by its words and the small mark in front, as in the list beside a page. */
const menuLink = "here relative px-4 py-1.5 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--mark)"

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLanguage()
  return (
    <nav aria-label={t.menuTitle} className="grid gap-7 text-[0.84375rem]">
      {usePages().map((group) => (
        <div key={group.label} className="grid gap-px">
          <p className="px-4 pb-1.5 font-medium">{group.label}</p>
          {group.pages.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end
              onClick={onNavigate}
              className={({ isActive }) => cn(menuLink, isActive && "font-medium text-foreground")}
            >
              {label}
            </NavLink>
          ))}
        </div>
      ))}
      <div className="grid gap-px">
        <p className="px-4 pb-1.5 font-medium">{t.apps}</p>
        {useApps().map(({ href, label }) => (
          <a key={href} href={href} className={menuLink}>
            {label}
          </a>
        ))}
      </div>
    </nav>
  )
}

/** A sidebar, a top bar and the open page: the shape of `scripts/icons.mjs`, in the colours of the page. */
function Logo() {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className="size-6 shrink-0">
      <rect width="32" height="32" rx="7" fill="var(--foreground)" />
      <g fill="var(--background)">
        <path d="M7 6h2a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1zM15 6h10a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H15a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z" opacity={0.5} />
        <rect x="14" y="14" width="12" height="12" rx="1" />
      </g>
    </svg>
  )
}

function TopBar({ home }: { home: boolean }) {
  const { t, language, setLanguage } = useLanguage()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [menu, setMenu] = useState(false)
  const part = pathname.startsWith("/docs") ? "guides" : pathname.startsWith("/components") ? "components" : undefined
  return (
    <header className="sticky top-0 z-20 border-b bg-background">
      <div className={cn("mx-auto flex h-14 items-center gap-2 px-4 sm:px-8", home ? "max-w-[84rem]" : "max-w-[90rem]")}>
        <Sheet open={menu} onOpenChange={setMenu}>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label={t.menu} />}>
            <Menu aria-hidden />
          </SheetTrigger>
          <SheetContent side="left" className="docs-chrome gap-0 overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{t.site}</SheetTitle>
              <SheetDescription className="sr-only">{t.menuTitle}</SheetDescription>
            </SheetHeader>
            <div className="px-3 pt-2 pb-8">
              <Navigation onNavigate={() => setMenu(false)} />
            </div>
          </SheetContent>
        </Sheet>
        <Link to="/" className="flex min-w-0 items-center gap-2.5 font-semibold tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--mark) lg:shrink-0">
          <Logo />
          <span className="truncate max-sm:sr-only">{t.site}</span>
        </Link>
        <Link to="/docs/changelog" className="text-sm text-muted-foreground tabular-nums hover:text-foreground focus-visible:outline-2 focus-visible:outline-(--mark)">
          {version}
        </Link>
        <nav aria-label={t.sections} className="ml-6 flex h-full shrink-0 gap-5 text-sm whitespace-nowrap max-lg:hidden">
          {(["guides", "components"] as const).map((name) => (
            <Link
              key={name}
              to={name === "guides" ? "/docs/introduction" : "/components"}
              className={cn(
                "flex h-full items-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--mark)",
                part === name && "font-medium text-foreground shadow-[inset_0_-2px_0_var(--mark)]"
              )}
            >
              {t[name]}
            </Link>
          ))}
          <a href={ERP} className="flex h-full items-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--mark)">
            {t.apps}
          </a>
        </nav>
        <div className="ml-auto flex min-w-0 items-center justify-end gap-2">
          <CommandPalette
            labels={uiLabels[language].commandPalette}
            groups={[
              ...usePages().map(({ label, pages }) => ({ label, items: pages.map((page) => ({ id: page.to, label: page.label, onSelect: () => void navigate(page.to) })) })),
              { label: t.apps, items: useApps().map(({ href, label }) => ({ id: href, label, onSelect: () => location.assign(href) })) },
            ]}
          />
          <LanguageMenu languages={LANGUAGES} value={language} onChange={setLanguage} label={uiLabels[language].languageMenu} />
          <ThemeCustomizer labels={themeCustomizerLabels[language]} hide={["layout", "navbar", "sidebarVariant", "sidebarMode"]} />
          <a href={REPOSITORY} title={t.home.source} data-testid="github" className={cn(buttonVariants({ variant: "outline" }), "max-xl:size-8 max-xl:px-0!")}>
            <GitHubMark />
            <span className="max-xl:sr-only">GitHub</span>
          </a>
        </div>
      </div>
    </header>
  )
}

function ComponentRoute() {
  const { id } = useParams()
  const page = COMPONENTS.find((item) => item.id === id)
  return page ? <ComponentDocs key={page.id} page={page} /> : <NotFound />
}

/** The way back to the list, at the group of this component. */
function ComponentPlace({ page }: { page: ComponentPage }) {
  const { t } = useLanguage()
  return (
    <Link to={`/components#${page.group}`} className="hover:text-foreground focus-visible:outline-2 focus-visible:outline-(--mark)">
      {t.components} / {t.groups[page.group]}
    </Link>
  )
}

function ComponentDocs({ page }: { page: ComponentPage }) {
  const { t, pick } = useLanguage()
  const files = filesOf(registry, page.id)
  const headings = useStable([
    { id: "examples", label: t.examples },
    ...(page.examples.length > 1 ? page.examples.map(({ file, title }) => ({ id: `example-${file}`, label: pick(title), sub: true })) : []),
    { id: "install", label: t.install },
    { id: "usage", label: t.usage },
    { id: "props", label: t.props },
    { id: "source", label: t.source },
  ])
  return (
    <Page title={page.title} summary={pick(page.summary)} above={<ComponentPlace page={page} />} headings={headings} markdown={`/components/${page.id}.md`} wide>
      <section id="examples" className="grid scroll-mt-20 gap-8 [&>*]:min-w-0">
        <h2 className="sr-only">{t.examples}</h2>
        {page.examples.map((example, index) => (
          <Example key={example.file} file={example.file} title={pick(example.title)} framed={example.framed} small={example.small} hint={example.hint && pick(example.hint)} main={index === 0} />
        ))}
      </section>
      <Section id="install" title={t.install}>
        <p className="text-muted-foreground">{t.installHint}</p>
        <Command>{addCommand(page.id)}</Command>
      </Section>
      <Section id="usage" title={t.usage}>
        <ul className="rules grid max-w-[42rem] list-disc gap-2.5 pl-5 leading-relaxed marker:text-muted-foreground">
          {pick(page.rules).map((rule) => (
            <li key={rule}>
              <Rich>{rule}</Rich>
            </li>
          ))}
        </ul>
      </Section>
      <Section id="props" title={t.props}>
        <p className="text-sm text-muted-foreground">{t.propsLanguage}</p>
        <div className="grid gap-10 [&>*]:min-w-0">
          {tablesOf(propTables, files).map((table) => (
            <Props key={table.name} table={table} />
          ))}
        </div>
      </Section>
      <Section id="source" title={t.source}>
        <div className="grid [&>*]:min-w-0">
          {files.map((file) => (
            <Source key={file} file={file} />
          ))}
        </div>
      </Section>
    </Page>
  )
}

function GuideRoute() {
  const { slug } = useParams()
  const page = GUIDES.find((guide) => guide.slug === slug)
  return page ? <Guide key={page.slug} page={page} /> : <NotFound />
}

const NONE: Heading[] = []

function Guide({ page }: { page: GuidePage }) {
  const { t, language, pick } = useLanguage()
  const navigate = useNavigate()
  const [content, setContent] = useState<{ language: string; html: string; headings: Heading[] }>()
  useEffect(() => {
    let current = true
    void loadGuide(page.slug, language).then(({ html, headings }) => current && setContent({ language, html, headings }))
    return () => {
      current = false
    }
  }, [page, language])
  /** Links in the text are plain ones. Those within the site change the page without loading it again. */
  const follow = (event: MouseEvent) => {
    const href = (event.target as Element).closest("a")?.getAttribute("href")
    if (!href?.startsWith(`${BASE}/`) || href.startsWith(ERP) || /\.(md|txt)$/.test(href) || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    void navigate(href.slice(BASE.length))
  }
  const english = page.slug === "changelog"
  return (
    <Page title={pick(page.title)} summary={pick(page.summary)} headings={content?.headings ?? NONE} wide={!!page.example}>
      {english && t.changelog && <p className="text-sm text-muted-foreground">{t.changelog}</p>}
      {(page.slug === "installation" || page.slug === "ai") && <SetupPrompt />}
      {page.example && <Example file={page.example} title={t.examples} framed main />}
      {content ? (
        <div className="guide" lang={english ? "en" : content.language} onClick={follow}>
          <GuideText html={content.html} />
        </div>
      ) : <Pending />}
      {page.slug === "theming" && (
        <Section id="tokens" title={t.tokens}>
          <p className="text-muted-foreground">{t.tokensHint}</p>
          <Tokens />
        </Section>
      )}
    </Page>
  )
}

function NotFound() {
  const { t } = useLanguage()
  return (
    <ErrorPage kind="notFound" title={t.notFound.title} description={t.notFound.description}>
      <Link to="/" className={cn(buttonVariants({ variant: "outline" }))}>{t.notFound.back}</Link>
    </ErrorPage>
  )
}

function FramedRoute() {
  return <FramedExample file={useParams().file!} />
}

function Pages() {
  const { pathname } = useLocation()
  const menu = useRef<HTMLElement>(null)
  // The menu is longer than the window: bring the page's own line into view, without moving the page.
  useEffect(() => {
    const line = menu.current?.querySelector<HTMLElement>("[aria-current=page]")
    if (!line || !menu.current) return
    const [box, frame] = [line.getBoundingClientRect(), menu.current.getBoundingClientRect()]
    if (box.top < frame.top || box.bottom > frame.bottom) menu.current.scrollTop += box.top - frame.top - frame.height / 2
  }, [pathname])
  return (
    <div className="mx-auto grid max-w-[90rem] gap-12 px-4 sm:px-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
      <aside ref={menu} className="sticky top-14 -ml-4 h-[calc(100svh-3.5rem)] overflow-y-auto py-8 pr-3 max-lg:hidden">
        <Navigation />
      </aside>
      <main id="content" tabIndex={-1} className="min-w-0 pt-10 pb-20 outline-none">
        <Routes>
          <Route path="/docs/:slug" element={<GuideRoute />} />
          <Route path="/components" element={<ComponentIndex />} />
          <Route path="/components/:id" element={<ComponentRoute />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
    </div>
  )
}

function Site() {
  const { t, language } = useLanguage()
  const { pathname } = useLocation()
  const home = pathname === "/"
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" })
  }, [pathname])
  return (
    <div className="docs-site docs-chrome min-h-svh bg-background">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-foreground"
      >
        {t.skip}
      </a>
      <TopBar home={home} />
      {home ? (
        <main id="content" tabIndex={-1} className="outline-none">
          <Home />
        </main>
      ) : (
        <Pages />
      )}
      <AppToaster labels={uiLabels[language].toaster} />
    </div>
  )
}

export function App() {
  return (
    <Routes>
      <Route path="/preview/:file" element={<FramedRoute />} />
      <Route path="*" element={<Site />} />
    </Routes>
  )
}
