import { RotateCw, Wallet } from "lucide-react"
import { useEffect, useState } from "react"

import { ChartCard, TrendChart } from "@/components/charts"
import { StatCard } from "@/components/stat-card"
import { Button } from "@/components/ui/button"
import { formatNumber } from "@/lib/form-values"

const MONTHS = [
  { month: "9", spent: 1210 },
  { month: "10", spent: 1380 },
  { month: "11", spent: 1450 },
  { month: "12", spent: 1632 },
]

export default function Example() {
  const [data, setData] = useState<typeof MONTHS>()
  // In place of a request.
  useEffect(() => {
    if (data) return
    const timer = setTimeout(() => setData(MONTHS), 1500)
    return () => clearTimeout(timer)
  }, [data])
  const number = (value: number) => formatNumber(value, "vi-VN")

  return (
    <div className="grid w-full gap-4">
      <Button data-testid="figures-reload" variant="outline" className="justify-self-start" aria-disabled={!data} onClick={() => setData(undefined)}>
        <RotateCw aria-hidden data-icon="inline-start" />
        Tải lại
      </Button>
      <StatCard icon={Wallet} label="Chi tiêu tháng này" loading={!data} value={data ? `${number(data[3].spent)} triệu VND` : ""} hint={data && `Tháng trước ${number(data[2].spent)} triệu VND`} />
      <ChartCard title="Chi tiêu theo tháng" loading={!data}>
        {data && <TrendChart label="Chi tiêu theo tháng, triệu VND" data={data} x="month" formatX={(value) => `Tháng ${value}`} formatValue={number} series={[{ key: "spent", label: "Đã chi" }]} />}
      </ChartCard>
    </div>
  )
}
