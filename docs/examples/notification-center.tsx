import { useState } from "react"

import { NotificationCenter } from "@/components/notification-center"
import { uiLabels } from "@/lib/labels"

const NOTICES = [
  { id: "1", title: "PO-1042 đã quá hạn duyệt 2 ngày", time: "2 giờ trước", href: "#po-1042" },
  { id: "2", title: "PO-1043 vượt ngân sách 8%", time: "Hôm qua", href: "#po-1043" },
]

export default function Example() {
  const [read, setRead] = useState<string[]>(["2"])
  return (
    <NotificationCenter
      items={NOTICES.map((notice) => ({ ...notice, unread: !read.includes(notice.id) }))}
      onRead={(ids) => setRead([...read, ...ids])}
      renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      labels={uiLabels.vi.notificationCenter}
    />
  )
}
