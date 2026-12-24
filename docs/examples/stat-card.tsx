import { Clock, Wallet } from "lucide-react"

import { StatCard } from "@/components/stat-card"

export default function Example() {
  return (
    <div className="grid w-full gap-4 sm:grid-cols-2">
      <StatCard
        icon={Clock}
        label="Đơn quá hạn duyệt"
        value="4"
        hint="Đơn lâu nhất đã trễ 6 ngày"
        trend={[1, 2, 2, 5, 3, 4]}
        href="#overdue"
        renderLink={({ href, ...rest }) => <a href={href} {...rest} />}
      />
      <StatCard icon={Wallet} label="Chi tiêu tháng này" value="1.632.000.000 VND" hint="Tháng trước 1.450.000.000 VND" change={{ value: "+12,6%", direction: "up", tone: "bad" }} />
    </div>
  )
}
