import { Check, Copy, ExternalLink, FileText } from "lucide-react"
import { Fragment, lazy, Suspense, useEffect, useState, type ReactNode } from "react"

import { LoadingState } from "@/components/page-states"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { notify } from "@/lib/notify"
import { cn } from "@/lib/utils"

import { BASE } from "./base"
import type { Heading } from "./build/markup"
import type { PropTable } from "./build/props"
import { useLanguage } from "./language"

interface Code {
  code: string
  html: string
}

/** `sub` stands under the one before it. */
export type PageHeading = Heading & { sub?: boolean }

const live = Object.fromEntries(Object.entries(import.meta.glob<{ default: () => ReactNode }>("./examples/*.tsx")).map(([path, load]) => [path, lazy(load)]))
const exampleCode = import.meta.glob<Code>("./examples/*.tsx", { query: "?code" })
const sources = import.meta.glob<Code>("../registry/*.{ts,tsx}", { query: "?code" })

/** The mark tells the checks that something is still on its way, which an example of a loading state is not. */
export function Pending() {
  const { t } = useLanguage()
  return (
    <div data-pending>
      <LoadingState label={t.loading} />
    </div>
  )
}

/** Text with `code` in it. */
export const Rich = ({ children }: { children: string }) =>
  children.split("`").map((part, index) => (index % 2 ? <code key={index}>{part}</code> : <Fragment key={index}>{part}</Fragment>))

export function CopyButton({ value, className }: { value: string; className?: string }) {
  const { t } = useLanguage()
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])
  const copy = () =>
    navigator.clipboard.writeText(value).then(
      () => setCopied(true),
      () => notify.error(t.copyFailed),
    )
  return (
    <Button variant="ghost" size="icon-sm" className={className} aria-label={copied ? t.copied : t.copy} title={t.copy} onClick={() => void copy()}>
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
    </Button>
  )
}

/** The page as markdown, to paste into a chat or to open. */
export function CopyForAi({ address }: { address: string }) {
  const { t } = useLanguage()
  const copy = async () => {
    try {
      const response = await fetch(BASE + address)
      if (!response.ok) throw new Error(response.statusText)
      await navigator.clipboard.writeText(await response.text())
      notify.success(t.copiedForAi)
    } catch {
      notify.error(t.copyForAiFailed)
    }
  }
  return (
    <div className="mt-1 flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => void copy()}>
        <Copy aria-hidden data-icon="inline-start" />
        {t.copyForAi}
      </Button>
      <Button variant="ghost" asChild>
        <a href={BASE + address} target="_blank" rel="noreferrer">
          <FileText aria-hidden data-icon="inline-start" />
          {t.openMarkdown}
        </a>
      </Button>
    </div>
  )
}

export function Command({ children }: { children: string }) {
  return (
    <div className="flex items-center gap-2 border bg-muted/50 py-1.5 pr-1.5 pl-4">
      <code tabIndex={0} className="min-w-0 flex-1 overflow-x-auto py-1 text-[0.8125rem] whitespace-nowrap">
        {children}
      </code>
      <CopyButton value={children} />
    </div>
  )
}

export function CodeBlock({ load }: { load: () => Promise<Code> }) {
  const [code, setCode] = useState<Code>()
  useEffect(() => {
    let current = true
    void load().then((loaded) => current && setCode(loaded))
    return () => {
      current = false
    }
  }, [load])
  if (!code) return <Pending />
  return (
    <div className="flex items-start bg-muted/50">
      <div className="min-w-0 flex-1 [&>.shiki]:max-h-[32rem]" dangerouslySetInnerHTML={{ __html: code.html }} />
      <CopyButton value={code.code} className="m-2" />
    </div>
  )
}

const CODE = /<div data-code="([^"]*)">([\s\S]*?)<\/div>\n/

