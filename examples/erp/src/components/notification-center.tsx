import { Bell } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import type { RenderLink } from "@/lib/link"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface AppNotification {
  id: string
  /** What happened, and to what: "PO-1042 đã quá hạn duyệt 2 ngày". */
  title: string
  time: string
  href: string
  unread: boolean
}

export interface NotificationCenterProps extends TestIdProps {
  items: AppNotification[]
  onRead: (ids: string[]) => void
  renderLink: RenderLink
  labels: { title: string; unread: (count: number) => string; unreadItem: string; markAll: string; empty: string }
  className?: string
}

/** Things that happened while the user was elsewhere. Each one leads to where it can be dealt with. */
export function NotificationCenter({ items, onRead, renderLink, labels, className, "data-testid": test = "notifications" }: NotificationCenterProps) {
  const [open, setOpen] = useState(false)
  const unread = items.filter((item) => item.unread).map((item) => item.id)
  const name = unread.length > 0 ? `${labels.title}, ${labels.unread(unread.length)}` : labels.title

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" size="icon" data-testid={test} aria-label={name} title={labels.title} className={cn("relative", className)}>
          <Bell aria-hidden />
          {unread.length > 0 && (
            <span aria-hidden className="absolute -top-1.5 -right-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-primary px-1 text-[0.6875rem] leading-none font-semibold text-primary-foreground tabular-nums">
              {unread.length > 99 ? "99+" : unread.length}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent data-testid={testId(test, "menu")} aria-label={labels.title} align="end" className="w-88 max-w-[calc(100vw-2rem)] gap-0 p-0">
        <div className="flex min-h-12 items-center justify-between gap-2 border-b py-2 pr-2 pl-4">
          <h2 className="font-medium">{labels.title}</h2>
          {unread.length > 0 && (
            <Button type="button" variant="ghost" size="sm" data-testid={testId(test, "mark-all")} onClick={() => onRead(unread)}>
              {labels.markAll}
            </Button>
          )}
        </div>
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-sm text-muted-foreground">{labels.empty}</p>
        ) : (
          <ul className="max-h-96 overflow-y-auto p-1">
            {items.map((item) => (
              <li key={item.id}>
                {renderLink({
                  href: item.href,
                  "data-testid": testId(test, "item", item.id),
                  className: "flex gap-2.5 rounded-md px-3 py-2 text-sm hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                  onClick: () => {
                    onRead([item.id])
                    setOpen(false)
                  },
                  children: (
                    <>
                      <span data-mark aria-hidden className={item.unread ? "mt-1.5 size-2 shrink-0 rounded-full bg-primary" : "size-2 shrink-0"} />
                      <span className="grid min-w-0 gap-0.5">
                        <span className={item.unread ? "font-medium" : undefined}>
                          {item.title}
                          {item.unread && <span className="sr-only">, {labels.unreadItem}</span>}
                        </span>
                        <span className="text-muted-foreground">{item.time}</span>
                      </span>
                    </>
                  ),
                })}
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}
