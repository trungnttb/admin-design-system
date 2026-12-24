import { useState } from "react"

import { PageTabs } from "@/components/page-tabs"

const TABS = [
  { href: "#overview", label: "Tổng quan" },
  { href: "#items", label: "Mặt hàng", count: 3 },
  { href: "#history", label: "Lịch sử" },
]

export default function Example() {
  // In an app the address says which tab is active, and renderLink returns the router's <Link>.
  const [current, setCurrent] = useState("#overview")
  return (
    <PageTabs
      label="Các phần của đơn"
      tabs={TABS.map((tab) => ({ ...tab, active: tab.href === current }))}
      renderLink={({ href, ...rest }) => (
        <a
          href={href}
          {...rest}
          onClick={(event) => {
            event.preventDefault()
            setCurrent(href)
          }}
        />
      )}
    />
  )
}
