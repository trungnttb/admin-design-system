import { Eye, EyeOff } from "lucide-react"
import { useState } from "react"

import { Button } from "@/components/ui/button"
import { testId, type TestIdProps } from "@/lib/test-id"
import { cn } from "@/lib/utils"

export interface SecretValueProps extends TestIdProps {
  /** What is hidden: "Lương thực nhận". It names the button. */
  label: string
  value: string
  labels: { show: string; hide: string; /** Read out in place of the value. */ hidden: string }
  className?: string
}

/** An amount that people nearby should not read from the screen. It starts hidden each time. The browser already has the value: whoever may not see it must not get it from the server. */
export function SecretValue({ label, value, labels, className, "data-testid": test = "secret-value" }: SecretValueProps) {
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye
  const name = `${shown ? labels.hide : labels.show}: ${label}`
  return (
    <span data-testid={test} className={cn("inline-flex items-center gap-1 tabular-nums", className)}>
      <span aria-live="polite" data-testid={testId(test, "text")} data-agent-secret>
        {shown ? (
          value
        ) : (
          <>
            <span aria-hidden>••••••</span>
            <span className="sr-only">{labels.hidden}</span>
          </>
        )}
      </span>
      <Button type="button" variant="ghost" size="icon-sm" data-testid={testId(test, "toggle")} aria-label={name} title={name} onClick={() => setShown(!shown)}>
        <Icon aria-hidden />
      </Button>
    </span>
  )
}
