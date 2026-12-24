import { ArrowLeft, ArrowRight } from "lucide-react"
import { useEffect, useState, type ReactNode } from "react"
import { Link, useLocation } from "react-router"

import { cn } from "@/lib/utils"

import { useLanguage } from "./language"
import { usePages } from "./pages"
import { CopyForAi, OnThisPage, type PageHeading } from "./parts"

/** The same array until its content changes, for effects that depend on it. */
export function useStable<Value>(value: Value) {
  const [kept, setKept] = useState(value)
  if (JSON.stringify(kept) !== JSON.stringify(value)) setKept(value)
  return kept
}

export function useTitle(title: string) {
  const { t } = useLanguage()
  useEffect(() => {
    document.title = title === t.site ? title : `${title} · ${t.site}`
  }, [title, t.site])
}

export function Page({
  title,
  summary,
  above,
  headings = [],
  markdown,
  wide,
  children,
}: {
  title: string
  summary: string
  /** Where this page belongs, over the title. */ above?: ReactNode
  headings?: PageHeading[]
  /** The address of this page for AI. */ markdown?: string
  /** Room for examples, not only for reading. */ wide?: boolean
  children: ReactNode
}) {
  const { t } = useLanguage()
  const { pathname, hash } = useLocation()
  const pages = usePages().flatMap((group) => group.pages)
  const at = pages.findIndex((page) => page.to === pathname)
  const [previous, next] = at < 0 ? [] : [pages[at - 1], pages[at + 1]]
  const step = "group grid gap-1 px-4 py-4 text-sm hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--mark)"

  useTitle(title)
  useEffect(() => {
    if (hash) document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView()
  }, [hash, headings])

  return (
    <div className="grid gap-12 xl:grid-cols-[minmax(0,1fr)_12rem]">
      <article className={cn("mx-auto grid w-full content-start gap-12 [&>*]:min-w-0", wide ? "max-w-[56rem]" : "max-w-[44rem]")}>
        <header className="grid gap-3">
          {above && <div className="text-sm text-muted-foreground">{above}</div>}
          <h1 className="text-4xl leading-[1.2] font-semibold tracking-[-0.025em] text-balance">{title}</h1>
          <p className="max-w-[40rem] text-[1.0625rem] leading-relaxed text-pretty text-muted-foreground">{summary}</p>
          {markdown && <CopyForAi address={markdown} />}
        </header>
        {children}
        {(previous || next) && (
          <nav aria-label={`${t.previous}, ${t.next}`} className="mt-4 grid grid-cols-2 divide-x border">
            {previous ? (
              <Link to={previous.to} className={step}>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <ArrowLeft aria-hidden className="size-3.5" />
                  {t.previous}
                </span>
                <span className="font-medium">{previous.label}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to={next.to} className={cn(step, "justify-items-end text-right")}>
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  {t.next}
                  <ArrowRight aria-hidden className="size-3.5" />
                </span>
                <span className="font-medium">{next.label}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}
      </article>
      <div className="max-xl:hidden">
        <OnThisPage headings={headings} />
      </div>
    </div>
  )
}

export function Section({ id, title, aside, children }: { id: string; title: string; /** At the right of the title. */ aside?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-20 gap-5 [&>*]:min-w-0">
      <div className="flex items-baseline justify-between gap-4 border-b pb-3">
        <h2 className="text-xl font-semibold tracking-[-0.015em]">{title}</h2>
        {aside && <span className="text-sm text-muted-foreground tabular-nums">{aside}</span>}
      </div>
      {children}
    </section>
  )
}
