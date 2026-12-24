import { Wallet } from "lucide-react"

import { StatCard } from "@/components/stat-card"

export default function Informed() {
  return (
    <StatCard
      icon={Wallet}
      label="Chi tiêu tháng này"
      value="1.632.000.000 VND"
      hint="Tháng trước 1.450.000.000 VND"
      change={{ value: "+12,6%", direction: "up", tone: "bad" }}
    />
  )
}
