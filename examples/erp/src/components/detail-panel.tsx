import { X } from "lucide-react"
import type { ReactNode } from "react"

import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { useDocked } from "@/hooks/use-docked"
import { useReturnFocus } from "@/hooks/use-return-focus"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface DetailPanelProps extends TestIdProps {
  open: boolean
  onClose: () => void
  title: string
  description: string
  meta?: ReactNode
  children: ReactNode
  /** The same actions as on the record's own page. */
  footer?: ReactNode
  labels: { close: string }
  className?: string
}

/** A quick look at one record. Where there is room the list stays beside it and usable; on a small screen it is modal. */
export function DetailPanel({ open, onClose, title, description, meta, children, footer, labels, className, "data-testid": test = "detail-panel" }: DetailPanelProps) {
  const returnFocus = useReturnFocus()
  const docked = useDocked()
  return (
    <Sheet modal={!docked} open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        {...returnFocus}
        showCloseButton={false}
        data-docked="wide"
        data-testid={test}
        className={cn("gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md", className)}
        onInteractOutside={(event) => docked && event.preventDefault()}
        // Radix hears Escape before the field that has the focus, so the field cannot stop it.
        onEscapeKeyDown={(event) => event.target instanceof Element && event.target.closest("[data-owns-escape]") && event.preventDefault()}
      >
        <SheetHeader className="items-start gap-1.5 border-b pr-12">
          <SheetTitle className="text-base">{title}</SheetTitle>
          <SheetDescription>{description}</SheetDescription>
          {meta}
          <SheetClose asChild>
            <Button type="button" variant="ghost" size="icon-sm" className="absolute top-3 right-3" data-testid={testId(test, "close")} aria-label={labels.close}>
              <X aria-hidden />
            </Button>
          </SheetClose>
        </SheetHeader>
        <div className="grid flex-1 content-start gap-5 overflow-y-auto p-4">{children}</div>
        {footer && <div data-testid={testId(test, "footer")} className="flex flex-wrap justify-end gap-2 border-t p-4">{footer}</div>}
      </SheetContent>
    </Sheet>
  )
}

/** Name and value pairs. */
export function DetailList({ items, layout = "list", className, "data-testid": test = "detail-list" }: { items: { /** Names the value for tests. Without it its place in the list does. */ id?: string; label: string; value: ReactNode }[]; /** `row` sets a few totals side by side, each under its name. */ layout?: "list" | "row"; className?: string } & TestIdProps) {
  const row = layout === "row"
  return (
    <dl data-testid={test} className={cn("text-sm", row ? "flex flex-wrap gap-x-8 gap-y-3" : "grid grid-cols-[auto_minmax(0,1fr)] gap-x-6 gap-y-2.5", className)}>
      {items.map((item, index) => (
        <div key={item.label} className={row ? "grid gap-0.5" : "contents"}>
          <dt className="text-muted-foreground">{item.label}</dt>
          <dd data-testid={testId(test, "value", item.id ?? index)} className={cn("font-medium tabular-nums", row ? "text-base" : "text-right")}>{item.value}</dd>
        </div>
      ))}
    </dl>
  )
}
