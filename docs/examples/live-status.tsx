import { useState } from "react"

import { LiveStatus } from "@/components/live-status"
import { uiLabels } from "@/lib/labels"

const time = () => new Intl.DateTimeFormat("vi-VN", { hour: "2-digit", minute: "2-digit" }).format(new Date())

export default function Example() {
  const [at, setAt] = useState(time)
  const [refreshing, setRefreshing] = useState(false)
  return (
    <LiveStatus
      label={`Số liệu lúc ${at}`}
      refreshing={refreshing}
      onRefresh={() => {
        setRefreshing(true)
        // Your request goes here.
        setTimeout(() => {
          setAt(time())
          setRefreshing(false)
        }, 600)
      }}
      labels={uiLabels.vi.liveStatus}
    />
  )
}