/** A guide's HTML, with its blocks of code taken out to give each a button that copies it. */
export function GuideText({ html }: { html: string }) {
  // Text, code, highlighted code, text, and so on.
  const pieces = html.split(CODE)
  return pieces.map((piece, index) => {
    if (index % 3 === 0) return piece.trim() && <div key={index} className="contents" dangerouslySetInnerHTML={{ __html: piece }} />
    if (index % 3 === 1) return null
    return (
      <div key={index} className="flex items-start border bg-muted/50">
        <div className="min-w-0 flex-1" dangerouslySetInnerHTML={{ __html: piece }} />
        <CopyButton value={decodeURIComponent(pieces[index - 1])} className="m-2" />
      </div>
    )
  })
}

export function Example({ file, title, framed, small, main }: { file: string; title: string; framed?: boolean; small?: boolean; /** The first on its page. */ main?: boolean }) {
  const { t } = useLanguage()
  const Live = live[`./examples/${file}.tsx`]
  return (
    <Tabs defaultValue="preview" id={`example-${file}`} className={cn("scroll-mt-20 gap-0 border", main && "selected")}>
      <div className="flex min-h-11 items-center gap-3 border-b bg-background pr-2 pl-4">
        <h2 className="mr-auto min-w-0 truncate text-sm font-medium">{title}</h2>
        {framed && (
          <Button variant="ghost" size="icon-sm" asChild>
            <a href={`${BASE}/preview/${file}`} target="_blank" rel="noreferrer" aria-label={t.openPreview} title={t.openPreview}>
              <ExternalLink aria-hidden />
            </a>
          </Button>
        )}
        <TabsList variant="line" className="h-11! gap-3 p-0">
          {(["preview", "code"] as const).map((view) => (
            <TabsTrigger key={view} value={view} className="h-full rounded-none px-1 text-muted-foreground after:bottom-[-1px]! after:bg-(--mark)! dark:text-muted-foreground">
              {t[view]}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      <TabsContent value="preview">
        {framed ? (
          // Drawn at 150% and scaled back, so that it has the width of a desktop. A phone shows the phone's layout as it is.
          <div className="h-[34rem] overflow-hidden bg-background">
            <iframe src={`${BASE}/preview/${file}`} title={title} className="size-full sm:h-[150%] sm:w-[150%] sm:origin-top-left sm:scale-[0.6667]" />
          </div>
        ) : (
          <div data-example={file} className={cn("grid content-center bg-muted/40 p-4 sm:p-8 [&>*]:min-w-0", main ? "min-h-64" : "min-h-44", small && "justify-items-center")}>
            <Suspense fallback={<Pending />}>
              <Live />
            </Suspense>
          </div>
        )}
      </TabsContent>
      <TabsContent value="code">
        <CodeBlock load={exampleCode[`./examples/${file}.tsx`]} />
      </TabsContent>
    </Tabs>
  )
}

/** A whole-page example, alone in its document. */
export function FramedExample({ file }: { file: string }) {
  const Live = live[`./examples/${file}.tsx`]
  return Live ? (
    <Suspense>
      <Live />
    </Suspense>
  ) : null
}

export function Source({ file }: { file: string }) {
  const { t } = useLanguage()
  const [open, setOpen] = useState(false)
  const name = file.replace(/^registry\//, "")
  return (
    <details className="overflow-hidden border-x border-t last:border-b" onToggle={(event) => setOpen(event.currentTarget.open)}>
      <summary className="cursor-pointer px-4 py-2.5 font-mono text-[0.8125rem] hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--mark)">
        {t.showSource(name)}
      </summary>
      {open && <CodeBlock load={sources[`../registry/${name}`]} />}
    </details>
  )
}

export function Props({ table }: { table: PropTable }) {
  const { t } = useLanguage()
  const scrolls = "overflow-x-auto border bg-muted/50 px-4 py-2.5 text-[0.8125rem] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-(--mark)"
  return (
    <div className="grid gap-3 [&>*]:min-w-0">
      <div className="grid gap-1">
        <h3 className="font-mono text-[0.9375rem] font-semibold break-words">{table.kind === "component" ? `<${table.name}>` : `${table.name}${table.generics ?? ""}`}</h3>
        {table.note && (
          <p className="rules max-w-[42rem] text-sm leading-relaxed text-muted-foreground" lang="en">
            <Rich>{table.note}</Rich>
          </p>
        )}
      </div>
      {table.text && (
        <code tabIndex={0} className={scrolls}>
          {table.kind === "function" ? `${table.name}${table.text}` : table.text}
        </code>
      )}
      {table.rows.length > 0 && (
        // The type stands over its note, so that the table fits a phone without scrolling sideways.
        <table className="w-full table-fixed border text-sm">
          <thead className="bg-muted/50 text-left text-muted-foreground">
            <tr className="[&>th]:px-4 [&>th]:py-2 [&>th]:font-medium">
              <th scope="col" className="w-[38%] sm:w-52">
                {t.prop}
              </th>
              <th scope="col">{t.typeAndNote}</th>
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row) => (
              <tr key={row.name} className="border-t align-top [&>*]:px-4 [&>*]:py-2.5">
                <th scope="row" className="text-left font-mono text-[0.8125rem] leading-relaxed font-semibold break-words">
                  {row.name}
                  {row.required && <span className="block font-sans text-xs font-normal text-muted-foreground">{t.required}</span>}
                </th>
                <td>
                  <div className="font-mono text-[0.8125rem] leading-relaxed break-words">
                    {row.type}
                    {row.initial && <span className="text-muted-foreground"> = {row.initial}</span>}
                  </div>
                  {row.note && (
                    <p className="rules mt-1 leading-relaxed text-muted-foreground" lang="en">
                      <Rich>{row.note}</Rich>
                    </p>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {table.rest && <p className="text-sm text-muted-foreground">{t.rest(table.rest)}</p>}
      {table.rows.length === 0 && !table.rest && !table.text && <p className="text-sm text-muted-foreground">{t.noProps}</p>}
    </div>
  )
}

/** Marks the last heading that has passed the top bar. */
export function OnThisPage({ headings }: { headings: PageHeading[] }) {
  const { t } = useLanguage()
  const [current, setCurrent] = useState<string>()
  useEffect(() => {
    const update = () => {
      const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      const passed = headings.filter(({ id }) => (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) < 120)
      setCurrent((atEnd && scrollY > 0 ? headings.at(-1) : (passed.at(-1) ?? headings[0]))?.id)
    }
    update()
    addEventListener("scroll", update, { passive: true })
    return () => removeEventListener("scroll", update)
  }, [headings])
  if (headings.length < 2) return null
  return (
    <nav aria-label={t.onThisPage} className="sticky top-24 grid max-h-[calc(100svh-7rem)] content-start gap-0.5 overflow-y-auto text-[0.8125rem]">
      <p className="mb-1.5 pl-4 font-medium">{t.onThisPage}</p>
      {headings.map(({ id, label, sub }) => (
        <a
          key={id}
          href={`#${id}`}
          aria-current={current === id ? "location" : undefined}
          className={cn(
            "here relative py-1 pl-4 text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--mark)",
            sub && "pl-7",
            current === id && "font-medium text-foreground"
          )}
        >
          {label}
        </a>
      ))}
    </nav>
  )
}

const TOKENS = [
  "background",
  "card",
  "muted",
  "border",
  "foreground",
  "muted-foreground",
  "primary",
  "success",
  "warning",
  "danger",
  "neutral",
  "chart-1",
  "chart-2",
  "series-1",
  "series-2",
  "series-3",
  "series-4",
  "series-5",
]

export function Tokens() {
  return (
    <ul className="grid grid-cols-2 border-t border-l sm:grid-cols-3">
      {TOKENS.map((name) => (
        <li key={name} className="grid border-r border-b">
          <span aria-hidden className="h-14 border-b" style={{ background: `var(--${name})` }} />
          <code className="px-3 py-2 text-xs break-words">--{name}</code>
        </li>
      ))}
    </ul>
  )
}
