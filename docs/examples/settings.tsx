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
