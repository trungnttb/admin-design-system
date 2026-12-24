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
