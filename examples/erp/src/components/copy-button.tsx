import { Check, Copy } from "lucide-react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

const SHOWN_MS = 2000

export interface CopyButtonProps extends TestIdProps {
  /** What is copied, in words: "Mã đơn PO-1042". It names the button. */
  label: string
  /** The text that goes to the clipboard. */
  value: string
  /** The browser refused, for example on a page without https. Say so with notify.error. */
  onError: () => void
  labels: { copy: string; /** Read out once it is copied. */ copied: string }
  className?: string
}

/** Copies a code, a link or an answer. The icon turns into a tick for two seconds, so no message is needed. */
export function CopyButton({ label, value, onError, labels, className, "data-testid": test = "copy-button" }: CopyButtonProps) {
  /** Counts the copies, so that a second one starts the two seconds again. 0 shows the copy icon. */
  const [copies, setCopies] = useState(0)
  useEffect(() => {
    if (copies === 0) return
    const timer = setTimeout(() => setCopies(0), SHOWN_MS)
    return () => clearTimeout(timer)
  }, [copies])

  const report = useRef(onError)
  useLayoutEffect(() => {
    report.current = onError
  })

  async function copy() {
    try {
      await navigator.clipboard.writeText(value)
      setCopies((count) => count + 1)
    } catch {
      setCopies(0)
      report.current()
    }
  }

  const name = `${labels.copy}: ${label}`
  return (
    <span data-testid={test} className={cn("inline-flex", className)}>
      <Button type="button" variant="ghost" size="icon-sm" data-testid={testId(test, "action")} aria-label={name} title={name} onClick={() => void copy()}>
        {copies > 0 ? <Check aria-hidden className="animate-in text-success duration-150 fade-in-0 zoom-in-75" /> : <Copy aria-hidden />}
      </Button>
      <span role="status" data-testid={testId(test, "status")} className="sr-only">
        {/* A new element each time: the same words in the same element are read out only once. */}
        {copies > 0 && <span key={copies}>{labels.copied}</span>}
      </span>
    </span>
  )
}
