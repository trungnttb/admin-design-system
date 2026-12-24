# Settings

One setting per row, applied at once.

Item: `settings`

## Imports

- `@/components/settings`: `SettingGroup`, `SettingRowProps`, `SettingRow`

## Rules

- There is no save button. Settings that must be saved together go in a Form.
- The name says what happens when it is on: “Email me about new orders”, never “Turn off email”.

## Example: Basic

```tsx
import { useState } from "react"

import { SettingGroup, SettingRow } from "@/components/settings"
import { Switch } from "@/components/ui/switch"

export default function Example() {
  const [settings, setSettings] = useState({ email: true, weekly: false })
  return (
    <SettingGroup title="Thông báo" description="Áp dụng cho tài khoản của bạn">
      <SettingRow title="Gửi email khi có đơn mới" description="Mỗi đơn một email">
        {(props) => <Switch {...props} checked={settings.email} onCheckedChange={(email) => setSettings({ ...settings, email })} />}
      </SettingRow>
      <SettingRow title="Gửi báo cáo tuần" description="Sáng thứ Hai hằng tuần">
        {(props) => <Switch {...props} checked={settings.weekly} onCheckedChange={(weekly) => setSettings({ ...settings, weekly })} />}
      </SettingRow>
    </SettingGroup>
  )
}
```

## Props and functions

`?` marks an optional one.

```ts
/** Settings about one thing, in a frame. A menu of many such pages goes in the AppShell, as its submenu. */
<SettingGroup> {
  title: string
  description?: string
  children: ReactNode
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}

/** One setting that takes effect at once. */
<SettingRow> {
  title: string
  description?: string
  /** A Switch or a Select. Spread the props on it. */
  children: (props: { id: string; "data-testid": string; "aria-describedby"?: string }) => ReactElement
  className?: string
  /** Names it for automated tests, and its parts after it: "orders" gives "orders-row-PO-1042". Give one when a page has two of the same component. */
  data-testid?: string
}
```
