# Sign-in pages

The frame for pages before signing in, a password field and a code field.

Item: `auth`

## Imports

- `@/components/auth-layout`: `AuthLayoutProps`, `AuthLayout`, `AuthDivider`
- `@/components/password-input`: `PasswordInputProps`, `PasswordInput`
- `@/components/code-input`: `CodeInputProps`, `CodeInput`

## Rules

- A failed sign-in never says whether the email or the password was wrong.
- A code is one field, so it can be pasted.
- The rules for a new password stand under the field from the start.

## Example: Basic

```tsx
import { Boxes } from "lucide-react"
import { useState } from "react"

import { AuthDivider, AuthLayout } from "@/components/auth-layout"
import { CodeInput } from "@/components/code-input"
import { PasswordInput } from "@/components/password-input"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { uiLabels } from "@/lib/labels"

export default function Example() {
  const [code, setCode] = useState("")
  return (
    <AuthLayout brand={{ name: "Kho Minh Khoa", mark: <Boxes aria-hidden className="size-4" /> }} title="Đăng nhập" description="Dùng email công ty của bạn">
      <form className="grid gap-4" onSubmit={(event) => event.preventDefault()}>
        <div className="grid gap-2">
          <Label htmlFor="email">Email</Label>
          <Input data-testid="sign-in-email" id="email" type="email" autoComplete="username" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">Mật khẩu</Label>
          <PasswordInput id="password" autoComplete="current-password" labels={uiLabels.vi.password} />
        </div>
        <Button data-testid="sign-in-submit" type="submit">Đăng nhập</Button>
        <AuthDivider>hoặc dùng mã trong email</AuthDivider>
        <div className="grid gap-2">
          <Label htmlFor="code">Mã 6 số</Label>
          <CodeInput id="code" value={code} onChange={setCode} />
        </div>
      </form>
    </AuthLayout>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Pages before someone is signed in: sign in, sign up, reset a password. */
<AuthLayout> {
  brand: { name: string; mark: ReactNode }
  title: string
  description?: string
  /** Fills the other half of a wide screen: what the product is, or how far the person has come. Without it the form stands in a card. */
  aside?: ReactNode
  /** Language and theme, at the top right. */
  actions?: ReactNode
  /** Under the form: "Chưa có tài khoản? Đăng ký". */
  footer?: ReactNode
  children: ReactNode
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** "hoặc", between signing in with a provider and with a password. */
<AuthDivider> {
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

<PasswordInput> {
  /** "current-password" to sign in, "new-password" to choose one, so a password manager knows what to offer. */
  autoComplete: "current-password" | "new-password"
  labels: { show: string; hide: string }
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of InputGroupInput
}

/** The code from an email or an app. One field rather than one per digit, so pasting, correcting and the phone's own suggestion work. */
<CodeInput> {
  value: string
  onChange: (value: string) => void
  length?: number // default 6
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
  // and every prop of Input
}
```
