import { Eye, EyeOff } from "lucide-react"
import { useState, type ComponentProps } from "react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"
import { testId, type TestIdProps } from "@/lib/test-id"

export interface PasswordInputProps extends Omit<ComponentProps<typeof InputGroupInput>, "type">, TestIdProps {
  /** "current-password" to sign in, "new-password" to choose one, so a password manager knows what to offer. */
  autoComplete: "current-password" | "new-password"
  labels: { show: string; hide: string }
  className?: string
}

export function PasswordInput({ labels, className, "data-testid": test = "password-input", ...props }: PasswordInputProps) {
  const [shown, setShown] = useState(false)
  const label = shown ? labels.hide : labels.show
  return (
    <InputGroup>
      <InputGroupInput {...props} data-testid={test} className={className} type={shown ? "text" : "password"} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton data-testid={testId(test, "toggle")} size="icon-xs" aria-label={label} title={label} onClick={() => setShown(!shown)}>
          {shown ? <EyeOff aria-hidden /> : <Eye aria-hidden />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}
