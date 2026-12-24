import { ArrowRight } from "lucide-react"
import { useId, type CSSProperties, type ReactNode } from "react"
import { Link } from "react-router"

import { Button } from "@/components/ui/button"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { useAppearance } from "@/hooks/use-appearance"
import { APPEARANCE_OPTIONS, type Appearance } from "@/lib/appearance"
import { themeCustomizerLabels } from "@/lib/theme-customizer-labels"

import { BASE, ERP, REPOSITORY } from "./base"
import Informed from "./content/ai/informed"
import { COMPONENTS } from "./content/components"
import { useLanguage } from "./language"
import { useTitle } from "./page"
import { addCommand, componentPath, INIT, useGroups } from "./pages"
import { CodeBlock, Command, CopyForAi, GitHubMark, Rich } from "./parts"
import { Preview } from "./previews"
import { SAMPLE } from "./sample"

/** The three choices that change the most. The rest is in the Theme Customizer, which holds the same values. */
function LookBar() {
  const { t, language } = useLanguage()
  const { appearance, resolvedMode, presets, setOption } = useAppearance()
  const labels = themeCustomizerLabels[language]
  const id = useId()
  const toggle = <Key extends "mode" | "style">(name: Key, value: string, options: readonly Appearance[Key][]) => (
    <ToggleGroup type="single" variant="outline" spacing={0} aria-label={labels.groups[name]} value={value} onValueChange={(next) => next && setOption(name, next as Appearance[Key])}>
      {options.map((option) => (
        <ToggleGroupItem key={option} value={option} className="px-3! data-[state=on]:bg-primary data-[state=on]:text-primary-foreground">
          {(labels.options[name] as Record<string, string>)[option]}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
  return (
    <div role="group" aria-label={t.home.look} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-4 py-4 sm:px-8">
      <div role="radiogroup" aria-label={labels.groups.preset} className="flex gap-2.5">
        {presets.map((preset) => {
          const name = preset === "neutral" && appearance.style === "macos" ? labels.macosNeutral : labels.options.preset[preset]
          return (
            <label key={preset} title={name} data-swatch={preset} className="selectable size-6 cursor-pointer bg-(--swatch) outline-offset-2">
              <input type="radio" name={id} value={preset} checked={appearance.preset === preset} onChange={() => setOption("preset", preset)} className="sr-only" />
              <span className="sr-only">{name}</span>
            </label>
          )
        })}
      </div>
      <div className="flex flex-wrap gap-3 sm:ml-auto">
        {toggle("mode", resolvedMode, ["light", "dark"])}
        {toggle("style", appearance.style, APPEARANCE_OPTIONS.style)}
      </div>
    </div>
  )
}

const inlineLink = "underline decoration-border underline-offset-4 hover:decoration-current focus-visible:outline-2 focus-visible:outline-(--mark)"
const guessed = () => import("./content/ai/guessed.tsx?code")
const informed = () => import("./content/ai/informed.tsx?code")
const STAT_CARD = COMPONENTS.find(({ id }) => id === "stat-card")!

function Part({ id, title, summary, children }: { id?: string; title: string; summary?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-14 border-t">
      <div className="grid gap-3 px-4 pt-12 pb-8 sm:px-8 lg:pt-16">
        <h2 className="max-w-[44rem] text-2xl font-semibold tracking-[-0.02em] text-balance sm:text-3xl">{title}</h2>
        {summary && <p className="max-w-[44rem] leading-relaxed text-pretty text-muted-foreground">{summary}</p>}
      </div>
      {children}
    </section>
  )
}

/** Every component on one sheet. The first cell of each group names it. */
function Sheet() {
  const { t } = useLanguage()
  const groups = useGroups()
  const cells = COMPONENTS.length + groups.length
  // The last cell fills its row, however many components there are.
  const left = (columns: number) => `span ${columns - (cells % columns)}`
  const spans = { "--two": left(2), "--three": left(3), "--six": left(6) } as CSSProperties
  return (
    <div className="grid grid-cols-2 gap-px border-y bg-border sm:grid-cols-3 lg:grid-cols-6">
      {groups.map((group) => (
        <section key={group.id} className="contents">
          <div className="grid content-end gap-1 bg-muted p-3 sm:p-4">
            <h3 className="font-medium">
              {group.label} <span className="font-normal text-muted-foreground tabular-nums">{group.components.length}</span>
            </h3>
            <p className="text-sm leading-normal text-muted-foreground">{t.home.jobs[group.id]}</p>
          </div>
          <ul className="contents">
            {group.components.map((page) => (
              <li key={page.id} className="grid bg-background">
                <Link to={componentPath(page)} className="selectable grid content-end text-sm">
                  <span className="max-sm:hidden">
                    <Preview id={page.id} />
                  </span>
                  <span className="px-3 py-3 font-medium sm:border-t sm:px-4 sm:py-2.5">{page.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <Link to="/components" style={spans} className="selectable grid content-end gap-2 bg-background p-3 text-sm font-medium [grid-column:var(--two)] sm:p-4 sm:[grid-column:var(--three)] lg:[grid-column:var(--six)]">
        <ArrowRight aria-hidden className="size-4" />
        {t.home.all}
      </Link>
    </div>
  )
}

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="grid min-w-0 grid-cols-1 content-start gap-4 bg-background p-4 sm:p-8">
      <h3 className="font-medium">{title}</h3>
      {children}
    </div>
  )
}

/** The same card written twice, and the rules that make the difference. The rules are the ones an AI reads. */
function Comparison() {
  const { t, pick } = useLanguage()
  const words = t.home.ai
  return (
    <div className="grid grid-cols-1 gap-px border-y bg-border lg:grid-cols-2">
      <Panel title={words.guessed}>
        <div className="min-w-0 border">
          <CodeBlock load={guessed} />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">{words.guessedHint}</p>
        <h3 className="mt-2 font-medium">{words.rules}</h3>
        <ul className="grid list-disc gap-2 pl-5 text-sm leading-relaxed text-muted-foreground marker:text-border">
          {pick(STAT_CARD.rules).map((rule) => (
            <li key={rule}>
              <Rich>{rule}</Rich>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title={words.informed}>
        <div className="min-w-0 border">
          <CodeBlock load={informed} />
        </div>
        <h3 className="mt-2 font-medium">{words.result}</h3>
        <Informed />
      </Panel>
    </div>
  )
}

function Row({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <li className="grid gap-x-8 gap-y-3 border-t px-4 py-6 first:border-t-0 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
      <h3 className="font-medium">{title}</h3>
      <div className="grid gap-3 leading-relaxed text-muted-foreground [&>*]:min-w-0 [&>p]:max-w-[44rem]">{children}</div>
    </li>
  )
}

export function Home() {
  const { t } = useLanguage()
  const { ai } = t.home
  useTitle(t.site)
  return (
    // The mark of a chosen cell stands out a little, also at the edge of the window.
    <div className="overflow-x-clip">
    <div className="mx-auto max-w-[84rem] border-b sm:border-x">
      <header className="grid items-end gap-x-12 gap-y-6 px-4 pt-12 pb-10 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:pt-16 lg:pb-12">
        <h1 className="max-w-[60rem] text-[2.25rem] leading-[1.15] font-semibold tracking-[-0.035em] text-balance sm:text-5xl sm:leading-[1.15] lg:col-span-full">{t.home.title}</h1>
        <div className="grid max-w-[36rem] gap-3 self-start">
          <p className="text-[1.0625rem] leading-relaxed text-pretty text-muted-foreground">{t.home.summary(COMPONENTS.length)}</p>
          <p className="text-sm text-muted-foreground">{t.home.stack}</p>
        </div>
        <div className="grid gap-4 self-start [&>*]:min-w-0">
          <Command>{addCommand("starter")}</Command>
          <div className="flex flex-wrap gap-2">
            <Button size="lg" className="px-4" asChild>
              <Link to="/docs/installation">{t.home.install}</Link>
            </Button>
            <Button size="lg" variant="outline" className="px-4" asChild>
              <Link to="/components">{t.home.components}</Link>
            </Button>
            <Button size="lg" variant="outline" className="px-4" asChild>
              <a href="#ai">{t.home.withAi}</a>
            </Button>
            <Button size="lg" variant="outline" className="px-4" asChild>
              <a href={REPOSITORY} data-testid="github-hero">
                <GitHubMark />
                {t.home.star}
              </a>
            </Button>
          </div>
        </div>
      </header>
      <section aria-label={t.home.screen} className="border-t">
        <LookBar />
        <div className="grid gap-4 px-4 pb-8 sm:px-8 sm:pb-10">
          <div data-stage className="selected">
            <iframe src={`${SAMPLE}/business`} title={t.home.screen} className="block h-[40rem] w-full bg-background md:h-[46rem]" />
          </div>
          <p className="text-sm text-muted-foreground">
            {t.home.screenHint}{" "}
            <a href={ERP} className={`${inlineLink} text-foreground`}>
              {t.home.erp}
            </a>
          </p>
        </div>
      </section>
      <Part title={t.home.inside} summary={t.home.insideHint}>
        <Sheet />
      </Part>
      <Part id="ai" title={ai.title} summary={ai.summary}>
        <Comparison />
        <ul>
          <Row title={ai.claude}>
            <p>{ai.claudeHint}</p>
            <Command>{addCommand("ai")}</Command>
          </Row>
          <Row title={ai.others}>
            <p>{ai.othersHint}</p>
            <p className="flex flex-wrap gap-x-5 gap-y-2">
              {["/llms.txt", "/llms-full.txt"].map((address) => (
                <a key={address} href={BASE + address} target="_blank" rel="noreferrer" className={`${inlineLink} text-foreground`}>
                  {address}
                </a>
              ))}
            </p>
          </Row>
          <Row title={ai.chat}>
            <p>{ai.chatHint}</p>
            <CopyForAi address={`${componentPath(STAT_CARD)}.md`} />
          </Row>
          <Row title={ai.fresh}>
            <p>{ai.freshHint}</p>
          </Row>
        </ul>
      </Part>
      <Part title={t.home.ready}>
        <ul className="grid gap-px border-t bg-border sm:grid-cols-2 lg:grid-cols-3">
          {t.home.readyItems.map((item) => (
            <li key={item.title} className="grid content-start gap-2 bg-background p-4 sm:p-8">
              <h3 className="font-medium">
                <Link to={item.to} className={inlineLink}>
                  {item.title}
                </Link>
              </h3>
              <p className="leading-relaxed text-pretty text-muted-foreground">
                <Rich>{item.text}</Rich>
              </p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title={t.home.begin}>
        <ol className="border-t">
          {[INIT, addCommand("starter"), addCommand("ai")].map((command, index) => (
            <Row key={command} title={`${index + 1}. ${t.home.beginSteps[index]}`}>
              <Command>{command}</Command>
            </Row>
          ))}
        </ol>
        <div className="grid gap-x-8 gap-y-3 border-t px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
          <h3 className="font-medium">{t.home.source}</h3>
          <div className="grid gap-4">
            <p className="max-w-[44rem] leading-relaxed text-muted-foreground">{t.home.sourceText}</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" asChild>
                <a href={REPOSITORY} data-testid="github-star">
                  <GitHubMark />
                  {t.home.star}
                </a>
              </Button>
              <Button variant="ghost" asChild>
                <a href={`${REPOSITORY}/issues`} data-testid="github-issues">
                  {t.home.issues}
                </a>
              </Button>
            </div>
          </div>
        </div>
        <div className="grid gap-x-8 gap-y-3 border-t px-4 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]">
          <h3 className="font-medium">{t.home.license}</h3>
          <div className="grid gap-4">
            <p className="max-w-[44rem] leading-relaxed text-muted-foreground">{t.home.licenseText}</p>
            <Link to="/docs/installation" className={`${inlineLink} inline-flex items-center gap-1.5 justify-self-start font-medium`}>
              {t.home.beginMore}
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </div>
      </Part>
    </div>
    </div>
  )
}
