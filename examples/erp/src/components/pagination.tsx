import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-react"
import { useId, useState } from "react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { pageNumbers, readPage } from "@/lib/page-numbers"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface PaginationLabels {
  previous: string
  next: string
  /** Names the group of page buttons. */
  pages?: string
  /** "Trang 3" */
  page?: (page: number) => string
  /** "3 trên 12", where the buttons do not fit. */
  pageOf?: (page: number, count: number) => string
  /** "Đến trang", before the box to type a page in. Without it there is no such box. */
  goTo?: string
}

export interface PaginationProps extends TestIdProps {
  /** Counted from 0. */
  page: number
  count: number
  onChange: (page: number) => void
  labels: PaginationLabels
  className?: string
}

/** From this many pages on, typing the number is quicker than pressing through. */
const TYPE_FROM = 8

/** Chooses a page of a list. A DataTable has it already. */
export function Pagination({ page, count, onChange, labels, className, "data-testid": test = "pagination" }: PaginationProps) {
  const id = useId()
  const [typed, setTyped] = useState("")
  function go() {
    const target = readPage(typed, count)
    setTyped("")
    if (target !== null && target !== page) onChange(target)
  }
  return (
    <nav aria-label={labels.pages} data-slot="pagination" data-testid={test} className={cn("flex items-center gap-3", className)}>
      <div className="flex items-center gap-1">
        {/* Not `disabled`: pressing one up to the last page would drop the keyboard focus. */}
        <Button type="button" variant="ghost" size="icon" data-testid={testId(test, "previous")} aria-label={labels.previous} title={labels.previous} aria-disabled={page === 0 || undefined} className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50" onClick={() => page > 0 && onChange(page - 1)}>
          <ChevronLeft aria-hidden />
        </Button>
        <span className="px-1 text-sm tabular-nums @2xl/table:hidden">{labels.pageOf?.(page + 1, count) ?? `${page + 1} / ${count}`}</span>
        <ul className="hidden items-center gap-1 @2xl/table:flex">
          {pageNumbers(page, count).map((item, index) => (
            <li key={item === "gap" ? `gap-${index}` : item}>
              {item === "gap" ? (
                <span className="grid h-8 min-w-8 place-items-center text-muted-foreground">
                  <Ellipsis aria-hidden className="size-4" />
                </span>
              ) : (
                <Button type="button"
                  variant={item === page ? "default" : "ghost"}
                  data-testid={testId(test, "page", item + 1)}
                  aria-current={item === page ? "page" : undefined}
                  aria-label={labels.page?.(item + 1)}
                  className="min-w-8 px-2 font-medium tabular-nums"
                  onClick={() => item !== page && onChange(item)}
                >
                  {item + 1}
                </Button>
              )}
            </li>
          ))}
        </ul>
        <Button type="button" variant="ghost" size="icon" data-testid={testId(test, "next")} aria-label={labels.next} title={labels.next} aria-disabled={page >= count - 1 || undefined} className="aria-disabled:cursor-not-allowed aria-disabled:opacity-50" onClick={() => page < count - 1 && onChange(page + 1)}>
          <ChevronRight aria-hidden />
        </Button>
      </div>
      {labels.goTo && count >= TYPE_FROM && (
        <div className="flex items-center gap-2">
          <label htmlFor={id} className="text-sm whitespace-nowrap text-muted-foreground">
            {labels.goTo}
          </label>
          <Input
            id={id}
            data-testid={testId(test, "go-to")}
            inputMode="numeric"
            autoComplete="off"
            className="w-14 text-center tabular-nums"
            value={typed}
            onChange={(event) => setTyped(event.target.value.normalize("NFKC").replace(/\D/g, ""))}
            onBlur={go}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return
              // The table may stand inside a form.
              event.preventDefault()
              go()
            }}
          />
        </div>
      )}
    </nav>
  )
}
